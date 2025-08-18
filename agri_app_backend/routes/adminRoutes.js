// routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const User = require('../models/userModel');
const Crop = require('../models/cropModel');
const Order = require('../models/orderModel');
const Wallet = require('../models/walletModel');
const Disaster = require('../models/disasterModel');
const QCAgent = require('../models/qcAgentModel');
const Notification = require('../models/notificationModel');

// Middleware to check if user is admin
const adminAuth = async (req, res, next) => {
    try {
        if (req.user.userType !== 'Admin') {
            return res.status(403).json({ message: 'Access denied. Admin only.' });
        }
        next();
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard overview
// @access  Private (Admin only)
router.get('/dashboard', auth, adminAuth, async (req, res) => {
    try {
        // Get counts
        const totalUsers = await User.countDocuments();
        const totalFarmers = await User.countDocuments({ userType: 'Farmer' });
        const totalAgents = await User.countDocuments({ userType: 'Farmer Agent' });
        const totalRetailers = await User.countDocuments({ userType: 'Retailer' });
        
        const totalCrops = await Crop.countDocuments();
        const availableCrops = await Crop.countDocuments({ listingStatus: 'Available' });
        const pendingCrops = await Crop.countDocuments({ listingStatus: 'Pending' });
        
        const totalOrders = await Order.countDocuments();
        const pendingOrders = await Order.countDocuments({ orderStatus: 'Pending' });
        const disputedOrders = await Order.countDocuments({ 'disputeInfo.isDisputed': true });
        
        const totalDisasters = await Disaster.countDocuments();
        const pendingDisasters = await Disaster.countDocuments({ verificationStatus: 'Pending' });
        
        // Get recent activities
        const recentOrders = await Order.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('buyer', 'name userType')
            .populate('seller', 'name userType');
        
        const recentDisasters = await Disaster.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('reportedBy', 'name userType');

        res.json({
            counts: {
                users: { total: totalUsers, farmers: totalFarmers, agents: totalAgents, retailers: totalRetailers },
                crops: { total: totalCrops, available: availableCrops, pending: pendingCrops },
                orders: { total: totalOrders, pending: pendingOrders, disputed: disputedOrders },
                disasters: { total: totalDisasters, pending: pendingDisasters }
            },
            recentActivities: {
                orders: recentOrders,
                disasters: recentDisasters
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/admin/users
// @desc    Get all users with filtering and pagination
// @access  Private (Admin only)
router.get('/users', auth, adminAuth, async (req, res) => {
    try {
        const { page = 1, limit = 20, userType, status, search } = req.query;
        
        let query = {};
        
        if (userType) query.userType = userType;
        if (status) query.status = status;
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { userId: { $regex: search, $options: 'i' } },
                { location: { $regex: search, $options: 'i' } }
            ];
        }
        
        const users = await User.find(query)
            .select('-password')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);
        
        const total = await User.countDocuments(query);
        
        res.json({
            users,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/admin/users/:id/verify
// @desc    Verify a user (especially agents)
// @access  Private (Admin only)
router.put('/users/:id/verify', auth, adminAuth, async (req, res) => {
    try {
        const { verificationStatus, notes } = req.body;
        const userId = req.params.id;
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        if (user.userType === 'Farmer Agent') {
            user.isVerified = verificationStatus === 'Verified';
            user.agentId = verificationStatus === 'Verified' ? `AG${Date.now()}` : null;
        }
        
        user.nidStatus = verificationStatus;
        
        await user.save();
        
        // Create notification
        await Notification.create({
            recipient: userId,
            type: 'System_Alert',
            title: 'Account Verification Update',
            message: `Your account verification status has been updated to: ${verificationStatus}`,
            priority: verificationStatus === 'Verified' ? 'Normal' : 'High'
        });
        
        res.json({ message: 'User verification updated successfully', user });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/admin/quality-management
// @desc    Get quality control reports and disputes
// @access  Private (Admin only)
router.get('/quality-management', auth, adminAuth, async (req, res) => {
    try {
        const { page = 1, limit = 20, status, cropType } = req.query;
        
        let query = {};
        if (status) query.listingStatus = status;
        if (cropType) query.cropName = { $regex: cropType, $options: 'i' };
        
        const crops = await Crop.find(query)
            .populate('lister', 'name userType location')
            .populate('qcAgent.agentId', 'name agentCode')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);
        
        const total = await Crop.countDocuments(query);
        
        // Get QC agent performance
        const qcAgents = await QCAgent.find()
            .populate('userId', 'name')
            .sort({ averageRating: -1 });
        
        res.json({
            crops,
            qcAgents,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/admin/disaster-fund
// @desc    Create disaster management fund allocation
// @access  Private (Admin only)
router.post('/disaster-fund', auth, adminAuth, async (req, res) => {
    try {
        const { disasterId, amount, description } = req.body;
        
        const disaster = await Disaster.findById(disasterId);
        if (!disaster) {
            return res.status(404).json({ message: 'Disaster not found' });
        }
        
        disaster.disasterFundAllocated = amount;
        disaster.fundStatus = 'Funds Allocated';
        disaster.responseActions.push({
            action: 'Fund Allocation',
            description: `Admin allocated ${amount} BDT for disaster relief: ${description}`,
            responsiblePerson: req.user.id,
            status: 'Completed'
        });
        
        await disaster.save();
        
        // Notify affected users
        const affectedUserIds = disaster.affectedUsers.map(user => user.userId);
        await Notification.createSystemNotification(
            affectedUserIds,
            'Disaster_Alert',
            'Disaster Fund Allocated',
            `Funds have been allocated for disaster relief in ${disaster.affectedArea}. Compensation will be processed soon.`,
            { relatedOrder: disaster._id }
        );
        
        res.json({ message: 'Disaster fund allocated successfully', disaster });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/admin/analytics
// @desc    Get analytics data for admin dashboard
// @access  Private (Admin only)
router.get('/analytics', auth, adminAuth, async (req, res) => {
    try {
        const { period = 'month' } = req.query;
        
        // Calculate date range
        const now = new Date();
        let startDate;
        
        switch (period) {
            case 'week':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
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
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        }
        
        // Sales trends
        const salesData = await Order.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate },
                    orderStatus: 'Delivered'
                }
            },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    totalSales: { $sum: "$totalPrice" },
                    orderCount: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);
        
        // Regional supply/demand
        const regionalData = await Crop.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate }
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: 'lister',
                    foreignField: '_id',
                    as: 'listerInfo'
                }
            },
            {
                $group: {
                    _id: { $arrayElemAt: ["$listerInfo.location", 0] },
                    totalCrops: { $sum: 1 },
                    totalQuantity: { $sum: "$quantity" },
                    avgPrice: { $avg: "$price" }
                }
            }
        ]);
        
        // Quality distribution
        const qualityData = await Crop.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: "$qualityGrade",
                    count: { $sum: 1 }
                }
            }
        ]);
        
        res.json({
            period,
            startDate,
            endDate: now,
            salesTrends: salesData,
            regionalData,
            qualityDistribution: qualityData
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/admin/disputes
// @desc    Get all disputes for resolution
// @access  Private (Admin only)
router.get('/disputes', auth, adminAuth, async (req, res) => {
    try {
        const { page = 1, limit = 20, status } = req.query;
        
        let query = { 'disputeInfo.isDisputed': true };
        if (status) query['disputeInfo.disputeStatus'] = status;
        
        const disputes = await Order.find(query)
            .populate('buyer', 'name userType')
            .populate('seller', 'name userType')
            .populate('crop', 'cropName images')
            .sort({ 'disputeInfo.disputeDate': -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);
        
        const total = await Order.countDocuments(query);
        
        res.json({
            disputes,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/admin/disputes/:id/resolve
// @desc    Resolve a dispute
// @access  Private (Admin only)
router.put('/disputes/:id/resolve', auth, adminAuth, async (req, res) => {
    try {
        const { resolution, adminNotes, refundAmount } = req.body;
        const orderId = req.params.id;
        
        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        
        order.disputeInfo.disputeStatus = 'Resolved';
        order.disputeInfo.resolution = resolution;
        order.disputeInfo.adminNotes = adminNotes;
        
        if (refundAmount && refundAmount > 0) {
            // Process refund logic here
            order.paymentStatus = 'Refunded';
            order.escrowInfo.escrowStatus = 'Refunded';
        }
        
        await order.save();
        
        // Notify both parties
        const notificationData = {
            type: 'Dispute_Update',
            title: 'Dispute Resolved',
            message: `Your dispute has been resolved: ${resolution}`,
            relatedOrder: orderId
        };
        
        await Notification.create(notificationData);
        await Notification.create({
            ...notificationData,
            recipient: order.seller
        });
        
        res.json({ message: 'Dispute resolved successfully', order });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
