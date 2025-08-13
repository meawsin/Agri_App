// models/userModel.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true }, // e.g., email or phone number
    password: { type: String, required: true }, // <-- Add this line
    name: { type: String, required: true },
    userType: {
        type: String,
        required: true,
        enum: ["Farmer", "Farmer Agent", "Retailer", "Admin"]
    },
    location: { type: String },
    // Fields specific to user types
    businessName: { type: String }, // For Retailers
    areaCoverage: { type: String }, // For Agents
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

module.exports = User;