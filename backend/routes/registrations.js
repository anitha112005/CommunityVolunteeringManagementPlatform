import express from 'express';
import { authenticate } from '../utils/jwt.js';
import {
  registerForEvent,
  getMyRegistrations,
  getEventRegistrations,
  updateRegistrationStatus,
  cancelRegistration
} from '../controllers/registrationController.js';

const router = express.Router();

// Volunteer routes
router.post('/events/:eventId/register', authenticate, registerForEvent);
router.get('/my-registrations', authenticate, getMyRegistrations);
router.put('/:registrationId/cancel', authenticate, cancelRegistration);

// Organizer routes
router.get('/events/:eventId', authenticate, getEventRegistrations);
router.put('/:registrationId/status', authenticate, updateRegistrationStatus);

export default router;
