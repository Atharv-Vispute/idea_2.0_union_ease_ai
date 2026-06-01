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

// Get fund flow tracking report
export const getFundFlow = async (req, res) => {
  try {
    // Get all transactions
    const transactions = await pool.query(
      `SELECT * FROM transactions ORDER BY created_at DESC`
    )

    // Get all customers
    const customers = await pool.query(
      `SELECT account_number, name, balance FROM customers`
    )

    // Detect high volume accounts (more than 5 transactions)
    const accountActivity = {}
    transactions.rows.forEach(t => {
      if (!accountActivity[t.account_number]) {
        accountActivity[t.account_number] = {
          account_number: t.account_number,
          total_transactions: 0,
          total_credits: 0,
          total_debits: 0,
          transactions: []
        }
      }
      accountActivity[t.account_number].total_transactions++
      if (t.type === 'credit') {
        accountActivity[t.account_number].total_credits += parseFloat(t.amount)
      } else {
        accountActivity[t.account_number].total_debits += parseFloat(t.amount)
      }
      accountActivity[t.account_number].transactions.push(t)
    })

    // Detect suspicious patterns
    const suspiciousAccounts = []
    Object.values(accountActivity).forEach(account => {

      const flags = []

      // Flag 1 — High transaction volume
      if (account.total_transactions > 5) {
        flags.push('High transaction volume')
      }

      // Flag 2 — Large debit/credit imbalance
      const imbalance = Math.abs(account.total_credits - account.total_debits)
      if (imbalance > 50000) {
        flags.push('Large credit/debit imbalance')
      }

      // Flag 3 — Rapid transactions (multiple in same minute)
      const times = account.transactions.map(t => new Date(t.created_at).getTime())
      const rapidTransactions = times.some((time, i) =>
        times.slice(i + 1).some(t => Math.abs(t - time) < 60000)
      )
      if (rapidTransactions) {
        flags.push('Rapid transactions detected')
      }

      // Flag 4 — Round amount transactions (structuring)
      const roundAmounts = account.transactions.filter(t =>
        parseFloat(t.amount) % 10000 === 0 && parseFloat(t.amount) >= 10000
      )
      if (roundAmounts.length >= 2) {
        flags.push('Possible structuring - multiple round amount transactions')
      }

      if (flags.length > 0) {
        const customerInfo = customers.rows.find(
          c => c.account_number === account.account_number
        )
        suspiciousAccounts.push({
          account_number: account.account_number,
          name: customerInfo?.name || 'Unknown',
          balance: customerInfo?.balance || 0,
          total_transactions: account.total_transactions,
          total_credits: Math.round(account.total_credits * 100) / 100,
          total_debits: Math.round(account.total_debits * 100) / 100,
          flags,
          risk_level: flags.length >= 3 ? 'high' : flags.length === 2 ? 'medium' : 'low',
          recent_transactions: account.transactions.slice(0, 5)
        })
      }
    })

    // Sort by number of flags
    suspiciousAccounts.sort((a, b) => b.flags.length - a.flags.length)

    res.json({
      summary: {
        total_accounts_analyzed: Object.keys(accountActivity).length,
        suspicious_accounts: suspiciousAccounts.length,
        high_risk: suspiciousAccounts.filter(a => a.risk_level === 'high').length,
        medium_risk: suspiciousAccounts.filter(a => a.risk_level === 'medium').length,
        low_risk: suspiciousAccounts.filter(a => a.risk_level === 'low').length
      },
      suspicious_accounts: suspiciousAccounts,
      all_account_activity: Object.values(accountActivity).map(a => ({
        account_number: a.account_number,
        total_transactions: a.total_transactions,
        total_credits: Math.round(a.total_credits * 100) / 100,
        total_debits: Math.round(a.total_debits * 100) / 100
      }))
    })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Get fund flow graph data
export const getFundFlowGraph = async (req, res) => {
  try {
    // Get all transactions that are transfers
    const transfers = await pool.query(
      `SELECT t1.account_number as from_account, 
              t1.amount,
              t1.created_at,
              t1.description
       FROM transactions t1
       WHERE t1.type = 'debit' 
       AND t1.description LIKE 'Transfer to%'
       ORDER BY t1.created_at DESC`
    )

    // Build nodes (accounts)
    const accountNumbers = new Set()
    transfers.rows.forEach(t => {
      accountNumbers.add(t.from_account)
      // Extract to_account from description
      const match = t.description.match(/Transfer to (UB\d+)/)
      if (match) accountNumbers.add(match[1])
    })

    // Get customer names for nodes
    const customers = await pool.query(
      `SELECT account_number, name, balance FROM customers
       WHERE account_number = ANY($1)`,
      [Array.from(accountNumbers)]
    )

    // Build nodes
    const nodes = customers.rows.map(c => ({
      id: c.account_number,
      label: c.name,
      balance: c.balance
    }))

    // Build edges (connections between accounts)
    const edges = []
    transfers.rows.forEach(t => {
      const match = t.description.match(/Transfer to (UB\d+)/)
      if (match) {
        edges.push({
          from: t.from_account,
          to: match[1],
          amount: t.amount,
          date: t.created_at
        })
      }
    })

    // Detect circular transactions
    const circularTransactions = []
    edges.forEach(edge => {
      const reverse = edges.find(
        e => e.from === edge.to && e.to === edge.from
      )
      if (reverse) {
        circularTransactions.push({
          account1: edge.from,
          account2: edge.to,
          amount1: edge.amount,
          amount2: reverse.amount,
          flag: 'Possible round-tripping detected'
        })
      }
    })

    res.json({
      graph: {
        nodes,
        edges
      },
      circular_transactions: circularTransactions,
      total_transfers: edges.length,
      flagged: circularTransactions.length > 0
    })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}