const { db } = require('../db');
const { AppError, generateShortCode } = require('../utils/validation');

async function createLink({ originalUrl, alias }) {
    if (alias) {
        try {
            return await db.one(
                `INSERT INTO links (code, original_url)
         VALUES ($1, $2)
         RETURNING id, code, original_url, clicks, created_at, updated_at`,
                [alias, originalUrl]
            );
        } catch (err) {
            if (err && err.code === '23505') {
                throw new AppError(409, 'ALIAS_CONFLICT', `Alias "${alias}" is already in use`);
            }
            throw err;
        }
    }

    const maxAttempts = 5;
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        const code = generateShortCode(7);
        try {
            return await db.one(
                `INSERT INTO links (code, original_url)
         VALUES ($1, $2)
         RETURNING id, code, original_url, clicks, created_at, updated_at`,
                [code, originalUrl]
            );
        } catch (err) {
            if (err && err.code === '23505' && attempt < maxAttempts - 1) {
                continue;
            }
            throw err;
        }
    }

    throw new AppError(500, 'CODE_GENERATION_FAILED', 'Unable to generate a unique short code');
}

async function listLinks({ limit, offset }) {
    const [items, totalRow] = await db.tx(async (t) => {
        const rows = await t.any(
            `SELECT id, code, original_url, clicks, created_at, updated_at
       FROM links
       ORDER BY created_at DESC, id DESC
       LIMIT $1 OFFSET $2`,
            [limit, offset]
        );
        const count = await t.one('SELECT COUNT(*)::int AS total FROM links');
        return [rows, count];
    });

    return { items, total: totalRow.total };
}

async function getLinkByCode(code) {
    return db.oneOrNone(
        `SELECT id, code, original_url, clicks, created_at, updated_at
     FROM links
     WHERE code = $1`,
        [code]
    );
}

async function updateLinkUrl(code, originalUrl) {
    return db.oneOrNone(
        `UPDATE links
     SET original_url = $2, updated_at = NOW()
     WHERE code = $1
     RETURNING id, code, original_url, clicks, created_at, updated_at`,
        [code, originalUrl]
    );
}

async function deleteLink(code) {
    const deleted = await db.oneOrNone(
        `DELETE FROM links
     WHERE code = $1
     RETURNING code`,
        [code]
    );
    return Boolean(deleted);
}

async function incrementClicksAndGetUrl(code) {
    return db.oneOrNone(
        `UPDATE links
     SET clicks = clicks + 1, updated_at = NOW()
     WHERE code = $1
     RETURNING original_url`,
        [code]
    );
}

module.exports = {
    createLink,
    listLinks,
    getLinkByCode,
    updateLinkUrl,
    deleteLink,
    incrementClicksAndGetUrl
};