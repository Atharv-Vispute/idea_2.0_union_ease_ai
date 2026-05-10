import express from 'express'
import verifyToken from '../middleware/auth.middleware.js'
import {
  submitEKYC,
  getEKYCStatus
} from '../controllers/ekyc.controller.js'

const router = express.Router()

router.post('/submit', verifyToken, submitEKYC)
router.get('/status', verifyToken, getEKYCStatus)

export default router