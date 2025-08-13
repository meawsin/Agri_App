// routes/walletRoutes.js
const express = require('express');
const router = express.Router();
const Wallet = require('../models/walletModel');
const User = require('../models/userModel'); // Needed for Dealer Badge logic

// @route   POST /api/wallets
// @desc    Create a wallet for a user (usually called during registration)
router.post('/', async (req, res) => {
    try {
        const { userId } = req.body;
        // Check if wallet already exists
        const existingWallet = await Wallet.findOne({ userId });
        if (existingWallet) {
            return res.status(400).json({ message: 'Wallet already exists for this user.' });
        }
        const newWallet = new Wallet({ userId: userId });
        const savedWallet = await newWallet.save();
        res.status(201).json(savedWallet);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/wallets/user/:userId
// @desc    Get wallet details for a specific user
router.get('/user/:userId', async (req, res) => {
    try {
        const wallet = await Wallet.findOne({ userId: req.params.userId });
        if (!wallet) {
            return res.status(404).json({ message: 'Wallet not found.' });
        }
        res.status(200).json(wallet);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/wallets/escrow/deposit
// @desc    Handle escrow deposits for dealers and update their badge
router.post('/escrow/deposit', async (req, res) => {
    // Note: In a real app, this would be a more complex transaction
    // linked to a payment gateway (like bKash, Stripe, etc.)
    try {
        const { userId, amount } = req.body;

        const wallet = await Wallet.findOneAndUpdate(
            { userId: userId },
            { $inc: { escrowBalance: amount } }, // Increment the escrow balance
            { new: true } // Return the updated document
        );

        if (!wallet) {
            return res.status(404).json({ message: 'Wallet not found.' });
        }
        
        // You can add the logic here to update the Dealer's badge based on the new escrowBalance

        res.status(200).json(wallet);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});


module.exports = router;