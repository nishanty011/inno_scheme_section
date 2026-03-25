const express = require('express');
const jwt = require('jsonwebtoken');
const { getSchemesBySector, getAllSectorSchemes, getAllSchemes } = require('../services/pibService');
const router = express.Router();

// Middleware to verify JWT
function authenticateToken(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Authentication required' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch {
        res.status(401).json({ message: 'Invalid or expired token' });
    }
}

// GET /api/schemes — all schemes grouped by sector (protected)
router.get('/', authenticateToken, async (req, res) => {
    try {
        const data = await getAllSectorSchemes();
        res.json({ success: true, userState: req.user.state, data });
    } catch (error) {
        console.error('Schemes fetch error:', error.message);
        res.status(500).json({ message: 'Failed to fetch schemes from PIB' });
    }
});

// GET /api/schemes/sector/:sector — specific sector (protected)
router.get('/sector/:sector', authenticateToken, async (req, res) => {
    try {
        const { sector } = req.params;
        const schemes = await getSchemesBySector(sector);
        res.json({ success: true, sector, userState: req.user.state, schemes });
    } catch (error) {
        console.error('Sector fetch error:', error.message);
        res.status(500).json({ message: 'Failed to fetch sector schemes' });
    }
});

// GET /api/schemes/all — all latest PIB releases (protected, no filter)
router.get('/all', authenticateToken, async (req, res) => {
    try {
        const schemes = await getAllSchemes();
        res.json({ success: true, count: schemes.length, schemes });
    } catch (error) {
        console.error('All schemes error:', error.message);
        res.status(500).json({ message: 'Failed to fetch all schemes' });
    }
});

module.exports = router;
