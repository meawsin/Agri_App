// routes/transactionRoutes.js
const express = require('express');
const router = express.Router();
const Transaction = require('../models/transactionModel');
const Wallet = require('../models/walletModel');
const auth = require('../middleware/authMiddleware'); // 1. Import the middleware

// ... (keep the POST '/' route as is)

// @route   GET /api/transactions/wallet/:walletId
// @desc    Get all transactions for a specific wallet
// @access  Private
router.get('/wallet/:walletId', auth, async (req, res) => { // 2. Add 'auth' middleware here
    try {
        // Security check: Ensure the user requesting the transactions owns the wallet
        const wallet = await Wallet.findById(req.params.walletId);
        if (!wallet || wallet.userId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Access denied.' });
        }

        const transactions = await Transaction.find({ walletId: req.params.walletId })
                                              .sort({ createdAt: -1 });
        res.status(200).json(transactions);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

module.exports = router;
