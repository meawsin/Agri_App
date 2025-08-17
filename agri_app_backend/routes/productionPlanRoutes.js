// routes/productionPlanRoutes.js
const express = require('express');
const router = express.Router();
const ProductionPlan = require('../models/productionPlanModel');
const auth = require('../middleware/authMiddleware');

// @route   POST /api/plans
// @desc    Create a new production plan
// @access  Private (Farmer or Farmer Agent)
router.post('/', auth, async (req, res) => {
    try {
        const newPlan = new ProductionPlan({
            farmerId: req.user.id, // The logged-in user is creating the plan
            ...req.body // Spread the rest of the form data
        });

        const savedPlan = await newPlan.save();
        res.status(201).json({ message: 'Production plan saved successfully!', plan: savedPlan });

    } catch (error) {
        console.error("Error saving production plan:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// @route   GET /api/plans
// @desc    Get all plans for the logged-in user
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const plans = await ProductionPlan.find({ farmerId: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json(plans);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});


module.exports = router;
