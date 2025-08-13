// models/productionPlanModel.js
const mongoose = require('mongoose');

const productionPlanSchema = new mongoose.Schema({
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    cropName: { type: String, required: true },
    cropVariety: { type: String },
    seedlingDate: { type: Date, required: true },
    fertilizerUsed: { type: String },
    pesticideUsed: { type: String },
    farmingMethod: {
        type: String,
        enum: ['Organic', 'Conventional', 'Mixed'],
        required: true
    },
    expectedYield: { type: Number, required: true }, // in kg
    tentativeHarvestDate: { type: Date, required: true },
    plotLocation: { // Using GeoJSON format for location
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point'
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            index: '2dsphere' // For geospatial queries
        }
    },
}, { timestamps: true });

const ProductionPlan = mongoose.model('ProductionPlan', productionPlanSchema);

module.exports = ProductionPlan;