import express from 'express'
import { authenticate } from '../utils/jwt.js'
import {
  getVolunteersByYear,
  getOrganizersByYear,
  getUserStatistics,
  uploadEventPictures,
  getRecentEventPictures,
  getNGODashboard,
  getAllVolunteers,
  getAllOrganizers,
  suggestOrganizersForEvent,
  assignOrganizersToEvent,
  splitEvent
} from '../controllers/ngoController.js'

const router = express.Router()

// All routes require authentication
router.use(authenticate)

// NGO Dashboard data
router.get('/dashboard', getNGODashboard)

// Get all volunteers
router.get('/volunteers', getAllVolunteers)

// Get all organizers
router.get('/organizers', getAllOrganizers)

// Smart organizer suggestions for event
router.post('/suggest-organizers', suggestOrganizersForEvent)

// Assign organizers to event
router.post('/events/:eventId/assign', assignOrganizersToEvent)

// Split event into sub-events
router.post('/events/:eventId/split', splitEvent)

// Get volunteers grouped by year
router.get('/volunteers-by-year', getVolunteersByYear)

// Get organizers grouped by year
router.get('/organizers-by-year', getOrganizersByYear)

// Get user statistics
router.get('/statistics', getUserStatistics)

// Upload event pictures
router.post('/events/:eventId/pictures', uploadEventPictures)

// Get recent event pictures
router.get('/recent-pictures', getRecentEventPictures)

export default router
