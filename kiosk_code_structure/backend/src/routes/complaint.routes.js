import express from 'express'
import verifyToken from '../middleware/auth.middleware.js'
import {
  registerComplaint,
  getComplaints,
  trackComplaint
} from '../controllers/complaint.controller.js'

const router = express.Router()

router.post('/register', verifyToken, registerComplaint)
router.get('/all', verifyToken, getComplaints)
router.get('/track/:ticket_number', verifyToken, trackComplaint)

export default router