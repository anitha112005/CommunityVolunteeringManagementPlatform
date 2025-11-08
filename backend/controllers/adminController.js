import User from '../models/User.js';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Attendance from '../models/Attendance.js';
import Notification from '../models/Notification.js';
import RatingHistory from '../models/RatingHistory.js';

// Get Platform Statistics
export async function getPlatformStats(req, res) {
  try {
    console.log('📊 Fetching platform statistics...');

    // Count users by type
    const [
      totalUsers,
      volunteers,
      organizers,
      ngos,
      totalEvents,
      activeEvents,
      completedEvents,
      pendingNGOs,
      totalRegistrations,
      totalAttendance
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ userType: 'volunteer' }),
      User.countDocuments({ userType: 'organizer' }),
      User.countDocuments({ userType: 'ngo' }),
      Event.countDocuments(),
      Event.countDocuments({ status: 'active' }),
      Event.countDocuments({ status: 'completed' }),
      User.countDocuments({ userType: 'ngo', approvalStatus: 'pending' }),
      Registration.countDocuments(),
      Attendance.countDocuments()
    ]);

    // Calculate active volunteers (with at least 1 event)
    const activeVolunteers = await User.countDocuments({
      userType: 'volunteer',
      eventsAttended: { $gt: 0 }
    });

    // Calculate growth metrics (last 7 days)
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    
    const weeklyUserGrowth = await User.countDocuments({
      createdAt: { $gte: lastWeek }
    });

    // Calculate growth metrics (last 30 days)
    const lastMonth = new Date();
    lastMonth.setDate(lastMonth.getDate() - 30);
    
    const monthlyEventGrowth = await Event.countDocuments({
      createdAt: { $gte: lastMonth }
    });

    // Get recent activities (last 10 activities)
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name userType createdAt');

    const recentEvents = await Event.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title createdAt');

    const recentActivities = [
      ...recentUsers.map(user => ({
        icon: user.userType === 'volunteer' ? '👤' : user.userType === 'organizer' ? '👔' : '🏢',
        text: `New ${user.userType} registered: ${user.name}`,
        time: formatTimeAgo(user.createdAt)
      })),
      ...recentEvents.map(event => ({
        icon: '🎯',
        text: `Event created: ${event.title}`,
        time: formatTimeAgo(event.createdAt)
      }))
    ].sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 10);

    const stats = {
      totalUsers,
      volunteers,
      organizers,
      ngos,
      totalEvents,
      activeEvents,
      completedEvents,
      pendingNGOApprovals: pendingNGOs,
      activeVolunteers,
      totalRegistrations,
      totalAttendance,
      weeklyUserGrowth,
      monthlyEventGrowth,
      recentActivities
    };

    console.log('✅ Platform statistics fetched successfully');
    res.json(stats);
  } catch (error) {
    console.error('❌ Error fetching platform stats:', error);
    res.status(500).json({ error: 'Failed to fetch platform statistics' });
  }
}

