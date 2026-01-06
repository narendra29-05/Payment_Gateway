const db = require('../config/db');
const { generateId, validateVPA, validateLuhn } = require('../utils/helpers');

const processPayment = async (req, res) => {
    const { order_id, method, vpa, card } = req.body;

    try {
        // 1. Validate Order exists
        const orderRes = await db.query('SELECT * FROM orders WHERE id = $1 AND merchant_id = $2', [order_id, req.merchantId]);
        if (orderRes.rows.length === 0) {
            return res.status(404).json({ error: { code: "NOT_FOUND_ERROR", description: "Order not found" } });
        }
        const order = orderRes.rows[0];

        // 2. Validate Method Specifics
        let card_network = null;
        let card_last4 = null;

        if (method === 'upi') {
            if (!vpa || !validateVPA(vpa)) {
                return res.status(400).json({ error: { code: "BAD_REQUEST_ERROR", description: "Invalid VPA format" } });
            }
        } else if (method === 'card') {
            if (!card || !validateLuhn(card.number)) {
                return res.status(400).json({ error: { code: "INVALID_CARD", description: "Card validation failed" } });
            }
            // Simple network detection
            if (card.number.startsWith('4')) card_network = 'visa';
            else if (card.number.startsWith('5')) card_network = 'mastercard';
            else card_network = 'unknown';
            
            card_last4 = card.number.slice(-4);
        }

        // 3. Create Payment record with 'processing' status
        const paymentId = generateId('pay_');
        const paymentRes = await db.query(
            `INSERT INTO payments (id, order_id, merchant_id, amount, currency, method, status, vpa, card_network, card_last4) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
            [paymentId, order_id, req.merchantId, order.amount, order.currency, method, 'processing', vpa, card_network, card_last4]
        );

        // 4. Simulate Bank Delay & Outcome
        const testMode = process.env.TEST_MODE === 'true';
        const delay = testMode ? parseInt(process.env.TEST_PROCESSING_DELAY) : Math.floor(Math.random() * 5000) + 5000;
        const isSuccess = testMode ? (process.env.TEST_PAYMENT_SUCCESS === 'true') : (Math.random() > 0.1);

        setTimeout(async () => {
            const finalStatus = isSuccess ? 'success' : 'failed';
            await db.query('UPDATE payments SET status = $1, updated_at = NOW() WHERE id = $2', [finalStatus, paymentId]);
            console.log(`Payment ${paymentId} completed with status: ${finalStatus}`);
        }, delay);

        // 5. Return the initial processing response
        res.status(201).json(paymentRes.rows[0]);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: { code: "SERVER_ERROR", description: "Internal error" } });
    }
};
const getPaymentStatus = async (req, res) => {
    const { payment_id } = req.params;

    try {
        const result = await db.query(
            'SELECT id, order_id, status, error_code, error_description FROM payments WHERE id = $1',
            [payment_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: { code: "NOT_FOUND_ERROR", description: "Payment not found" }
            });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: { code: "SERVER_ERROR", description: "Internal error" } });
    }
};
module.exports = { processPayment ,getPaymentStatus};