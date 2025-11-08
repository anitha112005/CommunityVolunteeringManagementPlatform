import express from 'express';
import { authenticate } from '../utils/jwt.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import {
  getAssignedEvents,
  respondToAssignment,
  updateOrganizerProfile
} from '../controllers/organizerController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all events assigned to the logged-in organizer
router.get('/assigned-events', authorizeRoles('Organizer'), getAssignedEvents);

// Respond to an event assignment (accept/reject)
router.post('/events/:eventId/respond', authorizeRoles('Organizer'), respondToAssignment);

// Update organizer profile (skills, expertise, etc.)
router.put('/profile', authorizeRoles('Organizer'), updateOrganizerProfile);

export default router;
