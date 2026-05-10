import express from 'express'
import verifyToken from '../middleware/auth.middleware.js'
import {
  applyLoan,
  getLoans,
  getLoanEligibility
} from '../controllers/loan.controller.js'

const router = express.Router()

router.get('/eligibility', verifyToken, getLoanEligibility)
router.post('/apply', verifyToken, applyLoan)
router.get('/all', verifyToken, getLoans)

export default router