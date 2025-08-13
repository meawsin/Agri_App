// models/walletModel.js
const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    balance: { type: Number, required: true, default: 0 },
    // For dealer's escrow deposit, which determines their badge
    escrowBalance: { type: Number, default: 0 },
    // For micro-loan integration, e.g., bKash
    paymentPreference: {
        method: String, // e.g., 'bKash'
        details: String // e.g., phone number
    }
}, { timestamps: true });

const Wallet = mongoose.model('Wallet', walletSchema);

module.exports = Wallet;