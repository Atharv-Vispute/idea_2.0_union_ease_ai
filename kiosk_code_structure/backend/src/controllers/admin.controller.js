import pkg from 'pg'
import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'

dotenv.config()
const { Pool } = pkg

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: { rejectUnauthorized: false }
})

export const adminLogin = async (req, res) => {
  const { username, password } = req.body

  try {
    const admin = await pool.query(
      'SELECT * FROM admins WHERE username = $1',
      [username]
    )

    if (admin.rows.length === 0) {
      return res.status(404).json({ message: 'Admin not found' })
    }

    // Simple password check (in production use bcrypt)
    if (admin.rows[0].password !== password) {
      return res.status(401).json({ message: 'Invalid password' })
    }

    const token = jwt.sign(
      { username, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    )

    res.json({ message: 'Admin login successful', token })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Admin: fetch all loans
export const getAllLoans = async (req, res) => {
  try {
    const loans = await pool.query('SELECT * FROM loans ORDER BY created_at DESC')
    res.json({ loans: loans.rows })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Admin: fetch all complaints
export const getAllComplaints = async (req, res) => {
  try {
    const complaints = await pool.query('SELECT * FROM complaints ORDER BY created_at DESC')
    res.json({ complaints: complaints.rows })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}