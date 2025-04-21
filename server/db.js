const { Pool } = require('pg');
const { drizzle } = require('drizzle-orm/node-postgres');
const schema = require('../shared/schema');

// Create a pool from the database URL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Create a drizzle instance
const db = drizzle(pool, { schema });

module.exports = {
  pool,
  db
};