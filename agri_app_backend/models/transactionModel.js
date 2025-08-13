// models/transactionModel.js
const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    walletId: { type: mongoose.Schema.Types.ObjectId, ref: 'Wallet', required: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' }, // Link to an order if applicable
    amount: { type: Number, required: true },
    type: {
        type: String,
        enum: ['Credit', 'Debit'], // Credit is money in, Debit is money out
        required: true
    },
    purpose: {
        type: String,
        enum: ['Order Payment', 'Withdrawal', 'Commission', 'Escrow Deposit', 'Loan Disbursal'],
        required: true
    },
    status: {
        type: String,
        enum: ['Pending', 'Completed', 'Failed'],
        default: 'Completed'
    }
}, { timestamps: true });

const Transaction = mongoose.model('Transaction', transactionSchema);

module.exports = Transaction;