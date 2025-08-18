// routes/notificationRoutes.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const Notification = require('../models/notificationModel');
const User = require('../models/userModel');

// @route   GET /api/notifications
// @desc    Get user's notifications with pagination
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const { page = 1, limit = 20, type, isRead } = req.query;
        
        let query = { recipient: req.user.id };
        
        if (type) query.type = type;
        if (isRead !== undefined) query.isRead = isRead === 'true';
        
        const notifications = await Notification.find(query)
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);
        
        const total = await Notification.countDocuments(query);
        const unreadCount = await Notification.countDocuments({ 
            recipient: req.user.id, 
            isRead: false 
        });
        
        res.json({
            notifications,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total,
            unreadCount
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put('/:id/read', auth, async (req, res) => {
    try {
        const notification = await Notification.findById(req.params.id);
        
        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }
        
        if (notification.recipient.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Access denied' });
        }
        
        await notification.markAsRead();
        
        res.json({ message: 'Notification marked as read', notification });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/notifications/read-all
// @desc    Mark all user notifications as read
// @access  Private
router.put('/read-all', auth, async (req, res) => {
    try {
        await Notification.updateMany(
            { recipient: req.user.id, isRead: false },
            { isRead: true }
        );
        
        res.json({ message: 'All notifications marked as read' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   DELETE /api/notifications/:id
// @desc    Delete a notification
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const notification = await Notification.findById(req.params.id);
        
        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }
        
        if (notification.recipient.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Access denied' });
        }
        
        await notification.deleteOne();
        
        res.json({ message: 'Notification deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/notifications/test
// @desc    Create a test notification (for testing purposes)
// @access  Private
router.post('/test', auth, async (req, res) => {
    try {
        const { title, message, type = 'System_Alert' } = req.body;
        
        const notification = new Notification({
            recipient: req.user.id,
            type,
            title,
            message,
            priority: 'Normal'
        });
        
        await notification.save();
        
        res.status(201).json({ message: 'Test notification created', notification });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/notifications/settings
// @desc    Get user's notification preferences
// @access  Private
router.get('/settings', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('notificationPreferences');
        
        res.json({
            notificationPreferences: user.notificationPreferences || {
                orderUpdates: true,
                paymentUpdates: true,
                qualityUpdates: true,
                disasterAlerts: true,
                systemAlerts: true,
                pushNotifications: true,
                smsNotifications: false,
                emailNotifications: false
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/notifications/settings
// @desc    Update user's notification preferences
// @access  Private
router.put('/settings', auth, async (req, res) => {
    try {
        const { notificationPreferences } = req.body;
        
        const user = await User.findByIdAndUpdate(
            req.user.id,
            { notificationPreferences },
            { new: true }
        ).select('-password');
        
        res.json({ 
            message: 'Notification preferences updated successfully',
            user 
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
