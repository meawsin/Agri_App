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
    // New Profile Fields
    nidStatus: {
        type: String,
        enum: ['Unverified', 'Pending', 'Verified'],
        default: 'Unverified'
    },
    paymentMethod: {
        method: { type: String, default: '' }, // e.g., 'bKash', 'Bank'
        details: { type: String, default: '' }  // e.g., phone number or account info
    },
    // Fields for specific user types
    businessName: { type: String },
    areaCoverage: { type: String },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
module.exports = User;