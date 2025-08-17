// models/agentLinkModel.js
const mongoose = require('mongoose');

const agentLinkSchema = new mongoose.Schema({
    agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    commissionRate: { type: Number, required: true, default: 0.1 } // Default to 10%
}, { timestamps: true });

agentLinkSchema.index({ farmerId: 1 }, { unique: true });

const AgentLink = mongoose.model('AgentLink', agentLinkSchema);

module.exports = AgentLink;