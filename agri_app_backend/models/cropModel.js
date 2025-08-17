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
        enum: ['Available', 'Sold', 'Pending'],
        default: 'Available'
    },
    // Quality Control Fields
    qcChecklist: {
        moisturePercentage: { type: Number, required: true },
        freshnessRating: { type: Number, min: 1, max: 5, required: true },
        isPestFree: { type: Boolean, default: false, required: true }
    },
    images: [{ type: String, required: true }], // Array of image URLs

}, { timestamps: true });

const Crop = mongoose.model('Crop', cropSchema);

module.exports = Crop;