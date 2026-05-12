import express from 'express'
import { adminLogin } from '../controllers/admin.controller.js'
import { getAttackPrediction, logSuspiciousActivity } from '../controllers/attack.controller.js'
import { getFundFlow, getFundFlowGraph } from '../controllers/fundflow.controller.js'
import { getAllLoans, getAllComplaints } from '../controllers/admin.controller.js'
import { verifyAdmin } from '../middleware/auth.middleware.js'

const router = express.Router()

router.post('/login', adminLogin)
router.get('/attack-prediction', verifyAdmin, getAttackPrediction)
router.post('/log-suspicious', verifyAdmin, logSuspiciousActivity)
router.get('/fund-flow', verifyAdmin, getFundFlow)
router.get('/fund-flow/graph', verifyAdmin, getFundFlowGraph)
router.get('/loans', verifyAdmin, getAllLoans)
router.get('/complaints', verifyAdmin, getAllComplaints)

export default router