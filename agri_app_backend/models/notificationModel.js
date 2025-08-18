// models/notificationModel.js
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    
    // Notification Content
    type: { 
        type: String, 
        enum: [
            'Order_Received', 
            'Payment_Update', 
            'Delivery_Schedule', 
            'QC_Update', 
            'Dispute_Update',
            'Disaster_Alert',
            'Quality_Feedback',
            'Commission_Earned',
            'Loan_Update',
            'System_Alert'
        ],
        required: true 
    },
    
    title: { type: String, required: true },
    message: { type: String, required: true },
    
    // Related Data
    relatedOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    relatedCrop: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop' },
    relatedTransaction: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' },
    
    // Notification Status
    isRead: { type: Boolean, default: false },
    isDelivered: { type: Boolean, default: false },
    priority: { 
        type: String, 
        enum: ['Low', 'Normal', 'High', 'Urgent'],
        default: 'Normal'
    },
    
    // Delivery Channels
    channels: [{
        type: { type: String, enum: ['In_App', 'Push', 'SMS', 'Email'], default: 'In_App' },
        sentAt: { type: Date },
        status: { type: String, enum: ['Pending', 'Sent', 'Failed'], default: 'Pending' }
    }],
    
    // Offline Mode Support
    isOfflineCreated: { type: Boolean, default: false },
    offlineSyncStatus: { type: String, enum: ['Pending', 'Synced', 'Failed'], default: 'Pending' },
    
    // Expiration
    expiresAt: { type: Date },
    isExpired: { type: Boolean, default: false }

}, { timestamps: true });

// Indexes for better performance
notificationSchema.index({ recipient: 1, isRead: 1 });
notificationSchema.index({ type: 1, createdAt: -1 });
notificationSchema.index({ expiresAt: 1 });

// Auto-expire notifications
notificationSchema.pre('save', function(next) {
    if (this.expiresAt && this.expiresAt < new Date()) {
        this.isExpired = true;
    }
    next();
});

// Static method to create system notifications
notificationSchema.statics.createSystemNotification = function(recipients, type, title, message, relatedData = {}) {
    const notifications = recipients.map(recipientId => ({
        recipient: recipientId,
        type,
        title,
        message,
        ...relatedData,
        priority: type.includes('Disaster') ? 'Urgent' : 'Normal'
    }));
    
    return this.insertMany(notifications);
};

// Instance method to mark as read
notificationSchema.methods.markAsRead = function() {
    this.isRead = true;
    return this.save();
};

// Instance method to mark as delivered
notificationSchema.methods.markAsDelivered = function(channel) {
    const channelIndex = this.channels.findIndex(c => c.type === channel);
    if (channelIndex !== -1) {
        this.channels[channelIndex].status = 'Sent';
        this.channels[channelIndex].sentAt = new Date();
    }
    this.isDelivered = true;
    return this.save();
};

const Notification = mongoose.model('Notification', notificationSchema);
module.exports = Notification;
