import express from 'express';
import { authenticate } from '../utils/jwt.js';
import { isAdmin } from '../middleware/adminMiddleware.js';
import {
  getPlatformStats,
  getAllUsersAdmin,
  getAllEventsAdmin,
  suspendUser,
  activateUser,
  deleteUser,
  approveNGO,
  rejectNGO,
  cancelEvent,
  featureEvent,
  syncGamificationData,
  resetUserStats
} from '../controllers/adminController.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(authenticate);
router.use(isAdmin);

// Platform Statistics
router.get('/platform-stats', getPlatformStats);

// User Management
router.get('/users', getAllUsersAdmin);
router.put('/users/:userId/suspend', suspendUser);
router.put('/users/:userId/activate', activateUser);
router.delete('/users/:userId', deleteUser);
router.post('/users/:userId/reset-stats', resetUserStats);

// NGO Management
router.put('/ngos/:ngoId/approve', approveNGO);
router.put('/ngos/:ngoId/reject', rejectNGO);

// Event Management
router.get('/events', getAllEventsAdmin);
router.put('/events/:eventId/cancel', cancelEvent);
router.put('/events/:eventId/feature', featureEvent);

// Gamification Management
router.post('/gamification/sync', syncGamificationData);

export default router;
