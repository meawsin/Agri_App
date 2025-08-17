// routes/orderRoutes.js
const express = require('express');
const router = express.Router();
const Order = require('../models/orderModel');
const Crop = require('../models/cropModel');
const auth = require('../middleware/authMiddleware');
const Wallet = require('../models/walletModel');
const Transaction = require('../models/transactionModel');
const AgentLink = require('../models/agentLinkModel'); // Import AgentLink for commission logic

// @route   POST /api/orders
// @desc    Create a new order and handle all transactions including commission
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        const { cropId, quantity, totalPrice } = req.body;
        const buyerId = req.user.id;

        const crop = await Crop.findById(cropId);
        if (!crop) {
            return res.status(404).json({ message: 'Crop not found.' });
        }
        if (crop.quantity < quantity) {
            return res.status(400).json({ message: 'Not enough quantity available.' });
        }

        // --- Find or Create Wallets ---
        let buyerWallet = await Wallet.findOne({ userId: buyerId });
        if (!buyerWallet) {
            buyerWallet = new Wallet({ userId: buyerId, balance: 10000 }); // Give initial balance for testing
            await buyerWallet.save();
        }

        if (buyerWallet.balance < totalPrice) {
            return res.status(400).json({ message: 'Insufficient balance to make this purchase.' });
        }
        
        const savedOrder = await new Order({ buyer: buyerId, crop: cropId, quantity, totalPrice, paymentStatus: 'Paid' }).save();

        // --- Commission Logic ---
        const sellerId = crop.lister;
        const agentLink = await AgentLink.findOne({ farmerId: sellerId });

        let farmerEarnings = totalPrice;
        
        if (agentLink) {
            const agentId = agentLink.agentId;
            const commissionRate = agentLink.commissionRate;
            const commissionAmount = totalPrice * commissionRate;
            farmerEarnings = totalPrice - commissionAmount;

            let agentWallet = await Wallet.findOne({ userId: agentId });
            if (!agentWallet) {
                agentWallet = new Wallet({ userId: agentId });
                await agentWallet.save();
            }
            await Wallet.findByIdAndUpdate(agentWallet._id, { $inc: { balance: commissionAmount } });
            await new Transaction({ walletId: agentWallet._id, orderId: savedOrder._id, amount: commissionAmount, type: 'Credit', purpose: 'Commission' }).save();
        }
        
        let sellerWallet = await Wallet.findOne({ userId: sellerId });
        if (!sellerWallet) {
            sellerWallet = new Wallet({ userId: sellerId });
            await sellerWallet.save();
        }
        await Wallet.findByIdAndUpdate(sellerWallet._id, { $inc: { balance: farmerEarnings } });
        await new Transaction({ walletId: sellerWallet._id, orderId: savedOrder._id, amount: farmerEarnings, type: 'Credit', purpose: 'Order Payment' }).save();
        
        // --- End Commission Logic ---

        // Debit buyer's wallet
        await Wallet.findByIdAndUpdate(buyerWallet._id, { $inc: { balance: -totalPrice } });
        await new Transaction({ walletId: buyerWallet._id, orderId: savedOrder._id, amount: totalPrice, type: 'Debit', purpose: 'Order Payment' }).save();
        
        // Update crop quantity
        crop.quantity -= quantity;
        if (crop.quantity === 0) {
            crop.listingStatus = 'Sold';
        }
        await crop.save();

        res.status(201).json(savedOrder);

    } catch (error) {
        console.error("Purchase Error:", error);
        res.status(500).json({ message: "Server error during purchase", error: error.message });
    }
});

// @route   GET /api/orders/my-orders
// @desc    Get all orders for the logged-in user
// @access  Private
router.get('/my-orders', auth, async (req, res) => {
    try {
        const orders = await Order.find({ buyer: req.user.id })
                                  .populate('crop', 'cropName images')
                                  .sort({ createdAt: -1 });
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

module.exports = router;
