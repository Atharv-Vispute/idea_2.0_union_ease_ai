import express from 'express'
import verifyToken from '../middleware/auth.middleware.js'
import {
  createFD,
  getFDs,
  breakFD,
  getFDRates
} from '../controllers/fd.controller.js'

const router = express.Router()

router.get('/rates', verifyToken, getFDRates)
router.post('/create', verifyToken, createFD)
router.get('/all', verifyToken, getFDs)
router.post('/break', verifyToken, breakFD)

export default router