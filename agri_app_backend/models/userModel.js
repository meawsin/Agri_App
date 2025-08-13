// models/userModel.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true }, // e.g., email
    name: { type: String, required: true },
    userType: {
        type: String,
        required: true,
        enum: ["Farmer", "Farmer Agent", "Retailer", "Admin"] // Dropdown values
    },
    location: { type: String }, // You might want a more structured location object later
    // Fields specific to user types
    businessName: { type: String }, // For Retailers
    areaCoverage: { type: String }, // For Agents
}, { timestamps: true }); // timestamps adds createdAt and updatedAt fields automatically

const User = mongoose.model('User', userSchema);

module.exports = User;