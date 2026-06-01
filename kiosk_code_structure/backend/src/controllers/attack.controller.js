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

// Calculate risk score for an account
const calculateRiskScore = (failedAttempts, isLocked, recentEvents) => {
  let score = 0

  // Failed attempts scoring
  if (failedAttempts >= 3) score += 40
  else if (failedAttempts === 2) score += 20
  else if (failedAttempts === 1) score += 10

  // Locked account
  if (isLocked) score += 30

  // Recent suspicious events
  const suspiciousEvents = recentEvents.filter(e =>
    ['card_blocked', 'multiple_otp_requests', 'unusual_transfer'].includes(e.event_type)
  )
  score += suspiciousEvents.length * 10

  return Math.min(score, 100) // max 100
}

// Get risk level
const getRiskLevel = (score) => {
  if (score >= 70) return 'high'
  if (score >= 40) return 'medium'
  return 'low'
}

// Get attack prediction report
export const getAttackPrediction = async (req, res) => {
  try {
    // Get all sessions with failed attempts
    const sessions = await pool.query(
      `SELECT DISTINCT ON (account_number) 
       account_number, failed_attempts, locked_until
       FROM sessions
       WHERE failed_attempts > 0
       ORDER BY account_number, created_at DESC`
    )

    // Get recent security logs
    const securityLogs = await pool.query(
      `SELECT * FROM security_logs 
       ORDER BY created_at DESC LIMIT 50`
    )

    // Get multiple OTP requests in last 10 mins
    const multipleOTPRequests = await pool.query(
      `SELECT account_number, COUNT(*) as request_count
       FROM sessions
       WHERE created_at > NOW() - INTERVAL '10 minutes'
       GROUP BY account_number
       HAVING COUNT(*) > 2`
    )

    // Build risk report for each account
    const riskReport = sessions.rows.map(session => {
      const isLocked = session.locked_until &&
        new Date() < new Date(session.locked_until)

      const accountEvents = securityLogs.rows.filter(
        log => log.account_number === session.account_number
      )

      const score = calculateRiskScore(
        session.failed_attempts,
        isLocked,
        accountEvents
      )

      return {
        account_number: session.account_number,
        failed_attempts: session.failed_attempts,
        is_locked: isLocked,
        locked_until: session.locked_until,
        risk_score: score,
        risk_level: getRiskLevel(score),
        recent_events: accountEvents.slice(0, 5)
      }
    })

    // Sort by risk score
    riskReport.sort((a, b) => b.risk_score - a.risk_score)

    // Overall stats
    const highRisk = riskReport.filter(r => r.risk_level === 'high').length
    const mediumRisk = riskReport.filter(r => r.risk_level === 'medium').length
    const lowRisk = riskReport.filter(r => r.risk_level === 'low').length

    res.json({
      summary: {
        total_suspicious_accounts: riskReport.length,
        high_risk: highRisk,
        medium_risk: mediumRisk,
        low_risk: lowRisk,
        multiple_otp_requests: multipleOTPRequests.rows
      },
      risk_report: riskReport,
      recent_security_logs: securityLogs.rows.slice(0, 10)
    })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Log suspicious activity
export const logSuspiciousActivity = async (req, res) => {
  const { account_number, event_type, details } = req.body

  try {
    await pool.query(
      `INSERT INTO security_logs (account_number, event_type, details, risk_score)
       VALUES ($1, $2, $3, $4)`,
      [account_number, event_type, details, 50]
    )

    res.json({ message: 'Security event logged' })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}