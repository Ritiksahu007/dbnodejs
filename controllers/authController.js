const pool = require('../models/db')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

async function register(req, res) {
  const { username, password } = req.body;
  console.log('Trying to register:', username);

  const hashed = await bcrypt.hash(password, 10);
  console.log('Hashed password:', hashed);

  await pool.query(
    'INSERT INTO users(username, password) VALUES($1, $2)',
    [username, hashed]
  );

  console.log('User registered successfully.');
  res.json({ message: 'User registered' });
}


async function login(req, res) {
  const { username, password } = req.body
  const user = await pool.query('SELECT * FROM users WHERE username = $1', [username])
  if (user.rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' })
  const valid = await bcrypt.compare(password, user.rows[0].password)
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' })
  const token = jwt.sign({ id: user.rows[0].id }, process.env.JWT_SECRET)
  res.json({ token })
}

module.exports = { register, login }
