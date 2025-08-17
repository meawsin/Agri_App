// routes/userRoutes.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const Wallet = require('../models/walletModel');
const auth = require('../middleware/authMiddleware'); // <-- THIS IS THE FIX

// @route   POST /api/users/register
// @desc    Register a new user securely and create their wallet
router.post('/register', async (req, res) => {
    try {
        const { userId, password, name, userType, location } = req.body;

        const existingUser = await User.findOne({ userId });
        if (existingUser) {
            return res.status(400).json({ message: "User with this ID already exists." });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            userId,
            password: hashedPassword,
            name,
            userType,
            location
        });

        const savedUser = await newUser.save();

        const newWallet = new Wallet({ userId: savedUser._id, balance: 10000 });
        await newWallet.save();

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

        const user = await User.findOne({ userId });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials." });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials." });
        }

        const payload = {
            user: {
                id: user.id,
                userType: user.userType
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '3h' },
            (err, token) => {
                if (err) throw err;
                res.status(200).json({ token });
            }
        );

    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// @route   GET /api/users/profile
// @desc    Get the logged-in user's profile
// @access  Private
router.get('/profile', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// @route   PUT /api/users/profile
// @desc    Update the logged-in user's profile
// @access  Private
router.put('/profile', auth, async (req, res) => {
    try {
        const { name, location, paymentMethod } = req.body;
        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { name, location, paymentMethod },
            { new: true }
        ).select('-password');
        res.json(updatedUser);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// @route   PUT /api/users/change-password
// @desc    Change the logged-in user's password
// @access  Private
router.put('/change-password', auth, async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;
        const user = await User.findById(req.user.id);

        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Incorrect old password' });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();

        res.json({ message: 'Password changed successfully' });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

module.exports = router;
