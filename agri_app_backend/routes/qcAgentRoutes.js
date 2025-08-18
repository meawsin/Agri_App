// routes/qcAgentRoutes.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const QCAgent = require('../models/qcAgentModel');
const Crop = require('../models/cropModel');
const User = require('../models/userModel');
const Notification = require('../models/notificationModel');

// @route   POST /api/qc-agents/register
// @desc    Register as a QC agent
// @access  Private
router.post('/register', auth, async (req, res) => {
    try {
        // Check if user is already a QC agent
        const existingAgent = await QCAgent.findOne({ userId: req.user.id });
        if (existingAgent) {
            return res.status(400).json({ message: 'You are already registered as a QC agent' });
        }
        
        const {
            specialization,
            certification,
            serviceAreas,
            baseInspectionFee,
            workingHours,
            workingDays
        } = req.body;
        
        // Generate unique agent code
        const agentCode = `QC${Date.now()}`;
        
        const qcAgent = new QCAgent({
            userId: req.user.id,
            agentCode,
            specialization,
            certification,
            serviceAreas,
            baseInspectionFee,
            workingHours,
            workingDays
        });
        
        await qcAgent.save();
        
        // Update user to indicate they are a QC agent
        await User.findByIdAndUpdate(req.user.id, {
            userType: 'QC Agent'
        });
        
        res.status(201).json({ 
            message: 'QC Agent registration successful', 
            qcAgent 
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/qc-agents
// @desc    Get all QC agents with filtering
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { 
            page = 1, 
            limit = 20, 
            specialization, 
            area, 
            isAvailable,
            minRating 
        } = req.query;
        
        let query = {};
        
        if (specialization) query.specialization = { $in: [specialization] };
        if (isAvailable !== undefined) query.isAvailable = isAvailable === 'true';
        if (minRating) query.averageRating = { $gte: parseFloat(minRating) };
        if (area) {
            query.serviceAreas = {
                $elemMatch: {
                    $or: [
                        { district: { $regex: area, $options: 'i' } },
                        { upazila: { $regex: area, $options: 'i' } }
                    ]
                }
            };
        }
        
        const qcAgents = await QCAgent.find(query)
            .populate('userId', 'name location')
            .sort({ averageRating: -1, totalInspections: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);
        
        const total = await QCAgent.countDocuments(query);
        
        res.json({
            qcAgents,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/qc-agents/:id
// @desc    Get specific QC agent details
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const qcAgent = await QCAgent.findById(req.params.id)
            .populate('userId', 'name location phoneNumber')
            .populate('activeInspections.cropId', 'cropName images lister')
            .populate('inspectionHistory.cropId', 'cropName');
        
        if (!qcAgent) {
            return res.status(404).json({ message: 'QC Agent not found' });
        }
        
        res.json(qcAgent);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/qc-agents/:id/request-inspection
// @desc    Request QC inspection for a crop
// @access  Private
router.post('/:id/request-inspection', auth, async (req, res) => {
    try {
        const { cropId, scheduledDate, priority = 'Normal' } = req.body;
        const qcAgentId = req.params.id;
        
        const qcAgent = await QCAgent.findById(qcAgentId);
        if (!qcAgent) {
            return res.status(404).json({ message: 'QC Agent not found' });
        }
        
        if (!qcAgent.isAvailable) {
            return res.status(400).json({ message: 'QC Agent is currently not available' });
        }
        
        // Check if agent is available for the scheduled date
        if (!qcAgent.isAvailableFor(new Date(scheduledDate), new Date(scheduledDate))) {
            return res.status(400).json({ message: 'QC Agent is not available for the scheduled date/time' });
        }
        
        // Check if crop exists and is owned by the user
        const crop = await Crop.findById(cropId);
        if (!crop) {
            return res.status(404).json({ message: 'Crop not found' });
        }
        
        if (crop.lister.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Access denied. You can only request inspection for your own crops.' });
        }
        
        // Calculate inspection fee
        const inspectionFee = qcAgent.calculateInspectionFee(crop.quantity);
        
        // Assign inspection to QC agent
        await qcAgent.assignInspection(cropId, new Date(scheduledDate), priority);
        
        // Update crop status
        crop.listingStatus = 'Under QC';
        crop.qcAgent.agentId = qcAgentId;
        crop.qcAgent.inspectionDate = new Date(scheduledDate);
        crop.qcAgent.qcFee = inspectionFee;
        await crop.save();
        
        // Notify QC agent
        await Notification.create({
            recipient: qcAgent.userId,
            type: 'QC_Update',
            title: 'New QC Inspection Request',
            message: `New QC inspection requested for ${crop.cropName}. Scheduled for ${scheduledDate}.`,
            relatedCrop: cropId,
            priority: priority === 'Urgent' ? 'High' : 'Normal'
        });
        
        res.json({ 
            message: 'QC inspection requested successfully', 
            inspectionFee,
            scheduledDate 
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/qc-agents/inspection/:cropId/complete
// @desc    Complete QC inspection
// @access  Private (QC Agent only)
router.put('/inspection/:cropId/complete', auth, async (req, res) => {
    try {
        const { 
            result, 
            qualityGrade, 
            inspectionReport, 
            qcImages 
        } = req.body;
        const cropId = req.params.cropId;
        
        // Verify user is a QC agent
        const qcAgent = await QCAgent.findOne({ userId: req.user.id });
        if (!qcAgent) {
            return res.status(403).json({ message: 'Access denied. Only QC agents can complete inspections.' });
        }
        
        // Find the crop
        const crop = await Crop.findById(cropId);
        if (!crop) {
            return res.status(404).json({ message: 'Crop not found' });
        }
        
        // Verify this inspection was assigned to this agent
        if (crop.qcAgent.agentId.toString() !== qcAgent._id.toString()) {
            return res.status(403).json({ message: 'Access denied. This inspection was not assigned to you.' });
        }
        
        // Update crop with inspection results
        crop.listingStatus = result === 'Passed' ? 'Available' : 'QC Failed';
        crop.qualityGrade = qualityGrade;
        crop.qcAgent.isQcCompleted = true;
        crop.qcAgent.inspectionReport = inspectionReport;
        crop.qcImages = qcImages || [];
        
        await crop.save();
        
        // Update QC agent performance
        await qcAgent.updatePerformance(result);
        
        // Remove from active inspections
        qcAgent.activeInspections = qcAgent.activeInspections.filter(
            inspection => inspection.cropId.toString() !== cropId
        );
        
        // Add to inspection history
        qcAgent.inspectionHistory.push({
            cropId,
            inspectionDate: new Date(),
            result,
            qualityGrade,
            fee: crop.qcAgent.qcFee
        });
        
        await qcAgent.save();
        
        // Notify crop owner
        await Notification.create({
            recipient: crop.lister,
            type: 'QC_Update',
            title: 'QC Inspection Completed',
            message: `QC inspection for ${crop.cropName} has been completed. Result: ${result}.`,
            relatedCrop: cropId
        });
        
        res.json({ 
            message: 'QC inspection completed successfully', 
            crop 
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/qc-agents/profile
// @desc    Update QC agent profile
// @access  Private (QC Agent only)
router.put('/profile', auth, async (req, res) => {
    try {
        const qcAgent = await QCAgent.findOne({ userId: req.user.id });
        if (!qcAgent) {
            return res.status(404).json({ message: 'QC Agent profile not found' });
        }
        
        const updateData = req.body;
        delete updateData.userId; // Prevent changing user ID
        delete updateData.agentCode; // Prevent changing agent code
        
        const updatedAgent = await QCAgent.findByIdAndUpdate(
            qcAgent._id,
            updateData,
            { new: true }
        ).populate('userId', 'name location');
        
        res.json({ 
            message: 'Profile updated successfully', 
            qcAgent: updatedAgent 
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/qc-agents/my-inspections
// @desc    Get QC agent's current and past inspections
// @access  Private (QC Agent only)
router.get('/my-inspections', auth, async (req, res) => {
    try {
        const qcAgent = await QCAgent.findOne({ userId: req.user.id });
        if (!qcAgent) {
            return res.status(404).json({ message: 'QC Agent profile not found' });
        }
        
        const { page = 1, limit = 20, status } = req.query;
        
        let query = {};
        if (status) query.status = status;
        
        const activeInspections = qcAgent.activeInspections
            .filter(inspection => !status || inspection.status === status)
            .slice((page - 1) * limit, page * limit);
        
        const total = qcAgent.activeInspections.length;
        
        // Populate crop details for active inspections
        const populatedInspections = await Promise.all(
            activeInspections.map(async (inspection) => {
                const crop = await Crop.findById(inspection.cropId)
                    .populate('lister', 'name location');
                return {
                    ...inspection.toObject(),
                    crop
                };
            })
        );
        
        res.json({
            inspections: populatedInspections,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
