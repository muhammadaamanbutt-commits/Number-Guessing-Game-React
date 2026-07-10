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

        const cleanEmail = email ? email.trim().toLowerCase() : '';
        const cleanPassword = password ? password.trim() : '';

        // Check if user already exists
        const existingUser = await User.findOne({ email: cleanEmail });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(cleanPassword, salt);

        // Create user
        const user = await User.create({
            name,
            email: cleanEmail,
            password: hashedPassword
        });

        res.status(201).json({
            message: 'Registration successful! Please login.',
            user: { id: user._id, name: user.name, email: user.email }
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
        const cleanEmail = email ? email.trim().toLowerCase() : '';
        const cleanPassword = password ? password.trim() : '';

        // Find user
        const user = await User.findOne({ email: cleanEmail });

        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Check password
        const isMatch = await bcrypt.compare(cleanPassword, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user._id, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: { id: user._id, name: user.name, email: user.email }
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

        const user = await User.findById(decoded.userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ user: { id: user._id, name: user.name, email: user.email } });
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
router.get('/debug/users', async (req, res) => {
    try {
        const allUsers = await User.find({});
        res.json(allUsers);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching users' });
    }
});

module.exports = router;
