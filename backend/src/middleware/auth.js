const db = require('../config/db');

const authenticateMerchant = async (req, res, next) => {
    const apiKey = req.header('X-Api-Key');
    const apiSecret = req.header('X-Api-Secret');

    if (!apiKey || !apiSecret) {
        return res.status(401).json({
            error: { code: "AUTHENTICATION_ERROR", description: "Invalid API credentials" }
        });
    }

    try {
        const result = await db.query(
            'SELECT id FROM merchants WHERE api_key = $1 AND api_secret = $2 AND is_active = true',
            [apiKey, apiSecret]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                error: { code: "AUTHENTICATION_ERROR", description: "Invalid API credentials" }
            });
        }

        // Attach merchant ID to request for use in controllers
        req.merchantId = result.rows[0].id;
        next();
    } catch (err) {
        res.status(500).json({ error: { code: "SERVER_ERROR", description: "Internal Server Error" } });
    }
};

module.exports = authenticateMerchant;