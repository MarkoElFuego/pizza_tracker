import express from 'express';
import cors from 'cors';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DB_FILE = join(__dirname, 'checkins.json');

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Load or init DB
function loadDB() {
    if (existsSync(DB_FILE)) {
        try { return JSON.parse(readFileSync(DB_FILE, 'utf-8')); }
        catch { return []; }
    }
    return [];
}
function saveDB(data) {
    writeFileSync(DB_FILE, JSON.stringify(data.slice(-500), null, 2)); // keep last 500
}

// GET /api/checkins — latest 50
app.get('/api/checkins', (req, res) => {
    const all = loadDB();
    res.json(all.slice(-50).reverse());
});

// POST /api/checkins — add one
app.post('/api/checkins', (req, res) => {
    const { username, platform, location, message, pizzaType } = req.body;
    if (!username || !platform) return res.status(400).json({ error: 'username and platform required' });

    const entry = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        username: username.slice(0, 30),
        platform: platform === 'tiktok' ? 'tiktok' : 'instagram',
        location: (location || 'Unknown').slice(0, 40),
        message: (message || 'Just ate pizza! 🍕').slice(0, 100),
        pizzaType: (pizzaType || 'Margherita').slice(0, 30),
        timestamp: new Date().toISOString(),
    };

    const all = loadDB();
    all.push(entry);
    saveDB(all);

    res.status(201).json(entry);
});

// GET /api/stats — total check-ins, top locations
app.get('/api/stats', (req, res) => {
    const all = loadDB();
    const locations = {};
    all.forEach(c => { locations[c.location] = (locations[c.location] || 0) + 1; });
    const topLocations = Object.entries(locations).sort((a, b) => b[1] - a[1]).slice(0, 5);
    res.json({ totalCheckins: all.length, topLocations });
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`🍕 Pizza Tracker API running on http://localhost:${PORT}`);
});
