import express from 'express'
import verifyToken from '../middleware/auth.middleware.js'
import {
  getAccountSummary,
  getTransactions,
  transferAmount,
  getBalance
} from '../controllers/account.controller.js'

const router = express.Router()

// All routes protected by JWT
router.get('/summary', verifyToken, getAccountSummary)
router.get('/balance', verifyToken, getBalance)
router.get('/transactions', verifyToken, getTransactions)
router.post('/transfer', verifyToken, transferAmount)

export default router