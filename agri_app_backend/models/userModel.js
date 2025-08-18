// models/userModel.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    name: { type: String, required: true },
    userType: {
        type: String,
        required: true,
        enum: ["Farmer", "Farmer Agent", "Retailer", "Admin"]
    },
    location: { type: String },
    
    // Enhanced Profile Fields
    nidStatus: {
        type: String,
        enum: ['Unverified', 'Pending', 'Verified'],
        default: 'Unverified'
    },
    paymentMethod: {
        method: { type: String, default: '' }, // e.g., 'bKash', 'Bank'
        details: { type: String, default: '' }  // e.g., phone number or account info
    },
    
    // Farmer-specific fields
    season: { type: String }, // e.g., 'Rabi', 'Kharif', 'Zaid'
    productionCapacity: { type: Number }, // in kg per season
    crops: [{ type: String }], // array of crop types they grow
    
    // Farmer Agent-specific fields
    agentId: { type: String, unique: true, sparse: true }, // Agent ID for verification
    areaCoverage: { type: String }, // geographical area coverage
    farmerNetwork: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // linked farmers
    commissionRate: { type: Number, default: 5.0 }, // commission percentage
    isVerified: { type: Boolean, default: false }, // agent verification status
    
    // Retailer/Dealer-specific fields
    businessName: { type: String },
    businessType: { type: String }, // e.g., 'Wholesale', 'Retail', 'Export'
    purchaseHistory: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Order' }],
    
    // Admin-specific fields
    adminLevel: { type: String, enum: ['Super Admin', 'Moderator'], default: 'Moderator' },
    
    // Common fields
    profileImage: { type: String },
    phoneNumber: { type: String },
    email: { type: String },
    address: { type: String },
    
    // Quality rating system
    qualityRating: { type: Number, default: 0, min: 0, max: 5 },
    totalRatings: { type: Number, default: 0 },
    
    // Micro-finance eligibility
    microFinanceEligible: { type: Boolean, default: false },
    creditScore: { type: Number, default: 0 },
    
    // Offline mode support
    lastSyncTime: { type: Date, default: Date.now },
    
}, { timestamps: true });

// Index for better query performance
userSchema.index({ userType: 1, location: 1 });
userSchema.index({ agentId: 1 });
userSchema.index({ qualityRating: -1 });

const User = mongoose.model('User', userSchema);
module.exports = User;