const db = require('../config/db');
const { generateId } = require('../utils/helpers');

const createOrder = async (req, res) => {
    const { amount, currency = 'INR', receipt, notes } = req.body;

    // Validation
    if (!amount || amount < 100) {
        return res.status(400).json({
            error: { code: "BAD_REQUEST_ERROR", description: "amount must be at least 100" }
        });
    }

    const orderId = generateId('order_');

    try {
        const result = await db.query(
            `INSERT INTO orders (id, merchant_id, amount, currency, receipt, notes, status) 
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [orderId, req.merchantId, amount, currency, receipt, JSON.stringify(notes), 'created']
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: { code: "SERVER_ERROR", description: "Could not create order" } });
    }
};

const getOrder = async (req, res) => {
    const { order_id } = req.params;

    try {
        const result = await db.query(
            'SELECT * FROM orders WHERE id = $1 AND merchant_id = $2',
            [order_id, req.merchantId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: { code: "NOT_FOUND_ERROR", description: "Order not found" }
            });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: { code: "SERVER_ERROR", description: "Internal error" } });
    }
};

const getOrderPublic = async (req, res) => {
    const { order_id } = req.params;

    try {
        const result = await db.query(
            'SELECT id, amount, currency, status FROM orders WHERE id = $1',
            [order_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: { code: "NOT_FOUND_ERROR", description: "Order not found" }
            });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: { code: "SERVER_ERROR", description: "Internal error" } });
    }
};

module.exports = { createOrder, getOrder,getOrderPublic  };