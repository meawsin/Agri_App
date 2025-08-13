// routes/productionPlanRoutes.js
const express = require('express');
const router = express.Router();
const ProductionPlan = require('../models/productionPlanModel');

// @route   POST /api/plans
// @desc    Create a new production plan
router.post('/', async (req, res) => {
    try {
        const newPlan = new ProductionPlan({
            farmerId: req.body.farmerId, // This will come from the logged-in user's session
            cropName: req.body.cropName,
            cropVariety: req.body.cropVariety,
            seedlingDate: req.body.seedlingDate,
            farmingMethod: req.body.farmingMethod,
            expectedYield: req.body.expectedYield,
            tentativeHarvestDate: req.body.tentativeHarvestDate,
            // Add other fields from the model as needed
        });

        const savedPlan = await newPlan.save();
        res.status(201).json(savedPlan);

    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// @route   GET /api/plans/farmer/:farmerId
// @desc    Get all production plans for a specific farmer
router.get('/farmer/:farmerId', async (req, res) => {
    try {
        const plans = await ProductionPlan.find({ farmerId: req.params.farmerId });
        if (!plans) {
            return res.status(404).json({ message: "No plans found for this farmer." });
        }
        res.status(200).json(plans);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

module.exports = router;