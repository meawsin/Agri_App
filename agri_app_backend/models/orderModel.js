// models/orderModel.js
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    crop: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop', required: true },
    quantity: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    
    // Order Status Management
    orderStatus: {
        type: String,
        enum: ['Pending', 'Confirmed', 'Out for Delivery', 'Delivered', 'Cancelled', 'Disputed', 'Refunded'],
        default: 'Pending'
    },
    
    // Payment Status with Escrow
    paymentStatus: {
        type: String,
        enum: ['Pending', 'Escrow_Held', 'Paid', 'Failed', 'Refunded', 'Disputed'],
        default: 'Pending'
    },
    
    // Escrow Information
    escrowInfo: {
        escrowId: { type: String }, // Not required at creation
        escrowAmount: { type: Number }, // Not required at creation
        escrowStatus: {
            type: String,
            enum: ['Pending', 'Held', 'Released', 'Refunded', 'Disputed'],
            default: 'Pending'
        },
        escrowReleaseDate: { type: Date },
        escrowFee: { type: Number, default: 0 }
    },

    // Delivery Information
    deliveryInfo: {
        pickupLocation: { type: String }, // Not required at creation
        deliveryLocation: { type: String }, // Not required at creation
        deliveryDate: { type: Date },
        deliveryTime: { type: String },
        deliveryStatus: {
            type: String,
            enum: ['Pending', 'Scheduled', 'In Transit', 'Delivered', 'Failed'],
            default: 'Pending'
        },
        deliveryAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        trackingNumber: { type: String },
        deliveryNotes: { type: String }
    },
    
    // Quality Control Confirmation
    qcConfirmation: {
        isQcPassed: { type: Boolean, default: false },
        qcDate: { type: Date },
        qcAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        qcReport: { type: String },
        qcImages: [{ type: String }],
        buyerSatisfaction: { type: Number, min: 1, max: 5 },
        buyerFeedback: { type: String }
    },
    
    // Commission and Agent Details
    agentCommission: { type: Number, default: 0 },
    agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    
    // Dispute Resolution
    disputeInfo: {
        isDisputed: { type: Boolean, default: false },
        disputeReason: { type: String },
        disputeDate: { type: Date },
        disputeStatus: { 
            type: String, 
            enum: ['Open', 'Under Review', 'Resolved', 'Closed'],
            default: 'Open'
        },
        adminNotes: { type: String },
        resolution: { type: String }
    },
    
    // Disaster Management
    disasterInfo: {
        isAffected: { type: Boolean, default: false },
        disasterType: { type: String },
        disasterDate: { type: Date },
        compensationAmount: { type: Number, default: 0 },
        compensationStatus: { 
            type: String, 
            enum: ['Pending', 'Approved', 'Paid', 'Rejected'],
            default: 'Pending'
        }
    },
    
    // Notifications and Communication
    notifications: [{
        type: { type: String, enum: ['Order_Received', 'Payment_Update', 'Delivery_Schedule', 'QC_Update', 'Dispute_Update'] },
        message: { type: String },
        isRead: { type: Boolean, default: false },
        date: { type: Date, default: Date.now }
    }],
    
    // Offline Mode Support
    isOfflineCreated: { type: Boolean, default: false },
    offlineSyncStatus: { type: String, enum: ['Pending', 'Synced', 'Failed'], default: 'Pending' }

}, { timestamps: true });

// Indexes for better performance
orderSchema.index({ buyer: 1, orderStatus: 1 });
orderSchema.index({ seller: 1, orderStatus: 1 });
orderSchema.index({ escrowInfo: 1 });
orderSchema.index({ deliveryInfo: 1 });
orderSchema.index({ createdAt: -1 });

// Auto-calculate total price including commission
orderSchema.pre('save', function(next) {
    if (this.agentCommission > 0) {
        this.totalPrice = this.totalPrice + (this.totalPrice * this.agentCommission / 100);
    }
    next();
});

const Order = mongoose.model('Order', orderSchema);
module.exports = Order;