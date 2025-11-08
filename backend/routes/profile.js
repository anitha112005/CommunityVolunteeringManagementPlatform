import express from 'express'
import { authenticate } from '../utils/jwt.js'
import { 
  getProfile, 
  updateProfile, 
  uploadProfilePhoto, 
  getDashboardData 
} from '../controllers/profileController.js'
import { requireOwnerOrAdmin } from '../middleware/roleMiddleware.js'

const router = express.Router()

// Get dashboard data for logged-in user
router.get('/dashboard', authenticate, getDashboardData)

// Get user profile by ID
router.get('/:userId', authenticate, getProfile)

// Update user profile
router.put('/:userId', authenticate, requireOwnerOrAdmin, updateProfile)

// Upload profile photo
router.post('/photo', authenticate, uploadProfilePhoto)

export default router
