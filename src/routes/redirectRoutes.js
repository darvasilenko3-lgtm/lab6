const express = require('express');
const linksRepo = require('../repositories/linksRepo');
const { AppError, validateCode } = require('../utils/validation');

const router = express.Router();

router.get('/:code', async (req, res, next) => {
    try {
        const code = validateCode(req.params.code);
        const record = await linksRepo.incrementClicksAndGetUrl(code);

        if (!record) {
            throw new AppError(404, 'NOT_FOUND', `Short link "${code}" not found`);
        }

        return res.redirect(302, record.original_url);
    } catch (err) {
        return next(err);
    }
});

module.exports = router;