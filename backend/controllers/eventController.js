import Event from '../models/Event.js'
import User from '../models/User.js'
import Registration from '../models/Registration.js'
import Attendance from '../models/Attendance.js'
import QRCode from '../models/QRCode.js'
import { createNotification } from './notificationController.js'

export async function listEvents(req, res) {
  try {
    const currentDate = new Date();
    const user = req.user; // Get authenticated user
    
    let query = {
      dateEnd: { $gte: currentDate }
    };

    // Role-based visibility logic
    if (user && user.userType === 'organizer') {
      // Organizers can see Draft events assigned to them + Published events they manage
      query.$or = [
        // Events assigned to this specific organizer (including Draft)
        { 'assignedOrganizers.organizerId': user._id },
        // Legacy: events created by this organizer
        { organizer: user._id },
        // Events visible to all organizers (legacy)
        { visibleToAllOrganizers: true }
      ];
      
      console.log(`🔍 Organizer ${user.username} viewing events - filtering by assignments`);
    } else if (user && (user.userType === 'volunteer' || user.role === 'Volunteer')) {
      // Volunteers can ONLY see Published events
      query.status = { $in: ['Published', 'Ongoing', 'active'] };
      
      console.log(`👥 Volunteer ${user.username || user.name} viewing events - showing only Published`);
    } else if (user && (user.userType === 'ngo' || user.role === 'NGO')) {
      // NGO can see all their created events (Draft + Published)
      query.createdBy = user._id;
      
      console.log(`🏢 NGO viewing events - showing all created events`);
    } else {
      // Default: only show Published events for unauthenticated users
      query.status = { $in: ['Published', 'Ongoing', 'active'] };
    }
    
    const events = await Event.find(query)
      .populate('organizer', 'name organizationName ngoName email profilePhoto')
      .populate('createdBy', 'name organizationName')
      .populate('assignedOrganizers.organizerId', 'name username organizationName')
      .sort({ dateStart: 1 })
      .limit(200);
    
    // For organizers, enrich with their specific assignment details
    let enrichedEvents = events;
    if (user && user.userType === 'organizer') {
      enrichedEvents = events.map(event => {
        const assignment = event.assignedOrganizers?.find(
          assign => assign.organizerId?._id?.toString() === user._id.toString()
        );
        
        return {
          ...event.toObject(),
          myAssignment: assignment || null,
          isAssignedToMe: !!assignment
        };
      });
    }
    
    res.json({ events: enrichedEvents });
  } catch (error) {
    console.error('Error listing events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
}

export async function getEvent(req, res) {
  const ev = await Event.findById(req.params.id)
  if (!ev) return res.status(404).json({ error: 'Not found' })
  res.json({ event: ev })
}

export async function getMyEvents(req, res) {
  try {
    const organizerId = req.userId
    const events = await Event.find({ organizer: organizerId })
      .sort({ dateStart: -1 })
      .lean()
    
    // Enrich events with registration and attendance stats
    const enrichedEvents = await Promise.all(events.map(async (event) => {
      const registrations = await Registration.find({ event: event._id })
      const attendances = await Attendance.find({ event: event._id })
      
      const registeredVolunteers = registrations.filter(r => r.status === 'approved').length
      const pendingRegistrations = registrations.filter(r => r.status === 'pending').length
      const attendedVolunteers = attendances.length
      
      return {
        ...event,
        registeredVolunteers,
        pendingRegistrations,
        attendedVolunteers
      }
    }))
    
    res.json({ events: enrichedEvents })
  } catch (error) {
    console.error('Error fetching my events:', error)
    res.status(500).json({ error: 'Server error' })
  }
}

// Get event details for a registered volunteer (combines Event, Registration, and Attendance data)
export async function getRegisteredEventDetails(req, res) {
  try {
    const { eventId } = req.params
    const volunteerId = req.userId

    // Fetch event details
    const event = await Event.findById(eventId)
      .populate('organizer', 'name organizationName ngoName email profilePhoto')
      .lean()

    if (!event) {
      return res.status(404).json({ error: 'Event not found' })
    }

    // Fetch volunteer's registration for this event
    const registration = await Registration.findOne({ 
      event: eventId, 
      user: volunteerId 
    }).lean()

    if (!registration) {
      return res.status(403).json({ error: 'You are not registered for this event' })
    }

    // Fetch volunteer's attendance record for this event
    const attendance = await Attendance.findOne({
      event: eventId,
      volunteer: volunteerId
    }).lean()

    // Calculate estimated hours
    let estimatedHours = 0
    let actualHours = 0
    
    if (event.dateStart && event.dateEnd) {
      const start = new Date(event.dateStart)
      const end = new Date(event.dateEnd)
      estimatedHours = Math.round((end - start) / (1000 * 60 * 60) * 10) / 10
    }

    if (attendance && attendance.checkInTime && attendance.checkOutTime) {
      const checkIn = new Date(attendance.checkInTime)
      const checkOut = new Date(attendance.checkOutTime)
      actualHours = Math.round((checkOut - checkIn) / (1000 * 60 * 60) * 10) / 10
    }

    // Combine all data
    const eventDetails = {
      event,
      registration: {
        status: registration.status,
        registeredAt: registration.createdAt,
        approvedAt: registration.approvedAt,
        notes: registration.notes
      },
      attendance: attendance ? {
        checkInTime: attendance.checkInTime,
        checkOutTime: attendance.checkOutTime,
        status: attendance.status,
        hoursLogged: actualHours
      } : null,
      estimatedHours,
      canCancel: registration.status === 'pending' || (registration.status === 'approved' && new Date(event.dateStart) > new Date())
    }

    res.json(eventDetails)
  } catch (error) {
    console.error('Error fetching registered event details:', error)
    res.status(500).json({ error: 'Server error' })
  }
}

export async function createEvent(req, res) {
  try {
    const { 
      title, 
      description,
      eventType, 
      category, 
      location, 
      address,
      dateStart, 
      dateEnd, 
      capacity,
      requiredSkills,
      tags,
      status
    } = req.body;
    
    // Get organizer from authenticated user
    const userId = req.userId;
    
    // Validate required fields
    if (!title || !location || !dateStart || !capacity) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Validate eventType
    if (!eventType || !['Regular Event', 'Skilled Event'].includes(eventType)) {
      return res.status(400).json({ error: 'Event Type must be either "Regular Event" or "Skilled Event"' });
    }
    
    // Create event with all fields
    const eventData = {
      title,
      description: description || 'Event description coming soon',
      eventType: eventType,
      category: category || 'Community Service',
      location,
      address: address || location,
      dateStart,
      dateEnd: dateEnd || dateStart,
      capacity: parseInt(capacity),
      organizer: userId,  // Initially set to creator
      createdBy: userId,  // Track who created it (NGO or Organizer)
      requiredSkills: requiredSkills || [],
      tags: tags || [],
      status: status || 'Published',
      registeredCount: 0,
      attendedCount: 0
    };
    
    const ev = await Event.create(eventData);
    console.log('✅ Event created:', ev.title, '| Type:', ev.eventType, '| Status:', ev.status);
    console.log('ℹ️  QR codes will be generated automatically at the appropriate time');
    
    // Create notifications for volunteers ONLY if status is Published
    if (ev.status === 'Published') {
      try {
        const volunteers = await User.find({ 
          $or: [{ role: 'Volunteer' }, { userType: 'volunteer' }] 
        }).select('_id');
        const notificationPromises = volunteers.map(volunteer => 
          createNotification({
            recipientId: volunteer._id,
            type: 'NEW_EVENT',
            title: '🎉 New Event Available',
            content: `A new event "${ev.title}" has been organized. Check it out!`,
            relatedEventId: ev._id
          })
        );
        await Promise.all(notificationPromises);
        console.log(`✅ Created notifications for ${volunteers.length} volunteers`);
      } catch (notifError) {
        console.error('⚠️  Failed to create notifications:', notifError);
        // Continue even if notification fails
      }
    } else {
      console.log(`ℹ️  Event is in ${ev.status} status - no volunteer notifications sent`);
    }
    
    res.json({ event: ev, message: 'Event created successfully', _id: ev._id });
  } catch (err) {
    console.error('❌ Error creating event:', err);
    res.status(500).json({ error: 'Server error', message: err.message });
  }
}

// Get volunteers for a specific event
export async function getEventVolunteers(req, res) {
  try {
    const { eventId } = req.params
    const organizerId = req.userId

    // Verify the event belongs to the organizer
    const event = await Event.findOne({ _id: eventId, organizer: organizerId })
    if (!event) {
      return res.status(403).json({ error: 'Event not found or unauthorized' })
    }

    // Get all registrations for this event
    const registrations = await Registration.find({ event: eventId })
      .populate('user', 'name email phone registrationNumber profilePhoto department currentYear totalHours eventsAttended skills interests')
      .sort({ createdAt: -1 })
      .lean()

    // Get attendance records
    const attendances = await Attendance.find({ event: eventId }).lean()
    const attendanceMap = {}
    attendances.forEach(att => {
      attendanceMap[att.user.toString()] = {
        checkedInAt: att.checkedInAt,
        checkedOutAt: att.checkedOutAt,
        hoursContributed: att.hoursContributed,
        verified: att.verified
      }
    })

    // Combine registration and attendance data
    const volunteers = registrations.map(reg => {
      const userId = reg.user._id.toString()
      const attendance = attendanceMap[userId] || null
      
      return {
        _id: reg.user._id,
        name: reg.user.name,
        email: reg.user.email,
        phone: reg.user.phone,
        registrationNumber: reg.user.registrationNumber,
        profilePhoto: reg.user.profilePhoto,
        department: reg.user.department,
        currentYear: reg.user.currentYear,
        totalHours: reg.user.totalHours,
        eventsAttended: reg.user.eventsAttended,
        skills: reg.user.skills,
        interests: reg.user.interests,
        status: reg.status,
        roleAssigned: reg.roleAssigned,
        registeredAt: reg.registeredAt,
        approvedAt: reg.approvedAt,
        attended: !!attendance,
        checkedInAt: attendance?.checkedInAt,
        checkedOutAt: attendance?.checkedOutAt,
        hoursContributed: attendance?.hoursContributed || 0,
        attendanceVerified: attendance?.verified || false
      }
    })

    res.json({ volunteers })
  } catch (error) {
    console.error('Error fetching event volunteers:', error)
    res.status(500).json({ error: 'Server error' })
  }
}

// Approve volunteer registration
export async function approveVolunteer(req, res) {
  try {
    const { eventId, volunteerId } = req.params
    const organizerId = req.userId

    // Verify the event belongs to the organizer
    const event = await Event.findOne({ _id: eventId, organizer: organizerId })
    if (!event) {
      return res.status(403).json({ error: 'Event not found or unauthorized' })
    }

    // Find the registration
    const registration = await Registration.findOne({ 
      event: eventId, 
      user: volunteerId 
    })

    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' })
    }

    // Check if already approved to avoid double counting
    const wasAlreadyApproved = registration.status === 'approved'

    // Update registration status
    registration.status = 'approved'
    registration.approvedAt = new Date()
    registration.approvedBy = organizerId
    await registration.save()

    // Increment event's registeredCount only if not already approved
    if (!wasAlreadyApproved) {
      event.registeredCount = (event.registeredCount || 0) + 1
      await event.save()
      console.log(`✅ Event registeredCount updated: ${event.registeredCount}`)
    }

    // Create notification for volunteer
    await createNotification({
      recipientId: volunteerId,
      type: 'REGISTRATION_APPROVED',
      title: '✅ Registration Approved',
      content: `Your registration for "${event.title}" has been approved!`,
      relatedEventId: eventId
    })

    res.json({ 
      message: 'Volunteer approved successfully', 
      registration,
      event: {
        _id: event._id,
        registeredCount: event.registeredCount
      }
    })
  } catch (error) {
    console.error('Error approving volunteer:', error)
    res.status(500).json({ error: 'Server error' })
  }
}

// Reject volunteer registration
export async function rejectVolunteer(req, res) {
  try {
    const { eventId, volunteerId } = req.params
    const organizerId = req.userId

    // Verify the event belongs to the organizer
    const event = await Event.findOne({ _id: eventId, organizer: organizerId })
    if (!event) {
      return res.status(403).json({ error: 'Event not found or unauthorized' })
    }

    // Find the registration
    const registration = await Registration.findOne({ 
      event: eventId, 
      user: volunteerId 
    })

    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' })
    }

    // Check if was previously approved to decrement count
    const wasApproved = registration.status === 'approved'

    // Update registration status
    registration.status = 'rejected'
    await registration.save()

    // Decrement event's registeredCount if was approved
    if (wasApproved && event.registeredCount > 0) {
      event.registeredCount = event.registeredCount - 1
      await event.save()
      console.log(`✅ Event registeredCount updated: ${event.registeredCount}`)
    }

    // Create notification for volunteer
    await createNotification({
      recipientId: volunteerId,
      type: 'REGISTRATION_REJECTED',
      title: '❌ Registration Not Approved',
      content: `Your registration for "${event.title}" was not approved.`,
      relatedEventId: eventId
    })

    res.json({ 
      message: 'Volunteer registration rejected', 
      registration,
      event: {
        _id: event._id,
        registeredCount: event.registeredCount
      }
    })
  } catch (error) {
    console.error('Error rejecting volunteer:', error)
    res.status(500).json({ error: 'Server error' })
  }
}

