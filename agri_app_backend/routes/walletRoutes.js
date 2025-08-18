// routes/walletRoutes.js
const express = require("express");
const router = express.Router();
const Wallet = require("../models/walletModel");
const User = require("../models/userModel");
const Transaction = require("../models/transactionModel"); // <-- THIS IS THE FIX
const auth = require("../middleware/authMiddleware");

// @route   POST /api/wallets
// @desc    Create a wallet for a user (usually called during registration)
router.post("/", async (req, res) => {
  try {
    const { userId } = req.body;
    const existingWallet = await Wallet.findOne({ userId });
    if (existingWallet) {
      return res
        .status(400)
        .json({ message: "Wallet already exists for this user." });
    }
    const newWallet = new Wallet({ userId: userId });
    const savedWallet = await newWallet.save();
    res.status(201).json(savedWallet);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   GET /api/wallets/user/:userId
// @desc    Get wallet details for a specific user
router.get("/user/:userId", auth, async (req, res) => {
  // Added auth for consistency
  try {
    const wallet = await Wallet.findOne({ userId: req.params.userId });
    if (!wallet) {
      return res.status(404).json({ message: "Wallet not found." });
    }
    res.status(200).json(wallet);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   POST /api/wallets/escrow/deposit
// @desc    Handle escrow deposits for dealers and update their badge
router.post("/escrow/deposit", auth, async (req, res) => {
  try {
    const { userId, amount } = req.body;
    const wallet = await Wallet.findOneAndUpdate(
      { userId: userId },
      { $inc: { escrowBalance: amount } },
      { new: true }
    );

    if (!wallet) {
      return res.status(404).json({ message: "Wallet not found." });
    }
    res.status(200).json(wallet);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   POST /api/wallets/add-money
// @desc    Add money to the logged-in user's wallet (Retailer only)
// @access  Private
router.post("/add-money", auth, async (req, res) => {
  try {
    const { amount } = req.body;
    const userId = req.user.id;
    const user = await User.findById(userId); // Fetch user for details

    if (!user || user.userType !== "Retailer") {
      return res.status(403).json({ message: "Only retailers can add money." });
    }
    if (!amount || amount <= 0) {
      return res
        .status(400)
        .json({ message: "Please provide a valid amount." });
    }

    const wallet = await Wallet.findOneAndUpdate(
      { userId: userId },
      { $inc: { balance: amount } },
      { new: true, upsert: true }
    );

    // Create a detailed transaction record
    const depositTransaction = new Transaction({
      walletId: wallet._id,
      amount: amount,
      type: "Credit",
      purpose: "Wallet Deposit",
      fromUser: userId, // Self-deposit
      toUser: userId,
      description: `Deposited ৳${amount} into wallet.`,
      status: "Completed",
    });
    await depositTransaction.save();

    res
      .status(200)
      .json({
        message: "Money added successfully!",
        newBalance: wallet.balance,
      });
  } catch (error) {
    console.error("Add Money Error:", error);
    res
      .status(500)
      .json({
        message: "Server error while adding money",
        error: error.message,
      });
  }
});

// @route   GET /api/wallets/my-wallet
// @desc    Get the logged-in user's wallet
// @access  Private
router.get("/my-wallet", auth, async (req, res) => {
  try {
    const wallet = await Wallet.findOne({ userId: req.user.id });
    if (!wallet) {
      const newWallet = new Wallet({ userId: req.user.id });
      const savedWallet = await newWallet.save();
      return res.status(200).json(savedWallet);
    }
    res.status(200).json(wallet);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
