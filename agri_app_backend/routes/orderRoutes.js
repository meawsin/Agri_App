// routes/orderRoutes.js
const express = require('express');
const router = express.Router();
const Order = require('../models/orderModel');
const Crop = require('../models/cropModel');
const auth = require('../middleware/authMiddleware');
const Wallet = require('../models/walletModel');
const Transaction = require('../models/transactionModel');
const AgentLink = require('../models/agentLinkModel');
const User = require('../models/userModel'); // Import User model

// @route   POST /api/orders
// @desc    Create a new order and handle all detailed transactions
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        const { cropId, quantity, totalPrice } = req.body;
        const buyerId = req.user.id;

        // Fetch crop and seller details in one go
        const crop = await Crop.findById(cropId).populate('lister', 'name');
        if (!crop) {
            return res.status(404).json({ message: 'Crop not found.' });
        }
        if (crop.quantity < quantity) {
            return res.status(400).json({ message: 'Not enough quantity available.' });
        }

        const buyerWallet = await Wallet.findOne({ userId: buyerId });
        if (!buyerWallet || buyerWallet.balance < totalPrice) {
            return res.status(400).json({ message: 'Insufficient balance to make this purchase.' });
        }
        
        const sellerId = crop.lister._id;
        const savedOrder = await new Order({ buyer: buyerId, seller: sellerId, crop: cropId, quantity, totalPrice, paymentStatus: 'Paid' }).save();

        // --- Debit Buyer's Wallet with full details ---
        await Wallet.findByIdAndUpdate(buyerWallet._id, { $inc: { balance: -totalPrice } });
        await new Transaction({
            walletId: buyerWallet._id,
            orderId: savedOrder._id,
            amount: totalPrice,
            type: 'Debit',
            purpose: 'Order Payment',
            fromUser: buyerId,
            toUser: sellerId,
            description: `Paid for ${quantity}kg of ${crop.cropName} to ${crop.lister.name}`
        }).save();
        
        // --- Commission and Seller Payment Logic ---
        const agentLink = await AgentLink.findOne({ farmerId: sellerId });
        let farmerEarnings = totalPrice;
        
        if (agentLink) {
            const agentId = agentLink.agentId;
            const commissionRate = agentLink.commissionRate;
            const commissionAmount = totalPrice * commissionRate;
            farmerEarnings = totalPrice - commissionAmount;

            const agentWallet = await Wallet.findOneAndUpdate({ userId: agentId }, { $inc: { balance: commissionAmount } }, { upsert: true, new: true });
            await new Transaction({
                walletId: agentWallet._id,
                orderId: savedOrder._id,
                amount: commissionAmount,
                type: 'Credit',
                purpose: 'Commission',
                fromUser: buyerId, // The payment originates from the buyer
                toUser: agentId,
                description: `Commission for ${crop.cropName} sale from ${crop.lister.name}`
            }).save();
        }
        
        const sellerWallet = await Wallet.findOneAndUpdate({ userId: sellerId }, { $inc: { balance: farmerEarnings } }, { upsert: true, new: true });
        await new Transaction({
            walletId: sellerWallet._id,
            orderId: savedOrder._id,
            amount: farmerEarnings,
            type: 'Credit',
            purpose: 'Order Payment',
            fromUser: buyerId,
            toUser: sellerId,
            description: `Payment received for ${crop.cropName}`
        }).save();
        
        // --- End Logic ---

        // Update crop quantity
        crop.quantity -= quantity;
        if (crop.quantity <= 0) {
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