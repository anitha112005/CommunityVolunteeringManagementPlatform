import User from '../models/User.js';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Attendance from '../models/Attendance.js';

// Get comprehensive analytics dashboard data
export const getDashboardAnalytics = async (req, res) => {
  try {
    const { startDate, endDate, eventType, role } = req.query;
    const userId = req.userId; // From authenticate middleware
    const userRole = req.userRole; // From authenticate middleware

    // Build date filter
    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // Get user-specific data based on role
    let eventFilter = {};
    if (userRole === 'Organizer') {
      eventFilter.createdBy = userId;
    } else if (userRole === 'NGO') {
      // NGO can see events from all their organizers
      const organizers = await User.find({ ngoId: userId, role: 'Organizer' });
      const organizerIds = organizers.map(org => org._id);
      organizerIds.push(userId); // Include NGO's own events
      eventFilter.createdBy = { $in: organizerIds };
    }

    // Apply event type filter if provided
    if (eventType && eventType !== 'all') {
      eventFilter.eventType = eventType;
    }

    // Combine filters
    const combinedEventFilter = { ...eventFilter, ...dateFilter };

    // 1. Get total statistics
    const [totalUsers, totalEvents, totalRegistrations, totalAttendances] = await Promise.all([
      User.countDocuments({ role: 'Volunteer' }),
      Event.countDocuments(combinedEventFilter),
      Registration.countDocuments({ ...dateFilter }),
      Attendance.countDocuments({ status: 'present', ...dateFilter })
    ]);

    // 2. Calculate volunteer retention rate
    const retentionData = await calculateVolunteerRetention(eventFilter, dateFilter);

    // 3. Get event performance metrics
    const eventPerformance = await calculateEventPerformance(eventFilter, dateFilter);

    // 4. Get trend analysis data
    const trendAnalysis = await calculateTrendAnalysis(eventFilter, dateFilter);

    // 5. Get comparison metrics (current vs previous period)
    const comparisonMetrics = await calculateComparisonMetrics(eventFilter, startDate, endDate);

    // 6. Get volunteer engagement distribution
    const volunteerEngagement = await calculateVolunteerEngagement();

    // 7. Get event category distribution
    const categoryDistribution = await Event.aggregate([
      { $match: combinedEventFilter },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // 8. Get top volunteers
    const topVolunteers = await User.find({ role: 'Volunteer' })
      .sort({ volunteerRating: -1 })
      .limit(5)
      .select('name volunteerRating totalHours eventsAttended');

    // 9. Get upcoming events count
    const upcomingEvents = await Event.countDocuments({
      ...eventFilter,
      dateStart: { $gte: new Date() }
    });

    res.json({
      success: true,
      overview: {
        totalVolunteers: totalUsers,
        totalEvents,
        totalRegistrations,
        totalAttendances,
        upcomingEvents
      },
      retentionData,
      eventPerformance,
      trendAnalysis,
      comparisonMetrics,
      volunteerEngagement,
      categoryDistribution,
      topVolunteers
    });

  } catch (error) {
    console.error('Error fetching dashboard analytics:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch analytics',
      error: error.message 
    });
  }
};

// Calculate volunteer retention rate
const calculateVolunteerRetention = async (eventFilter, dateFilter) => {
  try {
    // Get all volunteers who attended at least one event
    const volunteersWithEvents = await Attendance.aggregate([
      { $match: { status: 'present', ...dateFilter } },
      { 
        $group: { 
          _id: '$volunteerId',
          firstEvent: { $min: '$createdAt' },
          lastEvent: { $max: '$createdAt' },
          eventCount: { $sum: 1 }
        } 
      }
    ]);

    // Calculate retention metrics
    const oneTimeVolunteers = volunteersWithEvents.filter(v => v.eventCount === 1).length;
    const recurringVolunteers = volunteersWithEvents.filter(v => v.eventCount > 1).length;
    const totalVolunteers = volunteersWithEvents.length;

    const retentionRate = totalVolunteers > 0 
      ? ((recurringVolunteers / totalVolunteers) * 100).toFixed(2)
      : 0;

    // Group by retention buckets
    const retentionBuckets = {
      '1 event': oneTimeVolunteers,
      '2-3 events': volunteersWithEvents.filter(v => v.eventCount >= 2 && v.eventCount <= 3).length,
      '4-5 events': volunteersWithEvents.filter(v => v.eventCount >= 4 && v.eventCount <= 5).length,
      '6-10 events': volunteersWithEvents.filter(v => v.eventCount >= 6 && v.eventCount <= 10).length,
      '10+ events': volunteersWithEvents.filter(v => v.eventCount > 10).length
    };

    return {
      retentionRate: parseFloat(retentionRate),
      totalVolunteers,
      recurringVolunteers,
      oneTimeVolunteers,
      retentionBuckets
    };

  } catch (error) {
    console.error('Error calculating retention:', error);
    return { retentionRate: 0, totalVolunteers: 0, recurringVolunteers: 0, oneTimeVolunteers: 0 };
  }
};

// Calculate event performance metrics
const calculateEventPerformance = async (eventFilter, dateFilter) => {
  try {
    const events = await Event.find(eventFilter).lean();

    let totalCapacity = 0;
    let totalRegistered = 0;
    let totalAttended = 0;
    let completedEvents = 0;

    const eventMetrics = await Promise.all(events.map(async (event) => {
      const registrations = await Registration.countDocuments({ 
        eventId: event._id, 
        status: 'approved' 
      });

      const attendances = await Attendance.countDocuments({ 
        eventId: event._id, 
        status: 'present' 
      });

      const eventDate = new Date(event.dateEnd);
      const isCompleted = eventDate < new Date();

      if (isCompleted) {
        completedEvents++;
      }

      totalCapacity += event.capacity || 0;
      totalRegistered += registrations;
      totalAttended += attendances;

      const registrationRate = event.capacity > 0 
        ? ((registrations / event.capacity) * 100).toFixed(2)
        : 0;

      const attendanceRate = registrations > 0
        ? ((attendances / registrations) * 100).toFixed(2)
        : 0;

      return {
        eventId: event._id,
        eventName: event.title,
        category: event.category,
        capacity: event.capacity,
        registered: registrations,
        attended: attendances,
        registrationRate: parseFloat(registrationRate),
        attendanceRate: parseFloat(attendanceRate),
        status: isCompleted ? 'completed' : 'upcoming'
      };
    }));

    const avgRegistrationRate = events.length > 0
      ? ((totalRegistered / totalCapacity) * 100).toFixed(2)
      : 0;

    const avgAttendanceRate = totalRegistered > 0
      ? ((totalAttended / totalRegistered) * 100).toFixed(2)
      : 0;

    return {
      totalEvents: events.length,
      completedEvents,
      upcomingEvents: events.length - completedEvents,
      avgRegistrationRate: parseFloat(avgRegistrationRate),
      avgAttendanceRate: parseFloat(avgAttendanceRate),
      totalCapacity,
      totalRegistered,
      totalAttended,
      eventMetrics: eventMetrics.slice(0, 10) // Top 10 events
    };

  } catch (error) {
    console.error('Error calculating event performance:', error);
    return { totalEvents: 0, avgRegistrationRate: 0, avgAttendanceRate: 0 };
  }
};

// Calculate trend analysis (monthly data for charts)
const calculateTrendAnalysis = async (eventFilter, dateFilter) => {
  try {
    // Get last 12 months of data
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    // Monthly volunteer registrations
    const monthlyVolunteers = await User.aggregate([
      { 
        $match: { 
          role: 'Volunteer',
          createdAt: { $gte: twelveMonthsAgo }
        } 
      },
      {
        $group: {
          _id: { 
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Monthly events created
    const monthlyEvents = await Event.aggregate([
      { 
        $match: { 
          ...eventFilter,
          createdAt: { $gte: twelveMonthsAgo }
        } 
      },
      {
        $group: {
          _id: { 
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Monthly hours contributed
    const monthlyHours = await Attendance.aggregate([
      { 
        $match: { 
          status: 'present',
          createdAt: { $gte: twelveMonthsAgo }
        } 
      },
      {
        $group: {
          _id: { 
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          totalHours: { $sum: '$hoursContributed' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Monthly registrations
    const monthlyRegistrations = await Registration.aggregate([
      { 
        $match: { 
          createdAt: { $gte: twelveMonthsAgo }
        } 
      },
      {
        $group: {
          _id: { 
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Format data for charts
    const formatMonthlyData = (data) => {
      return data.map(item => ({
        month: `${item._id.year}-${String(item._id.month).padStart(2, '0')}`,
        value: item.count || item.totalHours || 0
      }));
    };

    return {
      volunteers: formatMonthlyData(monthlyVolunteers),
      events: formatMonthlyData(monthlyEvents),
      hours: monthlyHours.map(item => ({
        month: `${item._id.year}-${String(item._id.month).padStart(2, '0')}`,
        value: item.totalHours || 0
      })),
      registrations: formatMonthlyData(monthlyRegistrations)
    };

  } catch (error) {
    console.error('Error calculating trend analysis:', error);
    return { volunteers: [], events: [], hours: [], registrations: [] };
  }
};

// Calculate comparison metrics (current vs previous period)
const calculateComparisonMetrics = async (eventFilter, startDate, endDate) => {
  try {
    if (!startDate || !endDate) {
      // Default to last 30 days vs previous 30 days
      const today = new Date();
      endDate = today;
      startDate = new Date(today);
      startDate.setDate(startDate.getDate() - 30);
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const daysDiff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

    // Calculate previous period
    const previousStart = new Date(start);
    previousStart.setDate(previousStart.getDate() - daysDiff);
    const previousEnd = new Date(start);

    // Current period metrics
    const currentMetrics = await getPeriodMetrics(eventFilter, start, end);
    
    // Previous period metrics
    const previousMetrics = await getPeriodMetrics(eventFilter, previousStart, previousEnd);

    // Calculate percentage changes
    const calculateChange = (current, previous) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return (((current - previous) / previous) * 100).toFixed(2);
    };

    return {
      current: currentMetrics,
      previous: previousMetrics,
      changes: {
        volunteers: parseFloat(calculateChange(currentMetrics.volunteers, previousMetrics.volunteers)),
        events: parseFloat(calculateChange(currentMetrics.events, previousMetrics.events)),
        registrations: parseFloat(calculateChange(currentMetrics.registrations, previousMetrics.registrations)),
        hours: parseFloat(calculateChange(currentMetrics.hours, previousMetrics.hours))
      }
    };

  } catch (error) {
    console.error('Error calculating comparison metrics:', error);
    return { current: {}, previous: {}, changes: {} };
  }
};

// Helper function to get metrics for a specific period
const getPeriodMetrics = async (eventFilter, startDate, endDate) => {
  const dateFilter = {
    createdAt: { $gte: startDate, $lte: endDate }
  };

  const [volunteers, events, registrations, hours] = await Promise.all([
    User.countDocuments({ role: 'Volunteer', ...dateFilter }),
    Event.countDocuments({ ...eventFilter, ...dateFilter }),
    Registration.countDocuments(dateFilter),
    Attendance.aggregate([
      { $match: { status: 'present', ...dateFilter } },
      { $group: { _id: null, total: { $sum: '$hoursContributed' } } }
    ])
  ]);

  return {
    volunteers,
    events,
    registrations,
    hours: hours[0]?.total || 0
  };
};

// Calculate volunteer engagement distribution
const calculateVolunteerEngagement = async () => {
  try {
    const volunteers = await User.aggregate([
      { $match: { role: 'Volunteer' } },
      {
        $project: {
          name: 1,
          totalHours: 1,
          eventsCount: { $size: { $ifNull: ['$eventsAttended', []] } },
          volunteerRating: 1
        }
      }
    ]);

    // Categorize by engagement level
    const engagement = {
      high: volunteers.filter(v => v.eventsCount >= 5).length,
      medium: volunteers.filter(v => v.eventsCount >= 2 && v.eventsCount < 5).length,
      low: volunteers.filter(v => v.eventsCount < 2).length
    };

    return {
      distribution: engagement,
      totalVolunteers: volunteers.length,
      avgEventsPerVolunteer: volunteers.length > 0 
        ? (volunteers.reduce((sum, v) => sum + v.eventsCount, 0) / volunteers.length).toFixed(2)
        : 0
    };

  } catch (error) {
    console.error('Error calculating engagement:', error);
    return { distribution: { high: 0, medium: 0, low: 0 }, totalVolunteers: 0 };
  }
};

// Get volunteer demographics analytics
export const getVolunteerDemographics = async (req, res) => {
  try {
    const volunteers = await User.find({ role: 'Volunteer' }).lean();

    // Skills distribution
    const skillsMap = {};
    volunteers.forEach(v => {
      if (v.skills && Array.isArray(v.skills)) {
        v.skills.forEach(skill => {
          skillsMap[skill] = (skillsMap[skill] || 0) + 1;
        });
      }
    });

    const skillsDistribution = Object.entries(skillsMap)
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Interests distribution
    const interestsMap = {};
    volunteers.forEach(v => {
      if (v.interests && Array.isArray(v.interests)) {
        v.interests.forEach(interest => {
          interestsMap[interest] = (interestsMap[interest] || 0) + 1;
        });
      }
    });

    const interestsDistribution = Object.entries(interestsMap)
      .map(([interest, count]) => ({ interest, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    res.json({
      success: true,
      totalVolunteers: volunteers.length,
      skillsDistribution,
      interestsDistribution
    });

  } catch (error) {
    console.error('Error fetching volunteer demographics:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch demographics',
      error: error.message 
    });
  }
};

// Export analytics data as CSV
export const exportAnalyticsData = async (req, res) => {
  try {
    const { type, startDate, endDate } = req.query;

    let data = [];
    let headers = [];

    switch (type) {
      case 'volunteers':
        data = await User.find({ role: 'Volunteer' })
          .select('name email totalHours eventsAttended volunteerRating createdAt')
          .lean();
        headers = ['Name', 'Email', 'Total Hours', 'Events Attended', 'Rating', 'Joined Date'];
        break;

      case 'events':
        data = await Event.find()
          .populate('createdBy', 'name organizationName')
          .lean();
        headers = ['Title', 'Category', 'Date', 'Location', 'Capacity', 'Organizer'];
        break;

      case 'registrations':
        data = await Registration.find()
          .populate('volunteerId', 'name email')
          .populate('eventId', 'title')
          .lean();
        headers = ['Volunteer', 'Event', 'Status', 'Registered Date'];
        break;

      default:
        return res.status(400).json({ success: false, message: 'Invalid export type' });
    }

    res.json({
      success: true,
      data,
      headers
    });

  } catch (error) {
    console.error('Error exporting data:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to export data',
      error: error.message 
    });
  }
};
