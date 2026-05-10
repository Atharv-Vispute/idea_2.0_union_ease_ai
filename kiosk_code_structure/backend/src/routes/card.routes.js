import express from 'express'
import verifyToken from '../middleware/auth.middleware.js'
import {
  getCardStatus,
  blockCard,
  unblockCard
} from '../controllers/card.controller.js'

const router = express.Router()

router.get('/status', verifyToken, getCardStatus)
router.post('/block', verifyToken, blockCard)
router.post('/unblock', verifyToken, unblockCard)

export default router