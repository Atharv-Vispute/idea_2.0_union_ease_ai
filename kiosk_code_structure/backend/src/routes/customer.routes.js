import express from 'express'
import verifyToken from '../middleware/auth.middleware.js'
import {
  createAccount,
  getProfile,
  updateAccount
} from '../controllers/customer.controller.js'

const router = express.Router()

// Public route — no JWT needed for account creation
router.post('/create', createAccount)

// Protected routes
router.get('/profile', verifyToken, getProfile)
router.put('/update', verifyToken, updateAccount)

export default router