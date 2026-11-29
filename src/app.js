const express = require('express');
const { db } = require('./db');

const app = express();
app.use(express.json());

app.get('/health', async (req, res) => {
    try {
        await db.one('SELECT 1 AS ok');
        return res.status(200).json({ status: 'ok', database: 'connected' });
    } catch (err) {
        return res.status(503).json({
            status: 'error',
            database: 'disconnected',
            message: 'Database connection failed'
        });
    }
});

module.exports = app;