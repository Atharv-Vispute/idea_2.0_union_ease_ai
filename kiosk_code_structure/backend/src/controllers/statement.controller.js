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

// Get full statement
export const getStatement = async (req, res) => {
  const { account_number } = req.customer
  const { from_date, to_date } = req.query

  try {
    let query = `SELECT * FROM transactions WHERE account_number = $1`
    let params = [account_number]

    // Filter by date if provided
    if (from_date && to_date) {
      query += ` AND created_at BETWEEN $2 AND $3`
      params.push(from_date, to_date)
    }

    query += ` ORDER BY created_at DESC`

    const transactions = await pool.query(query, params)

    // Calculate summary
    const credits = transactions.rows
      .filter(t => t.type === 'credit')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0)

    const debits = transactions.rows
      .filter(t => t.type === 'debit')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0)

    // Get current balance
    const customer = await pool.query(
      'SELECT balance, name, account_number FROM customers WHERE account_number = $1',
      [account_number]
    )

    res.json({
      statement: {
        account_info: customer.rows[0],
        period: {
          from: from_date || 'All time',
          to: to_date || 'Present'
        },
        summary: {
          total_credits: Math.round(credits * 100) / 100,
          total_debits: Math.round(debits * 100) / 100,
          net: Math.round((credits - debits) * 100) / 100,
          current_balance: customer.rows[0].balance
        },
        transactions: transactions.rows
      }
    })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Get mini statement (last 5 transactions)
export const getMiniStatement = async (req, res) => {
  const { account_number } = req.customer

  try {
    const transactions = await pool.query(
      `SELECT * FROM transactions WHERE account_number = $1
       ORDER BY created_at DESC LIMIT 5`,
      [account_number]
    )

    const customer = await pool.query(
      'SELECT balance, name FROM customers WHERE account_number = $1',
      [account_number]
    )

    res.json({
      mini_statement: {
        name: customer.rows[0].name,
        current_balance: customer.rows[0].balance,
        last_5_transactions: transactions.rows
      }
    })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}