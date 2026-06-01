import pkg from 'pg'
import dotenv from 'dotenv'
import { encrypt, decrypt } from '../config/encryption.js'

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
// Get account summary
export const getAccountSummary = async (req, res) => {
  const { account_number } = req.customer

  try {
    const customer = await pool.query(
      'SELECT id, account_number, name, phone, balance FROM customers WHERE account_number = $1',
      [account_number]
    )

    if (customer.rows.length === 0) {
      return res.status(404).json({ message: 'Account not found' })
    }

    res.json({ account: customer.rows[0] })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Get transactions
export const getTransactions = async (req, res) => {
  const { account_number } = req.customer

  try {
    const transactions = await pool.query(
      `SELECT * FROM transactions WHERE account_number = $1 
       ORDER BY created_at DESC LIMIT 10`,
      [account_number]
    )

    res.json({ transactions: transactions.rows })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Transfer amount
export const transferAmount = async (req, res) => {
  const { account_number } = req.customer
  const { to_account, amount, description } = req.body

  try {
    // Check sender balance
    const sender = await pool.query(
      'SELECT * FROM customers WHERE account_number = $1',
      [account_number]
    )

    if (sender.rows[0].balance < amount) {
      return res.status(400).json({ message: 'Insufficient balance' })
    }

    // Check receiver exists
    const receiver = await pool.query(
      'SELECT * FROM customers WHERE account_number = $1',
      [to_account]
    )

    if (receiver.rows.length === 0) {
      return res.status(404).json({ message: 'Receiver account not found' })
    }

    // Deduct from sender
    await pool.query(
      'UPDATE customers SET balance = balance - $1 WHERE account_number = $2',
      [amount, account_number]
    )

    // Add to receiver
    await pool.query(
      'UPDATE customers SET balance = balance + $1 WHERE account_number = $2',
      [amount, to_account]
    )

    // Record sender transaction
    await pool.query(
      `INSERT INTO transactions (account_number, type, amount, description)
       VALUES ($1, 'debit', $2, $3)`,
      [account_number, amount, description || `Transfer to ${to_account}`]
    )

    // Record receiver transaction
    await pool.query(
      `INSERT INTO transactions (account_number, type, amount, description)
       VALUES ($1, 'credit', $2, $3)`,
      [to_account, amount, `Transfer from ${account_number}`]
    )

    res.json({ message: 'Transfer successful' })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Get balance
export const getBalance = async (req, res) => {
  const { account_number } = req.customer

  try {
    const customer = await pool.query(
      'SELECT balance FROM customers WHERE account_number = $1',
      [account_number]
    )

    res.json({ 
  balance: customer.rows[0].balance,
  encrypted_balance: encrypt(customer.rows[0].balance.toString())
})

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}