const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const initDb = async () => {
    try {
        // Path to your schema.sql file
        const schemaPath = path.join(__dirname, '../../schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        await pool.query(schema);
        console.log('✅ Database Schema initialized (Tables created)');
    } catch (err) {
        console.error('❌ Database Init Error:', err);
    }
};

module.exports = {
  query: (text, params) => pool.query(text, params),
  initDb
};