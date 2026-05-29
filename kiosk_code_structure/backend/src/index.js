import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import axios from 'axios'
import authRoutes from './routes/auth.routes.js'
import accountRoutes from './routes/account.routes.js'
import customerRoutes from './routes/customer.routes.js'
import loanRoutes from './routes/loan.routes.js'
import fdRoutes from './routes/fd.routes.js'
import statementRoutes from './routes/statement.routes.js'
import ekycRoutes from './routes/ekyc.routes.js'
import cardRoutes from './routes/card.routes.js'
import complaintRoutes from './routes/complaint.routes.js'
import adminRoutes from './routes/admin.routes.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000
const VOICE_AI_URL = process.env.VOICE_AI_URL || 'http://localhost:8000'

app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/account', accountRoutes) 
app.use('/api/customer', customerRoutes)
app.use('/api/loan', loanRoutes)
app.use('/api/fd', fdRoutes)
app.use('/api/statement', statementRoutes)
app.use('/api/ekyc', ekycRoutes)
app.use('/api/card', cardRoutes)
app.use('/api/complaint', complaintRoutes)
app.use('/api/admin', adminRoutes)

// Proxy voice AI requests to the voice service running on port 8000
app.post('/api/voice/query', async (req, res) => {
  try {
    const response = await axios.post(`${VOICE_AI_URL}/api/voice/query`, req.body, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 30000 // 30 second timeout
    })
    res.json(response.data)
  } catch (error) {
    console.error('Voice AI Error:', error.message)
    res.status(error.response?.status || 500).json({
      error: 'Failed to reach voice AI service',
      details: error.message
    })
  }
})

// Proxy health check for voice service
app.get('/api/voice/health', async (req, res) => {
  try {
    const response = await axios.get(`${VOICE_AI_URL}/health`, {
      timeout: 5000
    })
    res.json(response.data)
  } catch (error) {
    console.error('Voice AI Health Check Error:', error.message)
    res.status(503).json({
      status: 'Voice AI service unavailable',
      details: error.message
    })
  }
})

app.get('/', (req, res) => {
  res.json({ message: 'UnionEase AI Backend Running 🚀' })
})

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`)
})