// Get All Users with Filtering
export async function getAllUsersAdmin(req, res) {
  try {
    const { userType, status, search } = req.query;
    console.log('👥 Fetching all users...', { userType, status, search });

    let query = {};

    // Filter by user type
    if (userType && userType !== 'all') {
      query.userType = userType;
    }

    // Filter by status
    if (status && status !== 'all') {
      query.status = status;
    }

    // Search by name, email, or organization
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { organizationName: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 });

    console.log(`✅ Found ${users.length} users`);
    res.json({ users, count: users.length });
  } catch (error) {
    console.error('❌ Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
}

// Get All Events
export async function getAllEventsAdmin(req, res) {
  try {
    console.log('🎯 Fetching all events...');

    const events = await Event.find()
      .populate('createdBy', 'name organizationName')
      .populate('assignedOrganizers.organizerId', 'name organizationName')
      .sort({ createdAt: -1 });

    // Add additional info
    const eventsWithInfo = await Promise.all(
      events.map(async (event) => {
        const registrations = await Registration.countDocuments({ eventId: event._id });
        
        return {
          ...event.toObject(),
          volunteersRegistered: registrations,
          ngoName: event.createdBy?.organizationName || event.createdBy?.name,
          organizerName: event.assignedOrganizers?.[0]?.organizerId?.organizationName
        };
      })
    );

    console.log(`✅ Found ${events.length} events`);
    res.json({ events: eventsWithInfo, count: events.length });
  } catch (error) {
    console.error('❌ Error fetching events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
}

// Suspend User
export async function suspendUser(req, res) {
  try {
    const { userId } = req.params;
    console.log(`⏸️ Suspending user: ${userId}`);

    const user = await User.findByIdAndUpdate(
      userId,
      { status: 'suspended', suspendedAt: new Date() },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Create notification for suspended user
    await Notification.create({
      recipientId: userId,
      type: 'ACCOUNT_SUSPENDED',
      title: '⚠️ Account Suspended',
      content: 'Your account has been suspended by an administrator. Please contact support for more information.'
    });

    console.log(`✅ User suspended: ${user.name} (${user.userType})`);
    res.json({ 
      message: 'User suspended successfully', 
      user 
    });
  } catch (error) {
    console.error('❌ Error suspending user:', error);
    res.status(500).json({ error: 'Failed to suspend user' });
  }
}

// Activate User
export async function activateUser(req, res) {
  try {
    const { userId } = req.params;
    console.log(`▶️ Activating user: ${userId}`);

    const user = await User.findByIdAndUpdate(
      userId,
      { status: 'active', suspendedAt: null },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Create notification for activated user
    await Notification.create({
      recipientId: userId,
      type: 'ACCOUNT_ACTIVATED',
      title: '✅ Account Activated',
      content: 'Your account has been reactivated. You can now access all platform features.'
    });

    console.log(`✅ User activated: ${user.name} (${user.userType})`);
    res.json({ 
      message: 'User activated successfully', 
      user 
    });
  } catch (error) {
    console.error('❌ Error activating user:', error);
    res.status(500).json({ error: 'Failed to activate user' });
  }
}

// Delete User (Permanent)
export async function deleteUser(req, res) {
  try {
    const { userId } = req.params;
    console.log(`🗑️ Permanently deleting user: ${userId}`);

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Delete related data
    await Promise.all([
      Registration.deleteMany({ volunteerId: userId }),
      Attendance.deleteMany({ volunteerId: userId }),
      Notification.deleteMany({ $or: [{ recipientId: userId }, { senderId: userId }] }),
      RatingHistory.deleteMany({ volunteerId: userId }),
      // If it's an NGO or organizer, handle their events
      user.userType === 'ngo' || user.userType === 'organizer' 
        ? Event.deleteMany({ createdBy: userId })
        : Promise.resolve()
    ]);

    // Delete the user
    await User.findByIdAndDelete(userId);

    console.log(`✅ User deleted: ${user.name} (${user.userType})`);
    res.json({ 
      message: 'User and all related data deleted successfully',
      deletedUser: {
        name: user.name,
        email: user.email,
        userType: user.userType
      }
    });
  } catch (error) {
    console.error('❌ Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
}

// Approve NGO
export async function approveNGO(req, res) {
  try {
    const { ngoId } = req.params;
    console.log(`✅ Approving NGO: ${ngoId}`);

    const ngo = await User.findByIdAndUpdate(
      ngoId,
      { 
        approvalStatus: 'approved',
        status: 'active',
        approvedAt: new Date()
      },
      { new: true }
    ).select('-password');

    if (!ngo) {
      return res.status(404).json({ error: 'NGO not found' });
    }

    if (ngo.userType !== 'ngo') {
      return res.status(400).json({ error: 'User is not an NGO' });
    }

    // Create notification for NGO
    await Notification.create({
      recipientId: ngoId,
      type: 'NGO_APPROVED',
      title: '🎉 NGO Registration Approved!',
      content: 'Congratulations! Your NGO registration has been approved. You can now create events and manage volunteers.'
    });

    console.log(`✅ NGO approved: ${ngo.organizationName}`);
    res.json({ 
      message: 'NGO approved successfully', 
      ngo 
    });
  } catch (error) {
    console.error('❌ Error approving NGO:', error);
    res.status(500).json({ error: 'Failed to approve NGO' });
  }
}

// Reject NGO
export async function rejectNGO(req, res) {
  try {
    const { ngoId } = req.params;
    const { reason } = req.body;
    console.log(`❌ Rejecting NGO: ${ngoId}`, { reason });

    const ngo = await User.findByIdAndUpdate(
      ngoId,
      { 
        approvalStatus: 'rejected',
        status: 'inactive',
        rejectionReason: reason,
        rejectedAt: new Date()
      },
      { new: true }
    ).select('-password');

    if (!ngo) {
      return res.status(404).json({ error: 'NGO not found' });
    }

    if (ngo.userType !== 'ngo') {
      return res.status(400).json({ error: 'User is not an NGO' });
    }

    // Create notification for NGO
    await Notification.create({
      recipientId: ngoId,
      type: 'NGO_REJECTED',
      title: '⚠️ NGO Registration Rejected',
      content: `Your NGO registration has been rejected. Reason: ${reason || 'Not specified'}. Please contact support for more information.`
    });

    console.log(`✅ NGO rejected: ${ngo.organizationName}`);
    res.json({ 
      message: 'NGO rejected successfully', 
      ngo 
    });
  } catch (error) {
    console.error('❌ Error rejecting NGO:', error);
    res.status(500).json({ error: 'Failed to reject NGO' });
  }
}

// Cancel Event
export async function cancelEvent(req, res) {
  try {
    const { eventId } = req.params;
    console.log(`🚫 Cancelling event: ${eventId}`);

    const event = await Event.findByIdAndUpdate(
      eventId,
      { 
        status: 'cancelled',
        cancelledAt: new Date(),
        cancelledBy: req.user._id
      },
      { new: true }
    ).populate('createdBy', 'name email');

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Get all registered volunteers
    const registrations = await Registration.find({ eventId });

    // Notify all registered volunteers
    await Promise.all(
      registrations.map(reg => 
        Notification.create({
          recipientId: reg.volunteerId,
          type: 'EVENT_CANCELLED',
          title: '🚫 Event Cancelled',
          content: `The event "${event.title}" has been cancelled by an administrator.`,
          relatedEventId: eventId
        })
      )
    );

    // Notify event creator
    if (event.createdBy) {
      await Notification.create({
        recipientId: event.createdBy._id,
        type: 'EVENT_CANCELLED',
        title: '🚫 Your Event Has Been Cancelled',
        content: `Your event "${event.title}" has been cancelled by an administrator.`,
        relatedEventId: eventId
      });
    }

    console.log(`✅ Event cancelled: ${event.title}`);
    res.json({ 
      message: 'Event cancelled successfully', 
      event,
      notifiedVolunteers: registrations.length
    });
  } catch (error) {
    console.error('❌ Error cancelling event:', error);
    res.status(500).json({ error: 'Failed to cancel event' });
  }
}

// Feature/Unfeature Event
export async function featureEvent(req, res) {
  try {
    const { eventId } = req.params;
    const { featured } = req.body;
    console.log(`${featured ? '⭐' : '📍'} ${featured ? 'Featuring' : 'Unfeaturing'} event: ${eventId}`);

    const event = await Event.findByIdAndUpdate(
      eventId,
      { featured, featuredAt: featured ? new Date() : null },
      { new: true }
    );

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    console.log(`✅ Event ${featured ? 'featured' : 'unfeatured'}: ${event.title}`);
    res.json({ 
      message: `Event ${featured ? 'featured' : 'unfeatured'} successfully`, 
      event 
    });
  } catch (error) {
    console.error('❌ Error featuring event:', error);
    res.status(500).json({ error: 'Failed to update event feature status' });
  }
}

// Sync Gamification Data
export async function syncGamificationData(req, res) {
  try {
    console.log('🔄 Syncing gamification data for all volunteers...');

    const volunteers = await User.find({ userType: 'volunteer' });
    let updatedCount = 0;

    for (const volunteer of volunteers) {
      // Recalculate events attended
      const eventsAttended = await Attendance.countDocuments({
        volunteerId: volunteer._id,
        status: 'present'
      });

      // Recalculate total hours
      const attendances = await Attendance.find({
        volunteerId: volunteer._id,
        status: 'present'
      }).populate('eventId', 'duration');

      const totalHours = attendances.reduce((sum, att) => {
        return sum + (att.eventId?.duration || 0);
      }, 0);

      // Get latest rating
      const latestRating = await RatingHistory.findOne({ 
        volunteerId: volunteer._id 
      }).sort({ createdAt: -1 });

      // Update volunteer
      await User.findByIdAndUpdate(volunteer._id, {
        eventsAttended,
        totalHours,
        rating: latestRating?.newRating || volunteer.rating
      });

      updatedCount++;
    }

    console.log(`✅ Gamification data synced for ${updatedCount} volunteers`);
    res.json({ 
      message: 'Gamification data synced successfully',
      volunteersUpdated: updatedCount
    });
  } catch (error) {
    console.error('❌ Error syncing gamification data:', error);
    res.status(500).json({ error: 'Failed to sync gamification data' });
  }
}

// Reset User Statistics
export async function resetUserStats(req, res) {
  try {
    const { userId } = req.params;
    console.log(`🔄 Resetting statistics for user: ${userId}`);

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.userType !== 'volunteer') {
      return res.status(400).json({ error: 'Can only reset statistics for volunteers' });
    }

    // Reset volunteer stats
    await User.findByIdAndUpdate(userId, {
      eventsAttended: 0,
      totalHours: 0,
      rating: 500,
      badges: []
    });

    // Delete attendance records
    await Attendance.deleteMany({ volunteerId: userId });

    // Delete rating history
    await RatingHistory.deleteMany({ volunteerId: userId });

    console.log(`✅ Statistics reset for: ${user.name}`);
    res.json({ 
      message: 'User statistics reset successfully',
      user: {
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error('❌ Error resetting user stats:', error);
    res.status(500).json({ error: 'Failed to reset user statistics' });
  }
}

// Helper function to format time ago
function formatTimeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  
  const intervals = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60
  };

  for (const [unit, secondsInUnit] of Object.entries(intervals)) {
    const interval = Math.floor(seconds / secondsInUnit);
    if (interval >= 1) {
      return `${interval} ${unit}${interval === 1 ? '' : 's'} ago`;
    }
  }

  return 'Just now';
}
