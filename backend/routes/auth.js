const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const router = express.Router();

// JSON file-based storage (no MongoDB needed)
const DB_PATH = path.join(__dirname, '..', 'data', 'users.json');

function loadUsers() {
    if (!fs.existsSync(DB_PATH)) {
        fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
        fs.writeFileSync(DB_PATH, '[]');
    }
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function saveUsers(users) {
    fs.writeFileSync(DB_PATH, JSON.stringify(users, null, 2));
}

// Register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, state } = req.body;
        if (!name || !email || !password || !state) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        const users = loadUsers();
        if (users.find(u => u.email === email)) {
            return res.status(409).json({ message: 'Email already registered' });
        }
        const hashedPassword = await bcrypt.hash(password, 12);
        const user = { id: Date.now().toString(), name, email, password: hashedPassword, state };
        users.push(user);
        saveUsers(users);
        const token = jwt.sign(
            { userId: user.id, name: user.name, state: user.state },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        res.status(201).json({
            message: 'Registration successful',
            token,
            user: { name: user.name, email: user.email, state: user.state }
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Server error during registration' });
    }
});


// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }
        const users = loadUsers();
        const user = users.find(u => u.email === email);
        if (!user) return res.status(401).json({ message: 'Invalid credentials' });
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });
        const token = jwt.sign(
            { userId: user.id, name: user.name, state: user.state },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        res.json({
            message: 'Login successful',
            token,
            user: { name: user.name, email: user.email, state: user.state }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error during login' });
    }
});


// Get current user (verify token)
router.get('/me', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ message: 'No token provided' });
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const users = loadUsers();
        const user = users.find(u => u.id === decoded.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({ user: { name: user.name, email: user.email, state: user.state } });
    } catch (error) {
        res.status(401).json({ message: 'Invalid token' });
    }
});


module.exports = router;
