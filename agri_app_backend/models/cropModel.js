// models/cropModel.js
const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema({
    // Link to the user who listed the crop (Farmer or Farmer Agent)
    lister: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Optional: Link to the initial production plan for traceability
    productionPlan: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductionPlan' },
    cropName: { type: String, required: true },
    quantity: { type: Number, required: true }, // e.g., in kg
    price: { type: Number, required: true }, // per unit
    qualityGrade: {
        type: String,
        enum: ['Premium', 'Standard', 'Low-grade'],
        default: 'Standard'
    },
    listingStatus: {
        type: String,
        enum: ['Available', 'Sold', 'Pending'],
        default: 'Available'
    },
    // Quality Control Fields
    qcChecklist: {
        moisturePercentage: { type: Number },
        freshnessRating: { type: Number, min: 1, max: 5 }, // e.g., 1 to 5 stars
        isPestFree: { type: Boolean, default: false }
    },
    images: [{ type: String, required: true }], // Array of image URLs

}, { timestamps: true });

const Crop = mongoose.model('Crop', cropSchema);

module.exports = Crop;