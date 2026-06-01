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

// Generate ticket number
const generateTicketNumber = () => {
  const random = Math.floor(100000 + Math.random() * 900000)
  return `TKT${random}`
}

// Auto categorize complaint
const categorizeComplaint = (description) => {
  const desc = description.toLowerCase()

  if (desc.includes('card') || desc.includes('atm') || desc.includes('debit') || desc.includes('credit')) {
    return 'card_issue'
  } else if (desc.includes('loan') || desc.includes('emi') || desc.includes('interest')) {
    return 'loan_issue'
  } else if (desc.includes('transfer') || desc.includes('payment') || desc.includes('transaction')) {
    return 'transaction_issue'
  } else if (desc.includes('account') || desc.includes('balance') || desc.includes('kyc')) {
    return 'account_issue'
  } else if (desc.includes('fraud') || desc.includes('unauthorized') || desc.includes('stolen')) {
    return 'fraud_issue'
  } else if (desc.includes('fd') || desc.includes('fixed deposit')) {
    return 'fd_issue'
  } else {
    return 'general_issue'
  }
}

// Register complaint
export const registerComplaint = async (req, res) => {
  const { account_number } = req.customer
  const { description } = req.body

  try {
    if (!description || description.trim() === '') {
      return res.status(400).json({ message: 'Complaint description is required' })
    }

    // Auto categorize
    const category = categorizeComplaint(description)

    // Generate ticket number
    const ticket_number = generateTicketNumber()

    // Save complaint
    await pool.query(
      `INSERT INTO complaints (account_number, category, description, status, ticket_number)
       VALUES ($1, $2, $3, 'open', $4)`,
      [account_number, category, description, ticket_number]
    )

    res.status(201).json({
      message: 'Complaint registered successfully',
      ticket_number,
      category,
      status: 'open',
      note: 'Our team will resolve your complaint within 24-48 hours'
    })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Get all complaints
export const getComplaints = async (req, res) => {
  const { account_number } = req.customer

  try {
    const complaints = await pool.query(
      `SELECT * FROM complaints WHERE account_number = $1
       ORDER BY created_at DESC`,
      [account_number]
    )

    res.json({ complaints: complaints.rows })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Track complaint by ticket number
export const trackComplaint = async (req, res) => {
  const { ticket_number } = req.params
  const { account_number } = req.customer

  try {
    const complaint = await pool.query(
      `SELECT * FROM complaints WHERE ticket_number = $1 
       AND account_number = $2`,
      [ticket_number, account_number]
    )

    if (complaint.rows.length === 0) {
      return res.status(404).json({ message: 'Complaint not found' })
    }

    res.json({ complaint: complaint.rows[0] })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}