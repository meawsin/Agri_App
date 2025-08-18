// models/cropModel.js
const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema({
    // Link to the user who listed the crop (Farmer or Farmer Agent)
    lister: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Optional: Link to the initial production plan for traceability
    productionPlan: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductionPlan' },
    cropName: { type: String, required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true },
    qualityGrade: {
        type: String,
        enum: ['Premium', 'Standard', 'Low-grade'],
        default: 'Standard'
    },
    listingStatus: {
        type: String,
        enum: ['Available', 'Sold', 'Pending', 'Under QC', 'QC Failed', 'Disaster Affected'],
        default: 'Available'
    },
    
    // Enhanced Quality Control Fields
    qcChecklist: {
        moisturePercentage: { type: Number, required: true },
        freshnessRating: { type: Number, min: 1, max: 5, required: true },
        isPestFree: { type: Boolean, default: false, required: true },
        // Additional QC parameters
        colorGrade: { type: String, enum: ['Excellent', 'Good', 'Fair', 'Poor'] },
        sizeConsistency: { type: String, enum: ['Uniform', 'Mostly Uniform', 'Variable'] },
        damagePercentage: { type: Number, min: 0, max: 100, default: 0 },
        organicCertification: { type: Boolean, default: false },
        harvestDate: { type: Date },
        expiryDate: { type: Date }
    },
    
    // Third-party QC Agent Information
    qcAgent: {
        agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        inspectionDate: { type: Date },
        inspectionReport: { type: String },
        qcFee: { type: Number, default: 0 },
        isQcCompleted: { type: Boolean, default: false }
    },
    
    // Escrow and Payment Information
    escrowInfo: {
        escrowId: { type: String },
        escrowAmount: { type: Number },
        escrowStatus: { 
            type: String, 
            enum: ['Pending', 'Held', 'Released', 'Refunded'],
            default: 'Pending'
        },
        escrowReleaseDate: { type: Date }
    },
    
    // Disaster Management
    disasterInfo: {
        isAffected: { type: Boolean, default: false },
        disasterType: { type: String }, // e.g., 'Flood', 'Drought', 'Pest Attack'
        disasterDate: { type: Date },
        compensationAmount: { type: Number, default: 0 },
        compensationStatus: { 
            type: String, 
            enum: ['Pending', 'Approved', 'Paid', 'Rejected'],
            default: 'Pending'
        }
    },
    
    // Images and Media
    images: [{ type: String, required: true }], // Array of image URLs
    qcImages: [{ type: String }], // QC inspection images
    
    // Location and Delivery
    pickupLocation: { type: String },
    deliveryRadius: { type: Number }, // in km
    deliveryTime: { type: String }, // e.g., 'Same Day', 'Next Day', 'Within Week'
    
    // Commission and Agent Details
    agentCommission: { type: Number, default: 0 },
    agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    
    // Quality Feedback and Ratings
    buyerRatings: [{
        buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        rating: { type: Number, min: 1, max: 5 },
        feedback: { type: String },
        date: { type: Date, default: Date.now }
    }],
    
    // Offline Mode Support
    isOfflineCreated: { type: Boolean, default: false },
    offlineSyncStatus: { type: String, enum: ['Pending', 'Synced', 'Failed'], default: 'Pending' }

}, { timestamps: true });

// Indexes for better performance
cropSchema.index({ lister: 1, listingStatus: 1 });
cropSchema.index({ qualityGrade: 1, price: 1 });
cropSchema.index({ cropName: 1, location: 1 });
cropSchema.index({ disasterInfo: 1 });

// Auto-calculate quality grade based on QC checklist
cropSchema.pre('save', function(next) {
    if (this.qcChecklist) {
        const { moisturePercentage, freshnessRating, isPestFree, damagePercentage } = this.qcChecklist;
        
        let score = 0;
        if (isPestFree) score += 2;
        if (freshnessRating >= 4) score += 2;
        if (moisturePercentage <= 14) score += 2;
        if (moisturePercentage <= 18) score += 1;
        if (damagePercentage <= 5) score += 1;
        
        if (score >= 6) this.qualityGrade = 'Premium';
        else if (score >= 4) this.qualityGrade = 'Standard';
        else this.qualityGrade = 'Low-grade';
    }
    next();
});

const Crop = mongoose.model('Crop', cropSchema);
module.exports = Crop;