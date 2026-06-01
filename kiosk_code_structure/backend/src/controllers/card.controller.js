import pkg from 'pg'
import dotenv from 'dotenv'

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

// Get card status
export const getCardStatus = async (req, res) => {
  const { account_number } = req.customer

  try {
    const customer = await pool.query(
      'SELECT card_status FROM customers WHERE account_number = $1',
      [account_number]
    )

    res.json({ card_status: customer.rows[0].card_status })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Block card
export const blockCard = async (req, res) => {
  const { account_number } = req.customer

  try {
    const customer = await pool.query(
      'SELECT card_status FROM customers WHERE account_number = $1',
      [account_number]
    )

    if (customer.rows[0].card_status === 'blocked') {
      return res.status(400).json({ message: 'Card is already blocked' })
    }

    await pool.query(
      'UPDATE customers SET card_status = $1 WHERE account_number = $2',
      ['blocked', account_number]
    )

    // Log security event
    await pool.query(
      `INSERT INTO security_logs (account_number, event_type, risk_score, details)
       VALUES ($1, 'card_blocked', 0, 'Card blocked by customer request')`,
      [account_number]
    )

    res.json({ message: 'Card blocked successfully' })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Unblock card
export const unblockCard = async (req, res) => {
  const { account_number } = req.customer

  try {
    const customer = await pool.query(
      'SELECT card_status FROM customers WHERE account_number = $1',
      [account_number]
    )

    if (customer.rows[0].card_status === 'active') {
      return res.status(400).json({ message: 'Card is already active' })
    }

    await pool.query(
      'UPDATE customers SET card_status = $1 WHERE account_number = $2',
      ['active', account_number]
    )

    // Log security event
    await pool.query(
      `INSERT INTO security_logs (account_number, event_type, risk_score, details)
       VALUES ($1, 'card_unblocked', 0, 'Card unblocked by customer request')`,
      [account_number]
    )

    res.json({ message: 'Card unblocked successfully' })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}