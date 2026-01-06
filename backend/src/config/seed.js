const db = require('./db');

const seedMerchant = async () => {
  const queryText = `
    INSERT INTO merchants (id, name, email, api_key, api_secret)
    VALUES ('550e8400-e29b-41d4-a716-446655440000', 'Test Merchant', 'test@example.com', 'key_test_abc123', 'secret_test_xyz789')
    ON CONFLICT (email) DO NOTHING;
  `;
  try {
    await db.query(queryText);
    console.log("✅ Test merchant seeded successfully.");
  } catch (err) {
    console.error("❌ Seeding error:", err);
  }
};

module.exports = seedMerchant;