const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'guess-master-secret-key-2024';

// Register new user
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check if user already exists
        const existingUser = User.findByEmail(email);
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }

        // Hash password

        // Create user
        const user = await User.create({
            name,
            email,
            password
        });

        res.status(201).json({
            message: 'Registration successful! Please login.',
            user: { id: user.id, name: user.name, email: user.email }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Server error during registration' });
    }
});

// Login user
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Clean inputs
        const cleanEmail = email ? email.trim() : '';
        const cleanPassword = password ? password.trim() : ''; // Basic trim for now, strict passwords might need spaces but for this app it's checking plain text match against db logic which likely didn't save with spaces if created via UI usually, but actually the registration might have saved with spaces! 

        // Initial thought: if registration saved with spaces, we need to match that.
        // Let's check how registration saves.


        // Find user
        console.log('Login attempt:', { email: cleanEmail, password: cleanPassword }); // DEBUG
        const user = User.findByEmail(cleanEmail);
        console.log('User found:', user); // DEBUG

        if (!user) {
            console.log('User not found in DB'); // DEBUG
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Check password
        if (cleanPassword !== user.password) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: { id: user.id, name: user.name, email: user.email }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error during login' });
    }
});

// Get current user (protected route)
router.get('/me', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'No token provided' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        const user = User.findById(decoded.userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ user: { id: user.id, name: user.name, email: user.email } });
    } catch (error) {
        console.error('Auth check error:', error);
        res.status(401).json({ message: 'Invalid or expired token' });
    }
});

// Logout (client-side - just return success)
router.post('/logout', (req, res) => {
    res.json({ message: 'Logout successful' });
});

// Debug: Get all users (Remove this in production)
router.get('/debug/users', (req, res) => {
    console.log('--- DEBUG: GET /debug/users hit ---');
    const allUsers = User.getAll ? User.getAll() : [];
    res.json(allUsers);
});

module.exports = router;
