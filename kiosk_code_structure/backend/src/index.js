import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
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


app.get('/', (req, res) => {
  res.json({ message: 'UnionEase AI Backend Running 🚀' })
})

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`)
})