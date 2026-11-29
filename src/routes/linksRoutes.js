const express = require('express');
const linksRepo = require('../repositories/linksRepo');
const {
    AppError,
    validateOriginalUrl,
    validateCode,
    parsePagination
} = require('../utils/validation');

const router = express.Router();

function formatLinkItem(row, req) {
    const protocol = req.get('x-forwarded-proto') || req.protocol;
    const host = req.get('host');
    const baseUrl = `${protocol}://${host}`;

    return {
        code: row.code,
        shortUrl: `${baseUrl}/${row.code}`,
        originalUrl: row.original_url,
        clicks: Number(row.clicks),
        createdAt: new Date(row.created_at).toISOString(),
        updatedAt: new Date(row.updated_at).toISOString()
    };
}

router.post('/', async (req, res, next) => {
    try {
        const body = req.body || {};
        const originalUrl = validateOriginalUrl(body.originalUrl);
        const alias = body.alias !== undefined ? validateCode(body.alias) : undefined;

        const created = await linksRepo.createLink({ originalUrl, alias });
        const item = formatLinkItem(created, req);

        return res
            .status(201)
            .location(`/api/links/${item.code}`)
            .json(item);
    } catch (err) {
        return next(err);
    }
});

router.get('/', async (req, res, next) => {
    try {
        const pagination = parsePagination(req.query);
        const { items, total } = await linksRepo.listLinks(pagination);

        return res.status(200).json({
            items: items.map((row) => formatLinkItem(row, req)),
            total
        });
    } catch (err) {
        return next(err);
    }
});

router.get('/:code', async (req, res, next) => {
    try {
        const code = validateCode(req.params.code);
        const row = await linksRepo.getLinkByCode(code);

        if (!row) {
            throw new AppError(404, 'NOT_FOUND', `Short link "${code}" not found`);
        }

        return res.status(200).json(formatLinkItem(row, req));
    } catch (err) {
        return next(err);
    }
});

router.patch('/:code', async (req, res, next) => {
    try {
        const code = validateCode(req.params.code);
        const body = req.body || {};
        const originalUrl = validateOriginalUrl(body.originalUrl);

        const updated = await linksRepo.updateLinkUrl(code, originalUrl);
        if (!updated) {
            throw new AppError(404, 'NOT_FOUND', `Short link "${code}" not found`);
        }

        return res.status(200).json(formatLinkItem(updated, req));
    } catch (err) {
        return next(err);
    }
});

router.delete('/:code', async (req, res, next) => {
    try {
        const code = validateCode(req.params.code);
        const deleted = await linksRepo.deleteLink(code);

        if (!deleted) {
            throw new AppError(404, 'NOT_FOUND', `Short link "${code}" not found`);
        }

        return res.status(204).send();
    } catch (err) {
        return next(err);
    }
});

module.exports = router;