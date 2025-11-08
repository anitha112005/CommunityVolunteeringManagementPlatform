import Registration from '../models/Registration.js';
import Event from '../models/Event.js';
import User from '../models/User.js';
import Attendance from '../models/Attendance.js';
import { 
  createRegistrationNotification, 
  createApprovalNotification, 
  createRejectionNotification 
} from './notificationController.js';

// Volunteer registers for an event
export async function registerForEvent(req, res) {
  try {
    const { eventId } = req.params;
    const userId = req.userId;
    const { notes } = req.body;

    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if already registered
    const existingRegistration = await Registration.findOne({ 
      event: eventId, 
      user: userId 
    });
    
    if (existingRegistration) {
      return res.status(400).json({ 
        error: 'Already registered', 
        status: existingRegistration.status 
      });
    }

    // Check capacity
    if (event.registeredCount >= event.capacity) {
      return res.status(400).json({ error: 'Event is full' });
    }

    // Create registration
    const registration = await Registration.create({
      event: eventId,
      user: userId,
      notes: notes || '',
      status: 'pending'
    });

    // 🔔 Create notification for the organizer
    try {
      await createRegistrationNotification(userId, eventId, event.organizer);
      console.log('✅ Notification sent to organizer');
    } catch (notifError) {
      console.error('⚠️  Failed to create notification:', notifError);
      // Continue even if notification fails
    }

    console.log('✅ Registration created:', registration._id);
    
    res.json({ 
      registration, 
      message: 'Registration request sent to organizer for approval' 
    });
  } catch (err) {
    console.error('❌ Error registering for event:', err);
    res.status(500).json({ error: 'Server error', message: err.message });
  }
}

// Get all registrations for a user
export async function getMyRegistrations(req, res) {
  try {
    const userId = req.userId;
    
    const registrations = await Registration.find({ user: userId })
      .populate('event')
      .sort({ registeredAt: -1 });
    
    // Get attendance data for each registration
    const registrationsWithAttendance = await Promise.all(
      registrations.map(async (reg) => {
        const attendance = await Attendance.findOne({
          event: reg.event._id,
          user: userId  // Changed from 'volunteer' to 'user'
        });
        
        return {
          ...reg.toObject(),
          attendance: attendance ? {
            checkInTime: attendance.checkInTime,
            checkOutTime: attendance.checkOutTime,
            hoursLogged: attendance.hoursLogged || 0,
            attendancePercentage: attendance.attendancePercentage || 0,
            status: attendance.status,
            hasCheckedIn: !!attendance.checkInTime,
            hasCheckedOut: !!attendance.checkOutTime,
            rewardsAwarded: attendance.rewardsAwarded || false,
            pointsAwarded: attendance.pointsAwarded || 0,
            badgesAwarded: attendance.badgesAwarded || []
          } : null
        };
      })
    );
    
    res.json({ registrations: registrationsWithAttendance });
  } catch (err) {
    console.error('❌ Error fetching registrations:', err);
    res.status(500).json({ error: 'Server error', message: err.message });
  }
}

// Get all registrations for an event (Organizer only)
export async function getEventRegistrations(req, res) {
  try {
    const { eventId } = req.params;
    const userId = req.userId;

    // Check if event exists and user is the organizer
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.organizer.toString() !== userId) {
      return res.status(403).json({ error: 'Not authorized to view registrations' });
    }

    const registrations = await Registration.find({ event: eventId })
      .populate('user', 'name email role')
      .sort({ registeredAt: -1 });
    
    // Get attendance data for each registration
    const registrationsWithAttendance = await Promise.all(
      registrations.map(async (reg) => {
        const attendance = await Attendance.findOne({
          event: eventId,
          user: reg.user._id  // Changed from 'volunteer' to 'user'
        });
        
        return {
          ...reg.toObject(),
          attendance: attendance ? {
            checkInTime: attendance.checkInTime,
            checkOutTime: attendance.checkOutTime,
            hoursLogged: attendance.hoursLogged || 0,
            attendancePercentage: attendance.attendancePercentage || 0,
            status: attendance.status,
            hasCheckedIn: !!attendance.checkInTime,
            hasCheckedOut: !!attendance.checkOutTime,
            rewardsAwarded: attendance.rewardsAwarded || false,
            pointsAwarded: attendance.pointsAwarded || 0,
            badgesAwarded: attendance.badgesAwarded || []
          } : null
        };
      })
    );
    
    res.json({ registrations: registrationsWithAttendance });
  } catch (err) {
    console.error('❌ Error fetching event registrations:', err);
    res.status(500).json({ error: 'Server error', message: err.message });
  }
}

// Organizer approves/rejects a registration
export async function updateRegistrationStatus(req, res) {
  try {
    const { registrationId } = req.params;
    const { status } = req.body;
    const userId = req.userId;

    // Validate status
    if (!['approved', 'rejected', 'waitlisted'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Get registration with event details
    const registration = await Registration.findById(registrationId).populate('event');
    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    // Check if user is the organizer
    if (registration.event.organizer.toString() !== userId) {
      return res.status(403).json({ error: 'Not authorized to update this registration' });
    }

    // Update registration
    registration.status = status;
    registration.approvedAt = status === 'approved' ? new Date() : null;
    registration.approvedBy = status === 'approved' ? userId : null;
    await registration.save();

    // Update event registered count if approved
    if (status === 'approved') {
      await Event.findByIdAndUpdate(registration.event._id, {
        $inc: { registeredCount: 1 }
      });
    }

    // 🔔 Create notification for the volunteer
    try {
      if (status === 'approved') {
        await createApprovalNotification(
          registration.user, 
          registration.event._id, 
          userId,
          registration._id
        );
        console.log('✅ Approval notification sent to volunteer');
      } else if (status === 'rejected') {
        await createRejectionNotification(
          registration.user,
          registration.event._id,
          userId,
          registration._id
        );
        console.log('✅ Rejection notification sent to volunteer');
      }
    } catch (notifError) {
      console.error('⚠️  Failed to create notification:', notifError);
      // Continue even if notification fails
    }

    console.log(`✅ Registration ${status}:`, registrationId);
    
    res.json({ 
      registration, 
      message: `Registration ${status} successfully` 
    });
  } catch (err) {
    console.error('❌ Error updating registration:', err);
    res.status(500).json({ error: 'Server error', message: err.message });
  }
}

// Cancel registration (User can cancel their own)
export async function cancelRegistration(req, res) {
  try {
    const { registrationId } = req.params;
    const userId = req.userId;

    const registration = await Registration.findById(registrationId).populate('event');
    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    // Check if user owns this registration
    if (registration.user.toString() !== userId) {
      return res.status(403).json({ error: 'Not authorized to cancel this registration' });
    }

    // Update status
    const oldStatus = registration.status;
    registration.status = 'cancelled';
    await registration.save();

    // Decrease registered count if it was approved
    if (oldStatus === 'approved') {
      await Event.findByIdAndUpdate(registration.event._id, {
        $inc: { registeredCount: -1 }
      });
    }

    console.log('✅ Registration cancelled:', registrationId);
    
    res.json({ 
      registration, 
      message: 'Registration cancelled successfully' 
    });
  } catch (err) {
    console.error('❌ Error cancelling registration:', err);
    res.status(500).json({ error: 'Server error', message: err.message });
  }
}
