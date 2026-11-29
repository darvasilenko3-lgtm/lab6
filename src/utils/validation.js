const crypto = require('crypto');

const CODE_REGEX = /^[A-Za-z0-9_-]{3,20}$/;
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';

class AppError extends Error {
    constructor(status, code, message, details = undefined) {
        super(message);
        this.status = status;
        this.code = code;
        this.details = details;
    }
}

function validateOriginalUrl(rawUrl) {
    if (typeof rawUrl !== 'string' || rawUrl.trim().length === 0) {
        throw new AppError(400, 'VALIDATION_ERROR', 'originalUrl is required and must be a non-empty string');
    }

    const trimmed = rawUrl.trim();
    if (trimmed.length > 2048) {
        throw new AppError(400, 'VALIDATION_ERROR', 'originalUrl must not exceed 2048 characters');
    }

    let parsed;
    try {
        parsed = new URL(trimmed);
    } catch {
        throw new AppError(400, 'VALIDATION_ERROR', 'originalUrl must be a valid URL');
    }

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new AppError(400, 'VALIDATION_ERROR', 'Only http and https protocols are allowed');
    }

    return parsed.toString();
}

function validateCode(code) {
    if (typeof code !== 'string' || !CODE_REGEX.test(code)) {
        throw new AppError(
            400,
            'VALIDATION_ERROR',
            'Short code must be 3-20 characters long and contain only letters, digits, hyphens, or underscores'
        );
    }
    return code;
}

function generateShortCode(length = 7) {
    const bytes = crypto.randomBytes(length);
    let result = '';
    for (let i = 0; i < length; i += 1) {
        result += ALPHABET[bytes[i] % ALPHABET.length];
    }
    return result;
}

function parsePagination(query) {
    const rawLimit = query.limit === undefined ? 50 : Number(query.limit);
    const rawOffset = query.offset === undefined ? 0 : Number(query.offset);

    if (!Number.isInteger(rawLimit) || rawLimit < 1 || rawLimit > 100) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Query parameter "limit" must be an integer between 1 and 100');
    }

    if (!Number.isInteger(rawOffset) || rawOffset < 0) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Query parameter "offset" must be an integer >= 0');
    }

    return { limit: rawLimit, offset: rawOffset };
}

module.exports = {
    AppError,
    validateOriginalUrl,
    validateCode,
    generateShortCode,
    parsePagination
};