// Manually mark attendance (for organizers)
export async function markAttendance(req, res) {
  try {
    const { eventId, volunteerId } = req.params
    const { attended } = req.body
    const organizerId = req.userId

    // Verify the event belongs to the organizer
    const event = await Event.findOne({ _id: eventId, organizer: organizerId })
    if (!event) {
      return res.status(403).json({ error: 'Event not found or unauthorized' })
    }

    // Verify registration is approved
    const registration = await Registration.findOne({ 
      event: eventId, 
      user: volunteerId,
      status: 'approved'
    })

    if (!registration) {
      return res.status(400).json({ error: 'Volunteer must be approved first' })
    }

    if (attended) {
      // Create or update attendance record
      let attendance = await Attendance.findOne({ event: eventId, user: volunteerId })
      
      if (!attendance) {
        // Create new attendance record
        attendance = await Attendance.create({
          event: eventId,
          user: volunteerId,
          registration: registration._id,
          checkedInAt: new Date(event.dateStart),
          checkedOutAt: new Date(event.dateEnd),
          checkInMethod: 'manual',
          verified: true,
          verifiedBy: organizerId
        })

        // Update volunteer's total hours and events attended
        const hours = attendance.hoursContributed || 0
        await User.findByIdAndUpdate(volunteerId, {
          $inc: { totalHours: hours },
          $addToSet: { eventsAttended: eventId }
        })

        // Create notification
        await createNotification({
          recipientId: volunteerId,
          type: 'ATTENDANCE_VERIFIED',
          title: '✅ Attendance Verified',
          content: `Your attendance for "${event.title}" has been verified. ${hours} hours added!`,
          relatedEventId: eventId
        })
      } else {
        // Update existing attendance
        attendance.verified = true
        attendance.verifiedBy = organizerId
        await attendance.save()
      }

      res.json({ message: 'Attendance marked successfully', attendance })
    } else {
      // Remove attendance if exists
      await Attendance.findOneAndDelete({ event: eventId, user: volunteerId })
      
      res.json({ message: 'Attendance unmarked' })
    }
  } catch (error) {
    console.error('Error marking attendance:', error)
    res.status(500).json({ error: 'Server error' })
  }
}

