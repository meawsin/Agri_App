// models/walletModel.js
const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    
    // Main Balance
    balance: { type: Number, required: true, default: 0 },
    
    // Escrow Balance for disputed transactions
    escrowBalance: { type: Number, default: 0 },
    
    // Disaster Management Fund Balance
    disasterFundBalance: { type: Number, default: 0 },
    
    // Micro-finance Integration
    microFinance: {
        isEligible: { type: Boolean, default: false },
        creditLimit: { type: Number, default: 0 },
        currentLoan: { type: Number, default: 0 },
        loanHistory: [{
            loanId: { type: String },
            amount: { type: Number },
            interestRate: { type: Number },
            startDate: { type: Date },
            dueDate: { type: Date },
            status: { type: String, enum: ['Active', 'Paid', 'Defaulted'], default: 'Active' },
            bKashLoanId: { type: String } // Integration with bKash Loan API
        }],
        creditScore: { type: Number, default: 0, min: 0, max: 1000 },
        lastCreditCheck: { type: Date }
    },
    
    // Payment Preferences
    paymentPreference: {
        method: { type: String, default: 'bKash' }, // e.g., 'bKash', 'Bank', 'Mobile Banking'
        details: { type: String, default: '' }, // e.g., phone number or account info
        isVerified: { type: Boolean, default: false }
    },
    
    // Transaction Limits and Security
    dailyLimit: { type: Number, default: 100000 }, // Daily withdrawal limit
    monthlyLimit: { type: Number, default: 1000000 }, // Monthly withdrawal limit
    lastWithdrawalDate: { type: Date },
    lastWithdrawalAmount: { type: Number, default: 0 },
    
    // Offline Mode Support
    offlineBalance: { type: Number, default: 0 },
    lastSyncTime: { type: Date, default: Date.now },
    
    // Wallet Status
    status: { 
        type: String, 
        enum: ['Active', 'Suspended', 'Frozen', 'Under Review'],
        default: 'Active'
    },
    
    // KYC and Verification
    kycStatus: { 
        type: String, 
        enum: ['Unverified', 'Pending', 'Verified', 'Rejected'],
        default: 'Unverified'
    },
    kycDocuments: [{
        type: { type: String }, // e.g., 'NID', 'Passport', 'Driving License'
        documentNumber: { type: String },
        documentImage: { type: String },
        verificationDate: { type: Date },
        verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    }]

}, { timestamps: true });

// Indexes for better performance
walletSchema.index({ userId: 1 });
walletSchema.index({ status: 1 });
walletSchema.index({ 'microFinance.isEligible': 1 });

// Calculate total available balance
walletSchema.virtual('totalAvailableBalance').get(function() {
    return this.balance + this.escrowBalance + this.disasterFundBalance;
});

// Check if user can withdraw specified amount
walletSchema.methods.canWithdraw = function(amount) {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // Check daily limit
    if (this.lastWithdrawalDate && this.lastWithdrawalDate >= startOfDay) {
        if (this.lastWithdrawalAmount + amount > this.dailyLimit) {
            return false;
        }
    }
    
    // Check monthly limit (simplified - in production, you'd want to track monthly totals)
    if (amount > this.monthlyLimit) {
        return false;
    }
    
    return this.balance >= amount;
};

// Update withdrawal tracking
walletSchema.methods.updateWithdrawalTracking = function(amount) {
    this.lastWithdrawalDate = new Date();
    this.lastWithdrawalAmount = amount;
    this.balance -= amount;
};

const Wallet = mongoose.model('Wallet', walletSchema);
module.exports = Wallet;