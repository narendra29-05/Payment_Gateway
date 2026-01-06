import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1';

const Checkout = () => {
    const [order, setOrder] = useState(null);
    const [status, setStatus] = useState('idle'); // idle, processing, success, error
    const [method, setMethod] = useState(null); // upi, card
    const [paymentId, setPaymentId] = useState(null);
    const [errorMessage, setErrorMessage] = useState('');

    // Form states
    const [vpa, setVpa] = useState('');
    const [cardData, setCardData] = useState({ number: '', expiry: '', cvv: '', name: '' });

    // 1. Fetch Order on Load
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const orderId = params.get('order_id');
        
        if (orderId) {
            axios.get(`${API_BASE_URL}/public/orders/${orderId}`)
                .then(res => setOrder(res.data))
                .catch(() => setErrorMessage('Order not found'));
        }
    }, []);

    // 2. Poll for Status
    useEffect(() => {
        let interval;
        if (status === 'processing' && paymentId) {
            interval = setInterval(() => {
                axios.get(`${API_BASE_URL}/public/payments/${paymentId}`)
                    .then(res => {
                        if (res.data.status === 'success') {
                            setStatus('success');
                            clearInterval(interval);
                        } else if (res.data.status === 'failed') {
                            setStatus('error');
                            setErrorMessage(res.data.error_description || 'Payment Failed');
                            clearInterval(interval);
                        }
                    });
            }, 2000);
        }
        return () => clearInterval(interval);
    }, [status, paymentId]);

    const handlePayment = async (e) => {
        e.preventDefault();
        setStatus('processing');
        
        try {
            const payload = {
                order_id: order.id,
                method: method,
                ...(method === 'upi' ? { vpa } : { card: {
                    number: cardData.number,
                    expiry_month: cardData.expiry.split('/')[0],
                    expiry_year: cardData.expiry.split('/')[1],
                    cvv: cardData.cvv,
                    holder_name: cardData.name
                }})
            };

            // Note: In a real app, this would use the public payment endpoint
            // For now, using a test key/secret for simulation (In production, use public keys)
            const res = await axios.post(`${API_BASE_URL}/payments`, payload, {
                headers: { 'X-Api-Key': 'key_test_abc123', 'X-Api-Secret': 'secret_test_xyz789' }
            });

            setPaymentId(res.data.id);
        } catch (err) {
            setStatus('error');
            setErrorMessage(err.response?.data?.error?.description || 'Request Failed');
        }
    };

    if (!order) return <div>Loading order...</div>;

    return (
        <div data-test-id="checkout-container" className="checkout-box">
            <div data-test-id="order-summary">
                <h2>Complete Payment</h2>
                <span data-test-id="order-amount">₹{(order.amount / 100).toFixed(2)}</span>
                <span data-test-id="order-id">{order.id}</span>
            </div>

            {status === 'idle' && (
                <>
                    <div data-test-id="payment-methods">
                        <button data-test-id="method-upi" onClick={() => setMethod('upi')}>UPI</button>
                        <button data-test-id="method-card" onClick={() => setMethod('card')}>Card</button>
                    </div>

                    {method === 'upi' && (
                        <form data-test-id="upi-form" onSubmit={handlePayment}>
                            <input data-test-id="vpa-input" placeholder="user@bank" onChange={e => setVpa(e.target.value)} required />
                            <button data-test-id="pay-button" type="submit">Pay Now</button>
                        </form>
                    )}

                    {method === 'card' && (
                        <form data-test-id="card-form" onSubmit={handlePayment}>
                            <input data-test-id="card-number-input" placeholder="Card Number" onChange={e => setCardData({...cardData, number: e.target.value})} required />
                            <input data-test-id="expiry-input" placeholder="MM/YY" onChange={e => setCardData({...cardData, expiry: e.target.value})} required />
                            <input data-test-id="cvv-input" placeholder="CVV" onChange={e => setCardData({...cardData, cvv: e.target.value})} required />
                            <input data-test-id="cardholder-name-input" placeholder="Name" onChange={e => setCardData({...cardData, name: e.target.value})} required />
                            <button data-test-id="pay-button" type="submit">Pay Now</button>
                        </form>
                    )}
                </>
            )}

            {status === 'processing' && (
                <div data-test-id="processing-state">
                    <span data-test-id="processing-message">Processing payment...</span>
                </div>
            )}

            {status === 'success' && (
                <div data-test-id="success-state">
                    <h2>Payment Successful!</h2>
                    <span data-test-id="payment-id">{paymentId}</span>
                    <span data-test-id="success-message">Your payment has been processed successfully</span>
                </div>
            )}

            {status === 'error' && (
                <div data-test-id="error-state">
                    <span data-test-id="error-message">{errorMessage}</span>
                    <button data-test-id="retry-button" onClick={() => setStatus('idle')}>Try Again</button>
                </div>
            )}
        </div>
    );
};

export default Checkout;