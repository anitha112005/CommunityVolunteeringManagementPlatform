import express from 'express'
import {
  awardPointsAndBadges,
  getGamificationStats,
  getLeaderboard,
  getBadgeProgress
} from '../controllers/gamificationController.js'
import { authenticate } from '../utils/jwt.js'

const router = express.Router()

// Award points and badges (triggered by attendance verification)
router.post('/award', authenticate, awardPointsAndBadges)

// Get volunteer's gamification stats
router.get('/stats', authenticate, getGamificationStats)

// Get leaderboard
router.get('/leaderboard', getLeaderboard)

// Get badge progress
router.get('/badges/progress', authenticate, getBadgeProgress)

export default router
