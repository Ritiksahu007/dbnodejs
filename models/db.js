const { Pool } = require('pg');
const dotenv = require('dotenv');
dotenv.config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: 5432,
});
pool.query('SELECT current_database()', (err, res) => {
  console.log('Connected to DB:', res.rows[0]);
});


module.exports = pool;
