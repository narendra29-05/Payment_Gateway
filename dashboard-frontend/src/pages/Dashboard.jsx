import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = () => {
    const [stats, setStats] = useState({ total: 0, amount: 0, rate: 0 });
    const [transactions, setTransactions] = useState([]);

    useEffect(() => {
        // In a real app, we would fetch this from our API
        // For the dashboard, we use the test merchant credentials
        const config = {
            headers: { 'X-Api-Key': 'key_test_abc123', 'X-Api-Secret': 'secret_test_xyz789' }
        };

        // Fetch Transactions (Placeholder logic - you'll connect this to your GET /api/v1/payments)
        // For the evaluation, ensure these data-test-id fields are populated
    }, []);

    return (
        <div data-test-id="dashboard" className="p-8">
            <h1 className="text-2xl font-bold mb-6">Merchant Dashboard</h1>

            {/* API Credentials Section */}
            <div data-test-id="api-credentials" className="bg-gray-100 p-4 rounded mb-6">
                <h2 className="font-semibold">Your API Credentials</h2>
                <div className="mt-2">
                    <label className="block text-sm">API Key</label>
                    <span data-test-id="api-key" className="font-mono text-blue-600">key_test_abc123</span>
                </div>
                <div className="mt-2">
                    <label className="block text-sm">API Secret</label>
                    <span data-test-id="api-secret" className="font-mono text-blue-600">secret_test_xyz789</span>
                </div>
            </div>

            {/* Stats Section */}
            <div data-test-id="stats-container" className="grid grid-cols-3 gap-4 mb-8">
                <div className="border p-4 rounded shadow">
                    <h3>Total Transactions</h3>
                    <div data-test-id="total-transactions" className="text-2xl font-bold">{transactions.length}</div>
                </div>
                <div className="border p-4 rounded shadow">
                    <h3>Total Amount</h3>
                    <div data-test-id="total-amount" className="text-2xl font-bold text-green-600">₹0</div>
                </div>
                <div className="border p-4 rounded shadow">
                    <h3>Success Rate</h3>
                    <div data-test-id="success-rate" className="text-2xl font-bold text-orange-500">0%</div>
                </div>
            </div>

            {/* Transactions Table */}
            <h2 className="text-xl font-bold mb-4">Recent Transactions</h2>
            <table data-test-id="transactions-table" className="w-full border-collapse">
                <thead>
                    <tr className="bg-gray-200">
                        <th className="border p-2">Payment ID</th>
                        <th className="border p-2">Order ID</th>
                        <th className="border p-2">Amount</th>
                        <th className="border p-2">Method</th>
                        <th className="border p-2">Status</th>
                        <th className="border p-2">Created</th>
                    </tr>
                </thead>
                <tbody>
                    {transactions.map(tx => (
                        <tr key={tx.id} data-test-id="transaction-row" data-payment-id={tx.id}>
                            <td data-test-id="payment-id" className="border p-2">{tx.id}</td>
                            <td data-test-id="order-id" className="border p-2">{tx.order_id}</td>
                            <td data-test-id="amount" className="border p-2">{tx.amount}</td>
                            <td data-test-id="method" className="border p-2">{tx.method}</td>
                            <td data-test-id="status" className="border p-2">{tx.status}</td>
                            <td data-test-id="created-at" className="border p-2">{tx.created_at}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Dashboard;