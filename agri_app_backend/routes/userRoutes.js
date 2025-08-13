// routes/userRoutes.js
const express = require('express');
const router = express.Router();
const User = require('../models/userModel'); // Import the User model

// @route   POST /api/users/register
// @desc    Register a new user
router.post('/register', async (req, res) => {
    try {
        // Check if user already exists
        const existingUser = await User.findOne({ userId: req.body.userId });
        if (existingUser) {
            return res.status(400).json({ message: "User with this ID already exists." });
        }

        // Create a new user instance from the request body
        const newUser = new User({
            userId: req.body.userId,
            name: req.body.name,
            userType: req.body.userType,
            location: req.body.location,
        });

        // Save the new user to the database
        const savedUser = await newUser.save();

        res.status(201).json(savedUser); // Respond with the created user data

    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

module.exports = router;