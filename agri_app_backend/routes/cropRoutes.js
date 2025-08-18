// routes/cropRoutes.js
const express = require("express");
const router = express.Router();
const Crop = require("../models/cropModel");
const auth = require("../middleware/authMiddleware");

// @route   POST /api/crops
// @desc    Create a new crop listing with auto-grading
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        // Destructure all expected fields from the request body
        const { cropName, quantity, price, images, qcChecklist } = req.body;

        // Ensure qcChecklist is provided
        if (!qcChecklist) {
            return res.status(400).json({ message: 'Quality control data is required.' });
        }

        // Create a new Crop object with all the data
        const newCrop = new Crop({
            lister: req.user.id, // Get the user ID from the token
            cropName,
            quantity,
            price,
            images,
            qcChecklist
        });

        const savedCrop = await newCrop.save();
        res.status(201).json(savedCrop);

    } catch (error) {
        console.error("Error creating crop:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// @route   GET /api/crops
// @desc    Get all available crop listings
// @access  Public (or Private with auth)
router.get("/", auth, async (req, res) => {
  try {
    const crops = await Crop.find({ listingStatus: "Available" }).populate(
      "lister",
      "name location"
    );
    res.status(200).json(crops);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   GET /api/crops/my-crops
// @desc    Get all crops for the logged-in user
// @access  Private
router.get("/my-crops", auth, async (req, res) => {
  try {
    const crops = await Crop.find({ lister: req.user.id }).sort({
      createdAt: -1,
    });
    res.status(200).json(crops);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;