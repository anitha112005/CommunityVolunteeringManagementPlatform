import express from 'express'
import { authenticate } from '../utils/jwt.js'
import { syncAllVolunteerStats, syncSingleVolunteerStats } from '../controllers/syncGamificationController.js'

const router = express.Router()

// Sync all volunteers' gamification data (Admin only)
router.post('/gamification', authenticate, syncAllVolunteerStats)

// Sync single volunteer's gamification data
router.post('/gamification/:volunteerId', authenticate, syncSingleVolunteerStats)

export default router
