// models/qcAgentModel.js
const mongoose = require('mongoose');

const qcAgentSchema = new mongoose.Schema({
    // Agent Information
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    agentCode: { type: String, required: true, unique: true }, // e.g., 'QC001', 'QC002'
    
    // Professional Details
    specialization: [{ 
        type: String, 
        enum: ['Grains', 'Vegetables', 'Fruits', 'Spices', 'Organic', 'General'],
        default: ['General']
    }],
    certification: [{
        type: { type: String }, // e.g., 'ISO 9001', 'HACCP', 'Organic'
        issuingAuthority: { type: String },
        issueDate: { type: Date },
        expiryDate: { type: Date },
        certificateNumber: { type: String }
    }],
    
    // Service Areas
    serviceAreas: [{
        district: { type: String },
        upazila: { type: String },
        coordinates: {
            latitude: { type: Number },
            longitude: { type: Number }
        }
    }],
    
    // Pricing and Fees
    baseInspectionFee: { type: Number, required: true, default: 500 }, // in BDT
    feePerKg: { type: Number, default: 2 }, // additional fee per kg
    minimumFee: { type: Number, default: 200 },
    maximumFee: { type: Number, default: 5000 },
    
    // Performance Metrics
    totalInspections: { type: Number, default: 0 },
    successfulInspections: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    totalRatings: { type: Number, default: 0 },
    
    // Availability and Schedule
    isAvailable: { type: Boolean, default: true },
    workingHours: {
        start: { type: String, default: '09:00' }, // 24-hour format
        end: { type: String, default: '17:00' }
    },
    workingDays: [{ 
        type: String, 
        enum: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
    }],
    
    // Current Assignments
    activeInspections: [{
        cropId: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop' },
        assignedDate: { type: Date, default: Date.now },
        scheduledDate: { type: Date },
        status: { 
            type: String, 
            enum: ['Assigned', 'In Progress', 'Completed', 'Cancelled'],
            default: 'Assigned'
        },
        priority: { 
            type: String, 
            enum: ['Low', 'Normal', 'High', 'Urgent'],
            default: 'Normal'
        }
    }],
    
    // Inspection History
    inspectionHistory: [{
        cropId: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop' },
        inspectionDate: { type: Date },
        result: { 
            type: String, 
            enum: ['Passed', 'Failed', 'Conditional'],
            required: true 
        },
        qualityGrade: { 
            type: String, 
            enum: ['Premium', 'Standard', 'Low-grade']
        },
        fee: { type: Number },
        farmerRating: { type: Number, min: 1, max: 5 },
        farmerFeedback: { type: String }
    }],
    
    // Verification and Status
    verificationStatus: { 
        type: String, 
        enum: ['Pending', 'Under Review', 'Verified', 'Rejected'],
        default: 'Pending'
    },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    verificationDate: { type: Date },
    verificationNotes: { type: String },
    
    // Commission and Payments
    commissionRate: { type: Number, default: 15.0 }, // percentage of inspection fee
    totalEarnings: { type: Number, default: 0 },
    pendingPayments: { type: Number, default: 0 },
    
    // Offline Mode Support
    isOfflineAvailable: { type: Boolean, default: true },
    lastSyncTime: { type: Date, default: Date.now }

}, { timestamps: true });

// Indexes for better performance
qcAgentSchema.index({ agentCode: 1 });
qcAgentSchema.index({ specialization: 1 });
qcAgentSchema.index({ serviceAreas: 1 });
qcAgentSchema.index({ isAvailable: 1, verificationStatus: 1 });
qcAgentSchema.index({ averageRating: -1 });

// Calculate inspection fee
qcAgentSchema.methods.calculateInspectionFee = function(quantity) {
    let fee = this.baseInspectionFee;
    if (quantity > 0) {
        fee += (quantity * this.feePerKg);
    }
    
    // Apply min/max limits
    fee = Math.max(fee, this.minimumFee);
    fee = Math.min(fee, this.maximumFee);
    
    return fee;
};

// Update performance metrics
qcAgentSchema.methods.updatePerformance = function(inspectionResult, rating = null) {
    this.totalInspections += 1;
    
    if (inspectionResult === 'Passed') {
        this.successfulInspections += 1;
    }
    
    if (rating) {
        this.totalRatings += 1;
        this.averageRating = ((this.averageRating * (this.totalRatings - 1)) + rating) / this.totalRatings;
    }
    
    return this.save();
};

// Check availability for specific date and time
qcAgentSchema.methods.isAvailableFor = function(date, time) {
    if (!this.isAvailable) return false;
    
    const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'long' });
    if (!this.workingDays.includes(dayOfWeek)) return false;
    
    const timeStr = time.toTimeString().substring(0, 5);
    return timeStr >= this.workingHours.start && timeStr <= this.workingHours.end;
};

// Assign new inspection
qcAgentSchema.methods.assignInspection = function(cropId, scheduledDate, priority = 'Normal') {
    this.activeInspections.push({
        cropId,
        scheduledDate,
        priority,
        status: 'Assigned'
    });
    return this.save();
};

const QCAgent = mongoose.model('QCAgent', qcAgentSchema);
module.exports = QCAgent;
