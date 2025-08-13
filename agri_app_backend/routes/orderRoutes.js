// routes/orderRoutes.js
const express = require('express');
const router = express.Router();
const Order = require('../models/orderModel');
const Crop = require('../models/cropModel');
const auth = require('../middleware/authMiddleware'); // <-- Import the middleware

// @route   POST /api/orders
// @desc    Create a new order
// @access  Private
router.post('/', auth, async (req, res) => { // <-- Add 'auth' middleware here
    try {
        const { cropId, quantity, totalPrice } = req.body;

        const crop = await Crop.findById(cropId);
        if (!crop) {
            return res.status(404).json({ message: 'Crop not found.' });
        }
        if (crop.quantity < quantity) {
            return res.status(400).json({ message: 'Not enough quantity available.' });
        }

        const newOrder = new Order({
            buyer: req.user.id, // <-- Get the user ID from the token payload
            crop: cropId,
            quantity: quantity,
            totalPrice: totalPrice,
        });

        crop.quantity -= quantity;
        if (crop.quantity === 0) {
            crop.listingStatus = 'Sold';
        }

        const savedOrder = await newOrder.save();
        await crop.save();

        res.status(201).json(savedOrder);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/orders/user/:userId
// @desc    Get all orders for a specific user
// @access  Private (A user should only be able to see their own orders)
router.get('/my-orders', auth, async (req, res) => { // <-- Secure this route
    try {
        const orders = await Order.find({ buyer: req.user.id }) // <-- Use req.user.id
                                  .populate('crop', 'cropName images');
        
        if (!orders) {
            return res.status(404).json({ message: 'No orders found for this user.' });
        }

        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

module.exports = router;