// routes/disasterRoutes.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const Disaster = require('../models/disasterModel');
const Notification = require('../models/notificationModel');
const User = require('../models/userModel');

// @route   POST /api/disasters
// @desc    Report a new disaster
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        const {
            disasterType,
            affectedArea,
            affectedDistricts,
            coordinates,
            disasterDate,
            severity,
            description,
            estimatedLoss,
            affectedCrops,
            images,
            documents
        } = req.body;
        
        // Create disaster report
        const disaster = new Disaster({
            disasterType,
            affectedArea,
            affectedDistricts,
            coordinates,
            disasterDate: new Date(disasterDate),
            severity,
            description,
            estimatedLoss,
            affectedCrops,
            images,
            documents,
            reportedBy: req.user.id
        });
        
        await disaster.save();
        
        // Notify admin users about new disaster report
        const adminUsers = await User.find({ userType: 'Admin' });
        const adminUserIds = adminUsers.map(admin => admin._id);
        
        if (adminUserIds.length > 0) {
            await Notification.createSystemNotification(
                adminUserIds,
                'Disaster_Alert',
                'New Disaster Report',
                `New ${disasterType} disaster reported in ${affectedArea}. Please review and take action.`,
                { relatedOrder: disaster._id }
            );
        }
        
        res.status(201).json({ 
            message: 'Disaster report submitted successfully', 
            disaster 
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/disasters
// @desc    Get disasters with filtering and pagination
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const { page = 1, limit = 20, disasterType, severity, status, area } = req.query;
        
        let query = {};
        
        if (disasterType) query.disasterType = disasterType;
        if (severity) query.severity = severity;
        if (status) query.verificationStatus = status;
        if (area) query.affectedArea = { $regex: area, $options: 'i' };
        
        // If user is not admin, only show disasters in their area or disasters they reported
        if (req.user.userType !== 'Admin') {
            query.$or = [
                { 'affectedUsers.userId': req.user.id },
                { reportedBy: req.user.id },
                { affectedArea: { $regex: req.user.location || '', $options: 'i' } }
            ];
        }
        
        const disasters = await Disaster.find(query)
            .populate('reportedBy', 'name userType location')
            .populate('verifiedBy', 'name')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);
        
        const total = await Disaster.countDocuments(query);
        
        res.json({
            disasters,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/disasters/:id
// @desc    Get specific disaster details
// @access  Private
router.get('/:id', auth, async (req, res) => {
    try {
        const disaster = await Disaster.findById(req.params.id)
            .populate('reportedBy', 'name userType location')
            .populate('verifiedBy', 'name')
            .populate('affectedUsers.userId', 'name userType location');
        
        if (!disaster) {
            return res.status(404).json({ message: 'Disaster not found' });
        }
        
        // Check if user has access to this disaster
        if (req.user.userType !== 'Admin' && 
            disaster.reportedBy._id.toString() !== req.user.id &&
            !disaster.affectedUsers.some(user => user.userId._id.toString() === req.user.id)) {
            return res.status(403).json({ message: 'Access denied' });
        }
        
        res.json(disaster);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/disasters/:id/claim
// @desc    Claim disaster compensation
// @access  Private
router.post('/:id/claim', auth, async (req, res) => {
    try {
        const { estimatedLoss, notes } = req.body;
        const disasterId = req.params.id;
        
        const disaster = await Disaster.findById(disasterId);
        if (!disaster) {
            return res.status(404).json({ message: 'Disaster not found' });
        }
        
        // Check if user is already in affected users list
        const existingClaim = disaster.affectedUsers.find(
            user => user.userId.toString() === req.user.id
        );
        
        if (existingClaim) {
            return res.status(400).json({ message: 'You have already claimed compensation for this disaster' });
        }
        
        // Add user to affected users list
        disaster.affectedUsers.push({
            userId: req.user.id,
            userType: req.user.userType,
            estimatedLoss,
            notes
        });
        
        await disaster.save();
        
        // Notify admin about new claim
        const adminUsers = await User.find({ userType: 'Admin' });
        const adminUserIds = adminUsers.map(admin => admin._id);
        
        if (adminUserIds.length > 0) {
            await Notification.createSystemNotification(
                adminUserIds,
                'Disaster_Alert',
                'New Disaster Claim',
                `New compensation claim for ${disaster.disasterType} disaster in ${disaster.affectedArea}.`,
                { relatedOrder: disaster._id }
            );
        }
        
        res.json({ 
            message: 'Compensation claim submitted successfully', 
            disaster 
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/disasters/:id/update
// @desc    Update disaster report (only by reporter or admin)
// @access  Private
router.put('/:id/update', auth, async (req, res) => {
    try {
        const disaster = await Disaster.findById(req.params.id);
        
        if (!disaster) {
            return res.status(404).json({ message: 'Disaster not found' });
        }
        
        // Check if user can update this disaster
        if (req.user.userType !== 'Admin' && disaster.reportedBy.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Access denied' });
        }
        
        const updateData = req.body;
        delete updateData.reportedBy; // Prevent changing reporter
        delete updateData.verificationStatus; // Only admin can change verification status
        
        const updatedDisaster = await Disaster.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        );
        
        res.json({ 
            message: 'Disaster report updated successfully', 
            disaster: updatedDisaster 
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/disasters/statistics
// @desc    Get disaster statistics
// @access  Private
router.get('/statistics/overview', auth, async (req, res) => {
    try {
        const { period = 'year' } = req.query;
        
        // Calculate date range
        const now = new Date();
        let startDate;
        
        switch (period) {
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'quarter':
                startDate = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
                break;
            case 'year':
                startDate = new Date(now.getFullYear(), 0, 1);
                break;
            default:
                startDate = new Date(now.getFullYear(), 0, 1);
        }
        
        // Get disaster statistics
        const disasterStats = await Disaster.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: "$disasterType",
                    count: { $sum: 1 },
                    totalLoss: { $sum: "$estimatedLoss" },
                    avgSeverity: { $avg: { $indexOfArray: ["$severity", ["Low", "Medium", "High", "Critical"]] } }
                }
            }
        ]);
        
        // Get total statistics
        const totalDisasters = await Disaster.countDocuments({ createdAt: { $gte: startDate } });
        const totalLoss = await Disaster.aggregate([
            {
                $match: { createdAt: { $gte: startDate } }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$estimatedLoss" }
                }
            }
        ]);
        
        res.json({
            period,
            startDate,
            endDate: now,
            totalDisasters,
            totalLoss: totalLoss[0]?.total || 0,
            disasterTypeStats: disasterStats
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
