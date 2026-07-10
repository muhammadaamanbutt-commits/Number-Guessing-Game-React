const express = require('express');
const jwt = require('jsonwebtoken');
const Game = require('../models/Game');
const Stat = require('../models/Stat');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'guess-master-secret-key-2024';

// Middleware to verify token and get user
const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Authentication required' });
    }
    try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};

// Start a new game
router.post('/start', authenticate, async (req, res) => {
    try {
        const { minNumber = 1, maxNumber = 100, maxAttempts = 10 } = req.body;

        // Generate random target number
        const targetNumber = Math.floor(Math.random() * (maxNumber - minNumber + 1)) + minNumber;

        const newGame = await Game.create({
            userId: req.userId,
            targetNumber,
            minNumber,
            maxNumber,
            maxAttempts,
            attemptsUsed: 0,
            guesses: [],
            status: 'active'
        });

        res.json({
            gameId: newGame._id,
            minNumber,
            maxNumber,
            maxAttempts,
            attemptsLeft: maxAttempts,
            status: 'active'
        });
    } catch (error) {
        console.error('Start game error:', error);
        res.status(500).json({ message: 'Failed to start game' });
    }
});

// Make a guess
router.post('/guess', authenticate, async (req, res) => {
    try {
        const { gameId, guess } = req.body;

        const game = await Game.findOne({ _id: gameId, userId: req.userId });

        if (!game) {
            return res.status(404).json({ message: 'Game not found' });
        }

        if (game.status !== 'active') {
            return res.status(400).json({ message: 'Game is already finished', status: game.status });
        }

        const numGuess = parseInt(guess, 10);
        if (isNaN(numGuess) || numGuess < game.minNumber || numGuess > game.maxNumber) {
            return res.status(400).json({
                message: `Please enter a number between ${game.minNumber} and ${game.maxNumber}`
            });
        }

        // Update game
        const newAttemptsUsed = game.attemptsUsed + 1;
        const newGuesses = [...game.guesses, numGuess];
        let newStatus = 'active';
        let hint = '';

        if (numGuess === game.targetNumber) {
            newStatus = 'won';
            hint = 'correct';
            // Update user stats
            await updateStats(req.userId, true, newAttemptsUsed);
        } else if (newAttemptsUsed >= game.maxAttempts) {
            newStatus = 'lost';
            hint = numGuess < game.targetNumber ? 'higher' : 'lower';
            await updateStats(req.userId, false, newAttemptsUsed);
        }
        else {
            hint = numGuess < game.targetNumber ? 'higher' : 'lower';
        }

        game.attemptsUsed = newAttemptsUsed;
        game.guesses = newGuesses;
        game.status = newStatus;
        await game.save();

        const response = {
            hint,
            attemptsUsed: newAttemptsUsed,
            attemptsLeft: game.maxAttempts - newAttemptsUsed,
            status: newStatus,
            guesses: newGuesses
        };

        if (newStatus !== 'active') {
            response.targetNumber = game.targetNumber;
        }

        res.json(response);
    } catch (error) {
        console.error('Guess error:', error);
        res.status(500).json({ message: 'Failed to process guess' });
    }
});

// Get user stats
router.get('/stats', authenticate, async (req, res) => {
    try {
        let stats = await Stat.findOne({ userId: req.userId });

        if (!stats) {
            stats = {
                userId: req.userId,
                currentStreak: 0,
                bestScore: null,
                totalGames: 0,
                wins: 0,
                losses: 0
            };
        }

        res.json({
            currentStreak: stats.currentStreak,
            bestScore: stats.bestScore,
            totalGames: stats.totalGames,
            wins: stats.wins,
            losses: stats.losses
        });
    } catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({ message: 'Failed to get stats' });
    }
});

// Helper function to update stats
async function updateStats(userId, won, attempts) {
    try {
        let stats = await Stat.findOne({ userId });

        if (!stats) {
            stats = new Stat({
                userId: userId,
                currentStreak: 0,
                bestScore: null,
                totalGames: 0,
                wins: 0,
                losses: 0
            });
        }

        stats.totalGames += 1;

        if (won) {
            stats.wins += 1;
            stats.currentStreak += 1;
            if (stats.bestScore === null || attempts < stats.bestScore) {
                stats.bestScore = attempts;
            }
        } else {
            stats.losses += 1;
            stats.currentStreak = 0;
        }

        await stats.save();
    } catch (error) {
        console.error('Update stats error:', error);
    }
}

module.exports = router;
