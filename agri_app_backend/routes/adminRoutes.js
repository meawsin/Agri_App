// agri_app_backend/routes/adminRoutes.js

const express = require('express');
const router = express.Router();
const User = require('../models/userModel');
const Order = require('../models/orderModel');
const Transaction = require('../models/transactionModel');
// You might need to create these models if they don't exist
// const QCReport = require('../models/qcReportModel');
// const Dispute = require('../models/disputeModel');

// --- GEMINI API SETUP ---
// Make sure to install the Google Generative AI SDK
// npm install @google/generative-ai
const { GoogleGenerativeAI } = require('@google/generative-ai');

// IMPORTANT: Add your GEMINI_API_KEY to your .env file
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);


// --- DASHBOARD STATS ---
router.get('/dashboard-stats', async (req, res) => {
    try {
        const activeUsers = await User.countDocuments({ role: { $ne: 'admin' } });
        const activeOrders = await Order.countDocuments({ status: { $in: ['pending', 'processing'] } });
        const openDisputes = 0; // Replace with your dispute model logic
        
        // Simplified revenue calculation
        const successfulTransactions = await Transaction.find({ status: 'completed' });
        const revenue = successfulTransactions.reduce((acc, curr) => acc + curr.amount, 0);

        // Dummy data for charts - replace with real aggregation queries
        const userGrowthLabels = ['May', 'June', 'July', 'August', 'September'];
        const userGrowthData = [10, 25, 40, 60, activeUsers];
        const salesDataLabels = ['May', 'June', 'July', 'August', 'September'];
        const salesData = [12000, 19000, 30000, 50000, revenue];

        res.json({
            activeUsers,
            activeOrders,
            openDisputes,
            revenue,
            userGrowthLabels,
            userGrowthData,
            salesDataLabels,
            salesData
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching dashboard stats', error: error.message });
    }
});

// --- QUALITY MANAGEMENT ---
router.get('/qc-reports', async (req, res) => {
    // Replace with your actual QCReport model and logic
    res.json([
        { _id: 'QC001', productName: 'Organic Tomatoes', supplierName: 'FreshFarms', reportDate: new Date(), status: 'Approved' }
    ]);
});

router.get('/disputes', async (req, res) => {
    // Replace with your actual Dispute model and logic
    res.json([
         { _id: 'D001', order: 'ORD-1023', user: { name: 'John Doe' }, reason: 'Incorrect item received', status: 'Open' }
    ]);
});

// --- FUNDS ---
router.get('/funds-overview', async (req, res) => {
    try {
        const transactions = await Transaction.find().sort({ date: -1 }).limit(10);
        const disasterFund = 50000; // Replace with real logic
        const escrowTotal = 2500; // Replace with real logic

        res.json({ transactions, disasterFund, escrowTotal });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching funds overview', error: error.message });
    }
});


// --- ANALYTICS ---
router.get('/analytics-data', async (req, res) => {
    // In a real app, you would run aggregation queries on your database here
    const analyticsData = {
        salesTrends: {
            labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
            datasets: [{
                label: 'Sales ($)',
                data: [65000, 59000, 80000, 81000, 56000, 55000, 90000],
                borderColor: 'rgb(75, 192, 192)',
                backgroundColor: 'rgba(75, 192, 192, 0.5)',
            }],
        },
        supplyDemand: {
            labels: ['North', 'South', 'East', 'West', 'Central'],
            datasets: [
                { label: 'Supply', data: [120, 150, 180, 90, 200], backgroundColor: 'rgba(255, 99, 132, 0.5)' },
                { label: 'Demand', data: [110, 160, 170, 100, 190], backgroundColor: 'rgba(54, 162, 235, 0.5)' },
            ],
        },
        productPerformance: {
            labels: ['Tomatoes', 'Avocados', 'Corn', 'Onions', 'Potatoes'],
            datasets: [{
                label: '# of Orders',
                data: [120, 95, 80, 75, 150],
                backgroundColor: ['rgba(255, 99, 132, 0.2)', 'rgba(54, 162, 235, 0.2)', 'rgba(255, 206, 86, 0.2)', 'rgba(75, 192, 192, 0.2)', 'rgba(153, 102, 255, 0.2)'],
                borderColor: ['rgba(255, 99, 132, 1)', 'rgba(54, 162, 235, 1)', 'rgba(255, 206, 86, 1)', 'rgba(75, 192, 192, 1)', 'rgba(153, 102, 255, 1)'],
                borderWidth: 1,
            }],
        },
    };
    res.json(analyticsData);
});


// --- GEMINI API ROUTES ---

router.post('/suggest-dispute-steps', async (req, res) => {
    try {
        const { dispute } = req.body;
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });

        const prompt = `An e-commerce dispute has been filed. Details:
- Order ID: ${dispute.order}
- User: ${dispute.user?.name}
- Reason for dispute: "${dispute.reason}"
- Current status: ${dispute.status}

Provide a concise, step-by-step action plan for an admin to resolve this dispute. Format the response as a numbered list.`;
        
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        res.json({ suggestion: text });
    } catch (error) {
        res.status(500).json({ message: 'Error generating suggestion from Gemini', error: error.message });
    }
});


router.post('/generate-analytics-insights', async (req, res) => {
    try {
        const { analyticsData } = req.body;
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });

        const prompt = `Analyze the following e-commerce analytics data and provide a summary of key insights and actionable recommendations.
        
        Data:
        - Sales Trends (last 7 months): ${JSON.stringify(analyticsData.salesTrends.datasets[0].data)} with labels ${JSON.stringify(analyticsData.salesTrends.labels)}
        - Regional Supply vs. Demand: ${JSON.stringify(analyticsData.supplyDemand.datasets)} with labels ${JSON.stringify(analyticsData.supplyDemand.labels)}
        - Top Product Performance (# of orders): ${JSON.stringify(analyticsData.productPerformance.datasets[0].data)} with labels ${JSON.stringify(analyticsData.productPerformance.labels)}

        Provide the analysis in three sections: "Sales Trends", "Supply/Demand Analysis", and "Product Performance". Use bullet points for key observations and recommendations.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        res.json({ insights: text });
    } catch (error) {
        res.status(500).json({ message: 'Error generating insights from Gemini', error: error.message });
    }
});


module.exports = router;