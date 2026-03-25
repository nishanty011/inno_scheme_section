require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const schemesRoutes = require('./routes/schemes');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors({
    origin: /^http:\/\/localhost:\d+$/,
    credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/schemes', schemesRoutes);

// Health check
app.get('/', (req, res) => {
    res.json({ message: 'India Schemes API is running 🇮🇳', status: 'ok' });
});

// Start server (no MongoDB needed — using JSON file storage)
app.listen(PORT, () => {
    console.log(`🚀 India Schemes server running on http://localhost:${PORT}`);
    console.log(`📂 User data stored in: ./data/users.json`);
    console.log(`📰 PIB RSS feed: https://pib.gov.in`);
});
