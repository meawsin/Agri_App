// Import required packages
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config(); // This loads the variables from .env

// Initialize the app
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // Allow the server to accept JSON data

// --- Database Connection ---
mongoose.connect(process.env.MONGO_URI)

.then(() => console.log("✅ MongoDB Atlas Connected!"))
.catch((err) => console.error("Error connecting to MongoDB:", err));

// A simple test route
app.get('/', (req, res) => {
    res.send('Welcome to the AgriApp API!');
});

// Start the server
app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});

// --- Routes ---
const userRoutes = require('./routes/userRoutes');
const cropRoutes = require('./routes/cropRoutes');
const productionPlanRoutes = require('./routes/productionPlanRoutes');
const orderRoutes = require('./routes/orderRoutes');
const walletRoutes = require('./routes/walletRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const agentRoutes = require('./routes/agentroutes');
const adminRoutes = require('./routes/adminRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const disasterRoutes = require('./routes/disasterRoutes');
const qcAgentRoutes = require('./routes/qcAgentRoutes');

app.use('/api/users', userRoutes);
app.use('/api/crops', cropRoutes);
app.use('/api/plans', productionPlanRoutes); 
app.use('/api/orders', orderRoutes);
app.use('/api/wallets', walletRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/agent', agentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/disasters', disasterRoutes);
app.use('/api/qc-agents', qcAgentRoutes);