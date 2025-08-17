// routes/agentRoutes.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const auth = require('../middleware/authMiddleware');
const AgentLink = require('../models/agentLinkModel');
const User = require('../models/userModel');
const Crop = require('../models/cropModel');
const Wallet = require('../models/walletModel');

// @route   POST /api/agent/link-farmer
// @desc    Link an existing farmer to the logged-in agent
router.post('/link-farmer', auth, async (req, res) => {
    try {
        const { farmerMobileNumber } = req.body;
        const agentId = req.user.id;
        const farmer = await User.findOne({ userId: farmerMobileNumber, userType: 'Farmer' });
        if (!farmer) {
            return res.status(404).json({ message: 'Farmer not found with this mobile number.' });
        }
        const existingLink = await AgentLink.findOne({ farmerId: farmer._id });
        if (existingLink) {
            return res.status(400).json({ message: 'This farmer is already linked to another agent.' });
        }
        const newLink = new AgentLink({ agentId, farmerId: farmer._id });
        await newLink.save();
        res.status(201).json({ message: 'Farmer linked successfully!', farmerName: farmer.name });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// @route   GET /api/agent/my-farmers
// @desc    Get all farmers linked to the logged-in agent
router.get('/my-farmers', auth, async (req, res) => {
    try {
        const links = await AgentLink.find({ agentId: req.user.id })
                                         .populate('farmerId', 'name location userId');
        const farmers = links.map(link => link.farmerId);
        res.status(200).json(farmers);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// @route   GET /api/agent/farmer-crops/:farmerId
// @desc    Get all crops for a specific farmer managed by the agent
router.get('/farmer-crops/:farmerId', auth, async (req, res) => {
    try {
        const { farmerId } = req.params;
        const link = await AgentLink.findOne({ agentId: req.user.id, farmerId });
        if (!link) {
            return res.status(403).json({ message: 'You are not authorized to manage this farmer.' });
        }
        const crops = await Crop.find({ lister: farmerId }).sort({ createdAt: -1 });
        res.status(200).json(crops);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// @route   POST /api/agent/farmer-crops
// @desc    Create a new crop listing on behalf of a farmer with auto-grading
router.post('/farmer-crops', auth, async (req, res) => {
    try {
        const { farmerId, cropName, quantity, price, images, qcChecklist } = req.body;
        const link = await AgentLink.findOne({ agentId: req.user.id, farmerId });
        if (!link) {
            return res.status(403).json({ message: 'You are not authorized to manage this farmer.' });
        }

        let qualityGrade = 'Low-grade';
        if (qcChecklist) {
            const { moisturePercentage, freshnessRating, isPestFree } = qcChecklist;
            if (isPestFree && freshnessRating >= 4 && moisturePercentage <= 14) {
                qualityGrade = 'Premium';
            } else if (isPestFree && freshnessRating >= 3 && moisturePercentage <= 18) {
                qualityGrade = 'Standard';
            }
        }

        const newCrop = new Crop({ lister: farmerId, cropName, quantity, price, images, qcChecklist, qualityGrade });
        const savedCrop = await newCrop.save();
        res.status(201).json(savedCrop);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// @route   POST /api/agent/create-and-link-farmer
// @desc    Agent creates a new farmer account and links it
router.post('/create-and-link-farmer', auth, async (req, res) => {
    try {
        const { name, mobileNumber, password, location } = req.body;
        let farmer = await User.findOne({ userId: mobileNumber });
        if (farmer) {
            return res.status(400).json({ message: 'A user with this mobile number already exists.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        farmer = new User({ name, userId: mobileNumber, password: hashedPassword, location, userType: 'Farmer' });
        await farmer.save();

        await new Wallet({ userId: farmer._id }).save();
        await new AgentLink({ agentId: req.user.id, farmerId: farmer._id }).save();

        res.status(201).json({ message: `Farmer '${name}' created and linked successfully!` });
    } catch (error) {
        console.error("Error creating farmer:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

module.exports = router;
