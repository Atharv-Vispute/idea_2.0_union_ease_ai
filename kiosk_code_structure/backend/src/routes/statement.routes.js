import express from 'express'
import verifyToken from '../middleware/auth.middleware.js'
import {
  getStatement,
  getMiniStatement
} from '../controllers/statement.controller.js'

const router = express.Router()

router.get('/full', verifyToken, getStatement)
router.get('/mini', verifyToken, getMiniStatement)

export default router