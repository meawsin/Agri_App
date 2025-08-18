// models/disasterModel.js
const mongoose = require('mongoose');

const disasterSchema = new mongoose.Schema({
    // Disaster Information
    disasterType: { 
        type: String, 
        enum: ['Flood', 'Drought', 'Pest Attack', 'Storm', 'Fire', 'Disease', 'Other'],
        required: true 
    },
    
    // Location and Coverage
    affectedArea: { type: String, required: true },
    affectedDistricts: [{ type: String }],
    coordinates: {
        latitude: { type: Number },
        longitude: { type: Number }
    },
    
    // Disaster Details
    disasterDate: { type: Date, required: true },
    severity: { 
        type: String, 
        enum: ['Low', 'Medium', 'High', 'Critical'],
        required: true 
    },
    description: { type: String, required: true },
    estimatedLoss: { type: Number, default: 0 }, // in BDT
    
    // Affected Users and Crops
    affectedUsers: [{
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        userType: { type: String, enum: ['Farmer', 'Farmer Agent', 'Retailer'] },
        estimatedLoss: { type: Number },
        compensationAmount: { type: Number, default: 0 },
        compensationStatus: { 
            type: String, 
            enum: ['Pending', 'Approved', 'Paid', 'Rejected'],
            default: 'Pending'
        },
        compensationDate: { type: Date },
        notes: { type: String }
    }],
    
    affectedCrops: [{
        cropId: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop' },
        cropName: { type: String },
        quantity: { type: Number },
        estimatedValue: { type: Number }
    }],
    
    // Fund Management
    totalCompensationNeeded: { type: Number, default: 0 },
    disasterFundAllocated: { type: Number, default: 0 },
    externalAidReceived: { type: Number, default: 0 },
    fundStatus: { 
        type: String, 
        enum: ['Under Review', 'Funds Allocated', 'Compensation Started', 'Completed'],
        default: 'Under Review'
    },
    
    // Response and Actions
    responseActions: [{
        action: { type: String },
        description: { type: String },
        date: { type: Date, default: Date.now },
        responsiblePerson: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        status: { type: String, enum: ['Pending', 'In Progress', 'Completed'], default: 'Pending' }
    }],
    
    // Documentation
    images: [{ type: String }], // Disaster photos
    documents: [{ type: String }], // Official reports, etc.
    witnessStatements: [{
        witnessName: { type: String },
        statement: { type: String },
        contactNumber: { type: String },
        date: { type: Date, default: Date.now }
    }],
    
    // Admin Management
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    verificationDate: { type: Date },
    verificationStatus: { 
        type: String, 
        enum: ['Pending', 'Verified', 'Rejected'],
        default: 'Pending'
    },
    adminNotes: { type: String },
    
    // Timeline
    reportedAt: { type: Date, default: Date.now },
    assessmentDate: { type: Date },
    compensationStartDate: { type: Date },
    completionDate: { type: Date },
    
    // Offline Mode Support
    isOfflineCreated: { type: Boolean, default: false },
    offlineSyncStatus: { type: String, enum: ['Pending', 'Synced', 'Failed'], default: 'Pending' }

}, { timestamps: true });

// Indexes for better performance
disasterSchema.index({ disasterType: 1, severity: 1 });
disasterSchema.index({ affectedArea: 1, disasterDate: -1 });
disasterSchema.index({ verificationStatus: 1 });
disasterSchema.index({ fundStatus: 1 });

// Calculate total compensation needed
disasterSchema.pre('save', function(next) {
    if (this.affectedUsers && this.affectedUsers.length > 0) {
        this.totalCompensationNeeded = this.affectedUsers.reduce((total, user) => {
            return total + (user.compensationAmount || 0);
        }, 0);
    }
    next();
});

// Static method to create disaster report
disasterSchema.statics.createDisasterReport = function(disasterData) {
    return this.create({
        ...disasterData,
        reportedAt: new Date(),
        fundStatus: 'Under Review'
    });
};

// Instance method to approve compensation
disasterSchema.methods.approveCompensation = function(userId, amount, adminId) {
    const affectedUser = this.affectedUsers.find(user => user.userId.toString() === userId.toString());
    if (affectedUser) {
        affectedUser.compensationStatus = 'Approved';
        affectedUser.compensationAmount = amount;
        affectedUser.compensationDate = new Date();
    }
    
    this.verifiedBy = adminId;
    this.verificationDate = new Date();
    this.verificationStatus = 'Verified';
    
    return this.save();
};

// Instance method to mark compensation as paid
disasterSchema.methods.markCompensationPaid = function(userId) {
    const affectedUser = this.affectedUsers.find(user => user.userId.toString() === userId.toString());
    if (affectedUser) {
        affectedUser.compensationStatus = 'Paid';
    }
    return this.save();
};

const Disaster = mongoose.model('Disaster', disasterSchema);
module.exports = Disaster;
