import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.json({ message: 'UnionEase AI Backend Running 🚀' })
})

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`)
})