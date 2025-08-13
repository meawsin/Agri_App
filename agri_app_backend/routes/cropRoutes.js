// routes/cropRoutes.js
const express = require('express');
const router = express.Router();
const Crop = require('../models/cropModel');
const auth = require('../middleware/authMiddleware'); // <-- Import the middleware

// @route   POST /api/crops
// @desc    Create a new crop listing
// @access  Private
router.post('/', auth, async (req, res) => { // <-- Add 'auth' middleware here
    try {
        const newCrop = new Crop({
            lister: req.user.id, // <-- Get the user ID from the token payload (req.user)
            cropName: req.body.cropName,
            quantity: req.body.quantity,
            price: req.body.price,
            images: req.body.images,
        });

        const savedCrop = await newCrop.save();
        res.status(201).json(savedCrop);

    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// @route   GET /api/crops
// @desc    Get all available crop listings
// @access  Public (Anyone can view crops, so no 'auth' middleware needed here)
router.get('/', async (req, res) => {
    try {
        const crops = await Crop.find({ listingStatus: 'Available' })
                                  .populate('lister', 'name location');
        res.status(200).json(crops);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

module.exports = router;