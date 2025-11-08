import express from 'express';
import { authenticate } from '../utils/jwt.js';
import { 
  getDashboardAnalytics, 
  getVolunteerDemographics, 
  exportAnalyticsData 
} from '../controllers/analyticsController.js';

const router = express.Router();

// All analytics routes require authentication
router.use(authenticate);

// Get comprehensive dashboard analytics
// Query params: startDate, endDate, eventType, role
router.get('/dashboard', getDashboardAnalytics);

// Get volunteer demographics (skills, interests distribution)
router.get('/demographics', getVolunteerDemographics);

// Export analytics data as CSV
// Query params: type (volunteers|events|registrations), startDate, endDate
router.get('/export', exportAnalyticsData);

export default router;
