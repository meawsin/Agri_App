// routes/userRoutes.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

// @route   POST /api/users/register
// @desc    Register a new user securely
router.post('/register', async (req, res) => {
    try {
        const { userId, password, name, userType, location } = req.body;

        // 1. Check if user already exists
        const existingUser = await User.findOne({ userId });
        if (existingUser) {
            return res.status(400).json({ message: "User with this ID already exists." });
        }

        // 2. Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Create a new user with the hashed password
        const newUser = new User({
            userId,
            password: hashedPassword,
            name,
            userType,
            location
        });

        const savedUser = await newUser.save();

        // 4. Create a wallet for the new user (we'll call the wallet API endpoint)
        // Note: You would typically use an internal function call or a message queue for this.
        // For simplicity, we're assuming the frontend will make a separate call to POST /api/wallets.


        res.status(201).json({
            message: "User registered successfully!",
            userId: savedUser._id
        });

    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});


// @route   POST /api/users/login
// @desc    Authenticate user and return a token
router.post('/login', async (req, res) => {
    try {
        const { userId, password } = req.body;

        // 1. Check if user exists
        const user = await User.findOne({ userId });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials." });
        }

        // 2. Compare the provided password with the stored hash
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials." });
        }

        // 3. If credentials are correct, create a JWT payload
        const payload = {
            user: {
                id: user.id,
                userType: user.userType
            }
        };

        // 4. Sign the token
        jwt.sign(
            payload,
            process.env.JWT_SECRET, // Your secret key from the .env file
            { expiresIn: '3h' }, // Token expires in 3 hours
            (err, token) => {
                if (err) throw err;
                res.status(200).json({ token });
            }
        );

    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});


module.exports = router;