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

// Loan type rules
const LOAN_RULES = {
  home: { interest_rate: 8.5, max_amount: 10000000, min_tenure: 12, max_tenure: 360 },
  personal: { interest_rate: 12.5, max_amount: 500000, min_tenure: 6, max_tenure: 60 },
  education: { interest_rate: 9.5, max_amount: 2000000, min_tenure: 12, max_tenure: 120 },
  vehicle: { interest_rate: 10.5, max_amount: 1000000, min_tenure: 12, max_tenure: 84 },
  business: { interest_rate: 11.5, max_amount: 5000000, min_tenure: 12, max_tenure: 120 }
}

// Calculate EMI
const calculateEMI = (principal, rate, tenure) => {
  const monthlyRate = rate / (12 * 100)
  const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, tenure)) /
    (Math.pow(1 + monthlyRate, tenure) - 1)
  return Math.round(emi * 100) / 100
}

// Apply for loan
export const applyLoan = async (req, res) => {
  const { account_number } = req.customer
  const { loan_type, amount, tenure_months } = req.body

  try {
    // Validate loan type
    if (!LOAN_RULES[loan_type]) {
      return res.status(400).json({
        message: 'Invalid loan type. Choose from: home, personal, education, vehicle, business'
      })
    }

    const rule = LOAN_RULES[loan_type]

    // Validate amount
    if (amount > rule.max_amount) {
      return res.status(400).json({
        message: `Maximum loan amount for ${loan_type} loan is ₹${rule.max_amount}`
      })
    }

    // Validate tenure
    if (tenure_months < rule.min_tenure || tenure_months > rule.max_tenure) {
      return res.status(400).json({
        message: `Tenure for ${loan_type} loan must be between ${rule.min_tenure} and ${rule.max_tenure} months`
      })
    }

    // Prevent duplicate applications: disallow if there's any pending or active loan of same type
    const existing = await pool.query(
      `SELECT * FROM loans WHERE account_number = $1 
       AND loan_type = $2 AND status IN ('pending','active')`,
      [account_number, loan_type]
    )

    if (existing.rows.length > 0) {
      return res.status(400).json({
        message: `You already have an existing ${loan_type} loan application or an active loan of this type`
      })
    }

    // Calculate EMI
    const emi = calculateEMI(amount, rule.interest_rate, tenure_months)

    // Create loan application
    await pool.query(
      `INSERT INTO loans 
       (account_number, loan_type, amount, interest_rate, tenure_months, emi, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending')`,
      [account_number, loan_type, amount, rule.interest_rate, tenure_months, emi]
    )

    res.status(201).json({
      message: 'Loan application submitted successfully',
      loan_details: {
        loan_type,
        amount,
        interest_rate: rule.interest_rate,
        tenure_months,
        emi,
        total_payable: Math.round(emi * tenure_months * 100) / 100,
        status: 'pending'
      }
    })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Get all loans
export const getLoans = async (req, res) => {
  const { account_number } = req.customer

  try {
    const loans = await pool.query(
      `SELECT * FROM loans WHERE account_number = $1 
       ORDER BY created_at DESC`,
      [account_number]
    )

    res.json({ loans: loans.rows })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Get loan eligibility
export const getLoanEligibility = async (req, res) => {
  const { account_number } = req.customer

  try {
    const customer = await pool.query(
      'SELECT balance FROM customers WHERE account_number = $1',
      [account_number]
    )

    const balance = customer.rows[0].balance

    // Simple eligibility — 10x of balance
    const max_eligible = balance * 10

    res.json({
      eligible_amount: max_eligible,
      based_on_balance: balance,
      available_loans: Object.entries(LOAN_RULES).map(([type, rule]) => ({
        type,
        interest_rate: rule.interest_rate,
        max_amount: Math.min(rule.max_amount, max_eligible),
        tenure_range: `${rule.min_tenure} - ${rule.max_tenure} months`
      }))
    })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}