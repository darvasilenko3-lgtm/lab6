const path = require('path');
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const { db } = require('./db');
const linksRoutes = require('./routes/linksRoutes');
const redirectRoutes = require('./routes/redirectRoutes');
const { AppError } = require('./utils/validation');

const app = express();
app.use(express.json());

const specPath = path.join(__dirname, '..', 'openapi.yaml');
const swaggerDocument = YAML.load(specPath);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.get('/health', async (req, res) => {
    try {
        await db.one('SELECT 1 AS ok');
        return res.status(200).json({ status: 'ok', database: 'connected' });
    } catch {
        return res.status(503).json({
            error: {
                code: 'DATABASE_UNAVAILABLE',
                message: 'Database connection failed'
            }
        });
    }
});

app.use('/api/links', linksRoutes);
app.use('/', redirectRoutes);

app.use((req, res, next) => {
    next(new AppError(404, 'NOT_FOUND', `Route ${req.method} ${req.originalUrl} not found`));
});

app.use((err, req, res, next) => {
    if (err instanceof AppError) {
        return res.status(err.status).json({
            error: {
                code: err.code,
                message: err.message,
                ...(err.details ? { details: err.details } : {})
            }
        });
    }

    console.error('Unhandled error:', err);
    return res.status(500).json({
        error: {
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Unexpected server error'
        }
    });
});

module.exports = app;