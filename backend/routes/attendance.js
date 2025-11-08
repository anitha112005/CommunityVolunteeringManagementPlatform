import express from 'express'
import {
  generateEventQRCodes,
  getEventQRCodes,
  scanQRCode,
  getVolunteerAttendance
} from '../controllers/attendanceController.js'
import { authenticate } from '../utils/jwt.js'

const router = express.Router()

// Generate QR codes for an event (organizer only)
router.post('/events/:eventId/qr-codes', authenticate, generateEventQRCodes)

// Get QR codes for an event (organizer only)
router.get('/events/:eventId/qr-codes', authenticate, getEventQRCodes)

// Scan QR code (volunteer)
router.post('/scan/:code', authenticate, scanQRCode)

// Get volunteer's attendance for an event
router.get('/events/:eventId/my-attendance', authenticate, getVolunteerAttendance)

export default router
