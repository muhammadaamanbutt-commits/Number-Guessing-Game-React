const express = require('express');
const jwt = require('jsonwebtoken');
const { db, reloadDb } = require('../db');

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
router.post('/start', authenticate, (req, res) => {
    try {
        reloadDb();
        const { minNumber = 1, maxNumber = 100, maxAttempts = 10 } = req.body;

        // Generate random target number
        const targetNumber = Math.floor(Math.random() * (maxNumber - minNumber + 1)) + minNumber;

        const newGame = {
            id: Date.now().toString(),
            oderId: req.userId,
            targetNumber,
            minNumber,
            maxNumber,
            maxAttempts,
            attemptsUsed: 0,
            guesses: [],
            status: 'active', // active, won, lost
            createdAt: new Date()
        };

        db.get('games').push(newGame).write();

        res.json({
            gameId: newGame.id,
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
router.post('/guess', authenticate, (req, res) => {
    try {
        reloadDb();
        const { gameId, guess } = req.body;

        const game = db.get('games').find({ id: gameId, oderId: req.userId }).value();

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
            updateStats(req.userId, true, newAttemptsUsed);
        } else if (newAttemptsUsed >= game.maxAttempts) {
            newStatus = 'lost';
            hint = numGuess < game.targetNumber ? 'higher' : 'lower';
            updateStats(req.userId, false, newAttemptsUsed);
        }
        else {
            hint = numGuess < game.targetNumber ? 'higher' : 'lower';
        }

        db.get('games')
            .find({ id: gameId })
            .assign({ attemptsUsed: newAttemptsUsed, guesses: newGuesses, status: newStatus })
            .write();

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
router.get('/stats', authenticate, (req, res) => {
    try {
        reloadDb();
        let stats = db.get('stats').find({ oderId: req.userId }).value();

        if (!stats) {
            stats = {
                oderId: req.userId,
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
function updateStats(userId, won, attempts) {
    reloadDb();
    let stats = db.get('stats').find({ oderId: userId }).value();

    if (!stats) {
        stats = {
            id: Date.now().toString(),
            oderId: userId,
            currentStreak: 0,
            bestScore: null,
            totalGames: 0,
            wins: 0,
            losses: 0
        };
        db.get('stats').push(stats).write();
    }

    const updates = {
        totalGames: stats.totalGames + 1
    };

    if (won) {
        updates.wins = stats.wins + 1;
        updates.currentStreak = stats.currentStreak + 1;
        if (stats.bestScore === null || attempts < stats.bestScore) {
            updates.bestScore = attempts;
        }
    } else {
        updates.losses = stats.losses + 1;
        updates.currentStreak = 0;
    }

    db.get('stats').find({ oderId: userId }).assign(updates).write();
}

module.exports = router;
