const mongoose = require('mongoose');

const StrategySchema = new mongoose.Schema({
    companyName: {
        type: String,
        required: true,
    },
    industry: {
        type: String,
        required: true,
    },
    targetAudience: {
        type: String,
        required: true,
    },
    productDescription: {
        type: String,
        required: true,
    },
    goal: {
        type: String,
        required: true,
    },
    tone: {
        type: String,
        default: 'Professional',
    },
    platforms: {
        type: [String],
        default: [],
    },
    strategyContent: {
        type: String,
        required: true,
    },
    source: {
        type: String,
        enum: ['gemini-ai', 'fallback'],
        default: 'gemini-ai',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Strategy', StrategySchema);
