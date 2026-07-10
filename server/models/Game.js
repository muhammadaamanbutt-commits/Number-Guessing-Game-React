const mongoose = require('mongoose');

const gameSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    targetNumber: {
        type: Number,
        required: true
    },
    minNumber: {
        type: Number,
        default: 1
    },
    maxNumber: {
        type: Number,
        default: 100
    },
    maxAttempts: {
        type: Number,
        default: 10
    },
    attemptsUsed: {
        type: Number,
        default: 0
    },
    guesses: {
        type: [Number],
        default: []
    },
    status: {
        type: String,
        enum: ['active', 'won', 'lost'],
        default: 'active'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Game', gameSchema);
