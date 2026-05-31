import pkg from 'pg'
import dotenv from 'dotenv'
import axios from 'axios'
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

// Generate 6 digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString()

// Send OTP via Fast2SMS
// Mock OTP — logs to console instead of sending SMS
const sendSMS = async (phone, otp) => {
  console.log(`OTP for ${phone}: ${otp}`)
  return { success: true }
}

// Send OTP
export const sendOTP = async (req, res) => {
  const { account_number } = req.body

  try {
    console.log(`[AUTH] sendOTP called for account: ${account_number}`)
    // Check if customer exists
    const customer = await pool.query(
      'SELECT * FROM customers WHERE account_number = $1',
      [account_number]
    )

    if (customer.rows.length === 0) {
      return res.status(404).json({ message: 'Account not found' })
    }

    // Check if account is locked
    const session = await pool.query(
      `SELECT * FROM sessions WHERE account_number = $1 
       ORDER BY created_at DESC LIMIT 1`,
      [account_number]
    )

    if (session.rows.length > 0) {
      const { locked_until } = session.rows[0]
      if (locked_until && new Date() < new Date(locked_until)) {
        return res.status(403).json({ 
          message: 'Account locked due to too many attempts. Try after 15 minutes.' 
        })
      }
    }

    const otp = generateOTP()
    const otp_expires = new Date(Date.now() + 5 * 60 * 1000) // 5 mins

    console.log(`[AUTH] Generated OTP for ${account_number}: ${otp} (expires ${otp_expires.toISOString()})`)

    // Save OTP to sessions table
    await pool.query(
      `INSERT INTO sessions (account_number, otp, otp_expires, failed_attempts)
       VALUES ($1, $2, $3, 0)`,
      [account_number, otp, otp_expires]
    )

    // Send OTP via Fast2SMS
    await sendSMS(customer.rows[0].phone, otp)

    // respond with otp in development (useful for local testing)

    res.json({ 
      message: `OTP sent to registered mobile number`,
      otp: otp
    })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Verify OTP
export const verifyOTP = async (req, res) => {
  const { account_number, otp } = req.body

  try {
    const session = await pool.query(
      `SELECT * FROM sessions WHERE account_number = $1 
       ORDER BY created_at DESC LIMIT 1`,
      [account_number]
    )

    if (session.rows.length === 0) {
      return res.status(404).json({ message: 'No OTP found. Please request a new one.' })
    }

    const { otp: stored_otp, otp_expires, failed_attempts } = session.rows[0]

    // Check if locked
    if (failed_attempts >= 3) {
      const locked_until = new Date(Date.now() + 15 * 60 * 1000)
      await pool.query(
        'UPDATE sessions SET locked_until = $1 WHERE account_number = $2',
        [locked_until, account_number]
      )
      return res.status(403).json({ 
        message: 'Too many failed attempts. Account locked for 15 minutes.' 
      })
    }

    // Check expiry
    if (new Date() > new Date(otp_expires)) {
      return res.status(400).json({ message: 'OTP expired. Please request a new one.' })
    }

    // Check OTP
    if (otp !== stored_otp) {
      await pool.query(
        `UPDATE sessions SET failed_attempts = failed_attempts + 1 
         WHERE account_number = $1`,
        [account_number]
      )
      return res.status(400).json({ message: 'Invalid OTP' })
    }

    // OTP correct — generate JWT
    const token = jwt.sign(
  { account_number, role: 'customer' },
  process.env.JWT_SECRET,
  { expiresIn: '30m' }
)

    // Clear OTP from session
    await pool.query(
      `UPDATE sessions SET otp = NULL, failed_attempts = 0 
       WHERE account_number = $1`,
      [account_number]
    )

    res.json({ 
  message: 'OTP verified successfully', 
  token
})

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}