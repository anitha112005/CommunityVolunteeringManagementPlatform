import express from 'express'
import { authenticate } from '../utils/jwt.js'
import {
  createEvent,
  listEvents,
  getEvent,
  getMyEvents,
  getRegisteredEventDetails,
  getEventVolunteers,
  approveVolunteer,
  rejectVolunteer,
  markAttendance,
  syncEventCounts,
  publishEventToVolunteers
} from '../controllers/eventController.js'

const router = express.Router()

router.get('/', listEvents)
router.get('/my-events', authenticate, getMyEvents)
router.get('/registered/:eventId', authenticate, getRegisteredEventDetails)
router.get('/:id', getEvent)
router.post('/', authenticate, createEvent)

// Publish event to volunteers (change Draft to Published)
router.post('/:id/publish', authenticate, publishEventToVolunteers)

// Admin utility route to sync counts
router.post('/sync-counts', authenticate, syncEventCounts)

// Volunteer management routes
router.get('/:eventId/volunteers', authenticate, getEventVolunteers)
router.put('/:eventId/volunteers/:volunteerId/approve', authenticate, approveVolunteer)
router.put('/:eventId/volunteers/:volunteerId/reject', authenticate, rejectVolunteer)
router.put('/:eventId/attendance/:volunteerId', authenticate, markAttendance)

export default router
