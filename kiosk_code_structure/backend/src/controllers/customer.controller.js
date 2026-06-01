import pkg from 'pg'
import dotenv from 'dotenv'
import { encrypt } from '../config/encryption.js'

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

// Generate account number
const generateAccountNumber = () => {
  const random = Math.floor(100000000 + Math.random() * 900000000)
  return `UB${random}`
}

// Account type rules
const ACCOUNT_RULES = {
  savings: { min_balance: 500, description: 'Savings Account' },
  current: { min_balance: 5000, description: 'Current Account' },
  salary: { min_balance: 0, description: 'Salary Account' },
  nri: { min_balance: 1000, description: 'NRI Account' },
  joint: { min_balance: 500, description: 'Joint Account' }
}

// Create account
export const createAccount = async (req, res) => {
  const {
    name,
    phone,
    email,
    aadhar_number,
    account_type,
    joint_holder_name,
    joint_holder_aadhar
  } = req.body

  try {
    // Validate account type
    if (!ACCOUNT_RULES[account_type]) {
      return res.status(400).json({
        message: 'Invalid account type. Choose from: savings, current, salary, nri, joint'
      })
    }

    // Joint account must have joint holder details
    if (account_type === 'joint' && (!joint_holder_name || !joint_holder_aadhar)) {
      return res.status(400).json({
        message: 'Joint account requires joint holder name and aadhar number'
      })
    }

    // Check if phone already exists
    const existing = await pool.query(
      'SELECT * FROM customers WHERE phone = $1',
      [phone]
    )

    if (existing.rows.length > 0) {
      return res.status(400).json({ message: 'Account with this phone already exists' })
    }

    // Generate unique account number
    const account_number = generateAccountNumber()

    // Encrypt sensitive data
    const encrypted_aadhar = encrypt(aadhar_number)
    const encrypted_joint_aadhar = joint_holder_aadhar ? encrypt(joint_holder_aadhar) : null

    // Get minimum balance for account type
    const { min_balance, description } = ACCOUNT_RULES[account_type]

    // Create account
    await pool.query(
      `INSERT INTO customers
       (account_number, name, phone, balance, account_type, joint_holder_name, joint_holder_aadhar)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        account_number,
        name,
        phone,
        min_balance,
        account_type,
        joint_holder_name || null,
        encrypted_joint_aadhar
      ]
    )

    res.status(201).json({
      message: 'Account created successfully',
      account_number,
      account_type: description,
      name,
      minimum_balance: min_balance
    })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Get customer profile
export const getProfile = async (req, res) => {
  const { account_number } = req.customer

  try {
    const customer = await pool.query(
      `SELECT id, account_number, name, phone, balance, account_type, created_at
       FROM customers WHERE account_number = $1`,
      [account_number]
    )

    if (customer.rows.length === 0) {
      return res.status(404).json({ message: 'Customer not found' })
    }

    res.json({ profile: customer.rows[0] })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Update account
export const updateAccount = async (req, res) => {
  const { account_number } = req.customer
  const { name, phone } = req.body

  try {
    await pool.query(
      `UPDATE customers SET
       name = COALESCE($1, name),
       phone = COALESCE($2, phone)
       WHERE account_number = $3`,
      [name, phone, account_number]
    )

    res.json({ message: 'Account updated successfully' })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}