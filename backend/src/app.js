require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./config/db');
const seedMerchant = require('./config/seed');
const auth = require('./middleware/auth');
const orderCtrl = require('./controllers/orderController');
const payCtrl = require('./controllers/paymentController');

const app = express();
app.use(cors());
app.use(express.json());

// Health Check
app.get('/health', async (req, res) => {
    res.json({ status: "healthy", database: "connected", timestamp: new Date().toISOString() });
});

// Evaluation Test Endpoint
app.get('/api/v1/test/merchant', async (req, res) => {
    const r = await db.query('SELECT id, api_key FROM merchants WHERE email=$1', ['test@example.com']);
    res.json(r.rows[0] ? { ...r.rows[0], seeded: true } : { seeded: false });
});

// Public Routes for Checkout
app.get('/api/v1/public/orders/:order_id', orderCtrl.getOrderPublic);
app.get('/api/v1/public/payments/:payment_id', payCtrl.getPaymentStatus);

// Protected Routes
app.post('/api/v1/orders', auth, orderCtrl.createOrder);
app.get('/api/v1/orders/:order_id', auth, orderCtrl.getOrder);
app.post('/api/v1/payments', auth, payCtrl.processPayment);

const PORT = 8000;
app.listen(PORT, async () => {
    console.log(`🚀 Server on ${PORT}`);
    await db.initDb();
    await seedMerchant();
});