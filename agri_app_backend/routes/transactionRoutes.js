// routes/transactionRoutes.js
const express = require('express');
const router = express.Router();
const Transaction = require('../models/transactionModel');
const Wallet = require('../models/walletModel');

// @route   POST /api/transactions
// @desc    Create a new transaction (This would be called by other functions, e.g., after an order is paid)
router.post('/', async (req, res) => {
    // This is a simplified version. A real transaction needs more security.
    try {
        const { walletId, orderId, amount, type, purpose } = req.body;

        // Update the wallet balance
        const balanceUpdate = type === 'Credit' ? amount : -amount;
        await Wallet.findByIdAndUpdate(walletId, { $inc: { balance: balanceUpdate } });

        // Create the transaction record
        const newTransaction = new Transaction({
            walletId,
            orderId,
            amount,
            type,
            purpose
        });

        const savedTransaction = await newTransaction.save();
        res.status(201).json(savedTransaction);

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});


// @route   GET /api/transactions/wallet/:walletId
// @desc    Get all transactions for a specific wallet
router.get('/wallet/:walletId', async (req, res) => {
    try {
        const transactions = await Transaction.find({ walletId: req.params.walletId })
                                              .sort({ createdAt: -1 }); // Show newest first
        res.status(200).json(transactions);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});


module.exports = router;