// Utility function to sync registeredCount for all events
export async function syncEventCounts(req, res) {
  try {
    const events = await Event.find({})
    let updated = 0

    for (const event of events) {
      // Count approved registrations
      const approvedCount = await Registration.countDocuments({
        event: event._id,
        status: 'approved'
      })

      // Update if different
      if (event.registeredCount !== approvedCount) {
        event.registeredCount = approvedCount
        await event.save()
        updated++
        console.log(`Updated ${event.title}: ${approvedCount} registered`)
      }
    }

    res.json({ 
      message: `Synced ${updated} events`, 
      totalEvents: events.length,
      updated 
    })
  } catch (error) {
    console.error('Error syncing event counts:', error)
    res.status(500).json({ error: 'Server error' })
  }
}

// Publish event to volunteers (change status from Draft to Published)
export async function publishEventToVolunteers(req, res) {
  try {
    const { id } = req.params;
    const userId = req.userId;
    
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    // Check if user is the assigned organizer or creator
    const isAssignedOrganizer = event.assignedOrganizers?.some(
      assign => assign.organizerId.toString() === userId.toString()
    );
    const isCreator = event.createdBy?.toString() === userId.toString();
    const isOrganizer = event.organizer?.toString() === userId.toString();
    
    if (!isAssignedOrganizer && !isCreator && !isOrganizer) {
      return res.status(403).json({ error: 'Not authorized to publish this event' });
    }
    
    // Update status to Published
    event.status = 'Published';
    await event.save();
    
    console.log(`📢 Event "${event.title}" published to volunteers by user ${userId}`);
    
    // Send notifications to all volunteers
    try {
      const volunteers = await User.find({ 
        $or: [{ role: 'Volunteer' }, { userType: 'volunteer' }] 
      }).select('_id');
      
      const notificationPromises = volunteers.map(volunteer => 
        createNotification({
          recipientId: volunteer._id,
          type: 'NEW_EVENT',
          title: '🎉 New Event Available',
          content: `A new event "${event.title}" has been organized. Check it out!`,
          relatedEventId: event._id
        })
      );
      
      await Promise.all(notificationPromises);
      console.log(`✅ Sent notifications to ${volunteers.length} volunteers`);
    } catch (notifError) {
      console.error('⚠️  Failed to send notifications:', notifError);
    }
    
    res.json({ 
      success: true, 
      message: 'Event published to volunteers successfully',
      event 
    });
  } catch (error) {
    console.error('Error publishing event:', error);
    res.status(500).json({ error: 'Server error' });
  }
}
