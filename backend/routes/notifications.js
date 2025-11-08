import express from 'express'
import { authMiddleware } from '../utils/jwt.js'
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification
} from '../controllers/notificationController.js'

const router = express.Router()

// All routes require authentication
router.use(authMiddleware)

// Get all notifications for the logged-in user
router.get('/', getNotifications)

// Get unread notification count
router.get('/unread-count', getUnreadCount)

// Mark all notifications as read
router.put('/mark-all-read', markAllAsRead)

// Mark a specific notification as read
router.put('/:notificationId/read', markAsRead)

// Delete a notification
router.delete('/:notificationId', deleteNotification)

export default router
