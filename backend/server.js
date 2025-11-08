import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'

import authRoutes from './routes/auth.js'
import eventRoutes from './routes/events.js'
import profileRoutes from './routes/profile.js'
import registrationRoutes from './routes/registrations.js'
import notificationRoutes from './routes/notifications.js'
import ngoRoutes from './routes/ngo.js'
import organizerRoutes from './routes/organizer.js'
import gamificationRoutes from './routes/gamification.js'
import attendanceRoutes from './routes/attendance.js'
import analyticsRoutes from './routes/analytics.js'
import syncRoutes from './routes/sync.js'
import adminRoutes from './routes/admin.js'
import { startAcademicYearUpdateJob } from './utils/cronJobs.js'
import { syncAllEventCounts } from './utils/syncEventCounts.js'
import './seed/seedRegistrations.js'

dotenv.config()

const app = express()
app.use(cors())
// Increase payload limit for base64 image uploads (default is 100kb)
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ limit: '50mb', extended: true }))

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cvmp'
const PORT = process.env.PORT || 4000

// MongoDB Atlas Connection with better error handling
const mongoOptions = {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
}

mongoose.connect(MONGO_URI, mongoOptions)
  .then(async () => {
    console.log('✅ MongoDB Atlas connected successfully')
    console.log(`📊 Database: ${mongoose.connection.name}`)
    
    // Sync event registration counts on startup
    await syncAllEventCounts()
    
    // Start cron job for academic year updates
    startAcademicYearUpdateJob()
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message)
    console.error('💡 Please check:')
    console.error('   1. MongoDB Atlas username/password is correct')
    console.error('   2. IP address is whitelisted (0.0.0.0/0 for all IPs)')
    console.error('   3. Network connection is stable')
    console.error('\n⚠️  Continuing without database connection...\n')
  })

// Handle MongoDB connection events
mongoose.connection.on('connected', () => {
  console.log('🔗 Mongoose connected to MongoDB Atlas')
})

mongoose.connection.on('error', (err) => {
  console.error('⚠️  Mongoose connection error:', err.message)
})

mongoose.connection.on('disconnected', () => {
  console.log('🔌 Mongoose disconnected from MongoDB Atlas')
})

app.use('/api/auth', authRoutes)
app.use('/api/events', eventRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/registrations', registrationRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/ngo', ngoRoutes)
app.use('/api/organizer', organizerRoutes)
app.use('/api/gamification', gamificationRoutes)
app.use('/api/attendance', attendanceRoutes)
app.use('/api/analytics', analyticsRoutes)
app.use('/api/sync', syncRoutes)
app.use('/api/admin', adminRoutes)

app.get('/', (req, res) => res.json({ ok: true, message: 'CVMP backend running' }))

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`)
})
