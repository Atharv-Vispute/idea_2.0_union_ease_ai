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

// Validate Aadhar format
const validateAadhar = (aadhar) => {
  return /^\d{12}$/.test(aadhar)
}

// Validate PAN format
const validatePAN = (pan) => {
  return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan)
}

// Submit eKYC
export const submitEKYC = async (req, res) => {
  const { account_number } = req.customer
  const { aadhar_number, pan_number } = req.body

  try {
    // Validate Aadhar
    if (!validateAadhar(aadhar_number)) {
      return res.status(400).json({
        message: 'Invalid Aadhar number. Must be 12 digits.'
      })
    }

    // Validate PAN if provided
    if (pan_number && !validatePAN(pan_number)) {
      return res.status(400).json({
        message: 'Invalid PAN number. Format: ABCDE1234F'
      })
    }

    // Check if eKYC already verified
    const existing = await pool.query(
      `SELECT * FROM ekyc WHERE account_number = $1 
       AND verification_status = 'verified'`,
      [account_number]
    )

    if (existing.rows.length > 0) {
      return res.status(400).json({
        message: 'eKYC already verified for this account'
      })
    }

    // Encrypt sensitive data
    const encrypted_aadhar = encrypt(aadhar_number)
    const encrypted_pan = pan_number ? encrypt(pan_number) : null

    // In production this would call UIDAI API
    // For demo we auto verify after validation
    const verification_status = 'verified'
    const verified_at = new Date()

    // Save eKYC
    await pool.query(
      `INSERT INTO ekyc 
       (account_number, aadhar_number, pan_number, verification_status, verified_at)
       VALUES ($1, $2, $3, $4, $5)`,
      [account_number, encrypted_aadhar, encrypted_pan, verification_status, verified_at]
    )

    // Update customer aadhar
    await pool.query(
      'UPDATE customers SET aadhar_number = $1 WHERE account_number = $2',
      [encrypted_aadhar, account_number]
    )

    res.json({
      message: 'eKYC verified successfully',
      verification_status,
      verified_at,
      note: 'In production this connects to UIDAI and NSDL APIs for real verification'
    })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Get eKYC status
export const getEKYCStatus = async (req, res) => {
  const { account_number } = req.customer

  try {
    const ekyc = await pool.query(
      `SELECT verification_status, verified_at, created_at 
       FROM ekyc WHERE account_number = $1
       ORDER BY created_at DESC LIMIT 1`,
      [account_number]
    )

    if (ekyc.rows.length === 0) {
      return res.json({
        verification_status: 'not submitted',
        message: 'eKYC not submitted yet'
      })
    }

    res.json({ ekyc: ekyc.rows[0] })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}