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

// FD interest rates based on tenure
const FD_RATES = {
  3: 4.5,
  6: 5.0,
  9: 5.5,
  12: 6.0,
  24: 6.5,
  36: 7.0,
  48: 7.2,
  60: 7.5
}

// Generate FD number
const generateFDNumber = () => {
  const random = Math.floor(100000000 + Math.random() * 900000000)
  return `FD${random}`
}

// Get closest tenure rate
const getInterestRate = (tenure) => {
  const tenures = Object.keys(FD_RATES).map(Number)
  const closest = tenures.reduce((prev, curr) =>
    Math.abs(curr - tenure) < Math.abs(prev - tenure) ? curr : prev
  )
  return FD_RATES[closest]
}

// Calculate maturity amount
const calculateMaturity = (principal, rate, tenure) => {
  const years = tenure / 12
  const maturity = principal * Math.pow(1 + rate / 100, years)
  return Math.round(maturity * 100) / 100
}

// Create FD
export const createFD = async (req, res) => {
  const { account_number } = req.customer
  const { amount, tenure_months } = req.body

  try {
    // Validate minimum amount
    if (amount < 1000) {
      return res.status(400).json({
        message: 'Minimum FD amount is ₹1000'
      })
    }

    // Validate tenure
    if (tenure_months < 3 || tenure_months > 60) {
      return res.status(400).json({
        message: 'FD tenure must be between 3 and 60 months'
      })
    }

    // Check customer balance
    const customer = await pool.query(
      'SELECT balance FROM customers WHERE account_number = $1',
      [account_number]
    )

    if (customer.rows[0].balance < amount) {
      return res.status(400).json({
        message: 'Insufficient balance to create FD'
      })
    }

    // Get interest rate
    const interest_rate = getInterestRate(tenure_months)

    // Calculate maturity
    const maturity_amount = calculateMaturity(amount, interest_rate, tenure_months)

    // Calculate maturity date
    const maturity_date = new Date()
    maturity_date.setMonth(maturity_date.getMonth() + tenure_months)

    // Generate FD number
    const fd_number = generateFDNumber()

    // Deduct from balance
    await pool.query(
      'UPDATE customers SET balance = balance - $1 WHERE account_number = $2',
      [amount, account_number]
    )

    // Create FD
    await pool.query(
      `INSERT INTO fixed_deposits
       (account_number, fd_number, amount, interest_rate, tenure_months, maturity_amount, maturity_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [account_number, fd_number, amount, interest_rate, tenure_months, maturity_amount, maturity_date]
    )

    // Record transaction
    await pool.query(
      `INSERT INTO transactions (account_number, type, amount, description)
       VALUES ($1, 'debit', $2, $3)`,
      [account_number, amount, `FD created - ${fd_number}`]
    )

    res.status(201).json({
      message: 'Fixed Deposit created successfully',
      fd_details: {
        fd_number,
        amount,
        interest_rate,
        tenure_months,
        maturity_amount,
        maturity_date,
        interest_earned: Math.round((maturity_amount - amount) * 100) / 100
      }
    })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Get all FDs
export const getFDs = async (req, res) => {
  const { account_number } = req.customer

  try {
    const fds = await pool.query(
      `SELECT * FROM fixed_deposits WHERE account_number = $1
       ORDER BY created_at DESC`,
      [account_number]
    )

    res.json({ fds: fds.rows })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Break FD
export const breakFD = async (req, res) => {
  const { account_number } = req.customer
  const { fd_number } = req.body

  try {
    const fd = await pool.query(
      `SELECT * FROM fixed_deposits WHERE fd_number = $1 
       AND account_number = $2 AND status = 'active'`,
      [fd_number, account_number]
    )

    if (fd.rows.length === 0) {
      return res.status(404).json({ message: 'Active FD not found' })
    }

    const { amount, interest_rate, tenure_months, created_at } = fd.rows[0]

    // Calculate months completed
    const monthsCompleted = Math.floor(
      (new Date() - new Date(created_at)) / (1000 * 60 * 60 * 24 * 30)
    )

    // Penalty — 1% less interest for early withdrawal
    const penalty_rate = interest_rate - 1
    const refund = calculateMaturity(amount, penalty_rate, monthsCompleted || 1)

    // Update FD status
    await pool.query(
      `UPDATE fixed_deposits SET status = 'broken' WHERE fd_number = $1`,
      [fd_number]
    )

    // Add refund to balance
    await pool.query(
      'UPDATE customers SET balance = balance + $1 WHERE account_number = $2',
      [refund, account_number]
    )

    // Record transaction
    await pool.query(
      `INSERT INTO transactions (account_number, type, amount, description)
       VALUES ($1, 'credit', $2, $3)`,
      [account_number, refund, `FD broken - ${fd_number}`]
    )

    res.json({
      message: 'FD broken successfully',
      refund_amount: refund,
      penalty_applied: '1% interest penalty for early withdrawal'
    })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Get FD rates
export const getFDRates = async (req, res) => {
  res.json({
    fd_rates: Object.entries(FD_RATES).map(([tenure, rate]) => ({
      tenure_months: parseInt(tenure),
      interest_rate: rate
    })),
    minimum_amount: 1000,
    tenure_range: '3 - 60 months'
  })
}