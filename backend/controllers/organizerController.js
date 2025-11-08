import Event from '../models/Event.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

// Get all events assigned to the logged-in organizer
export const getAssignedEvents = async (req, res) => {
  try {
    const organizerId = req.user.userId;

    // Find all events where this organizer is assigned
    const assignedEvents = await Event.find({
      'assignedOrganizers.organizerId': organizerId
    })
      .populate('createdBy', 'name organizationName')
      .sort({ eventDate: 1 })
      .lean();

    // Format the response to include assignment details
    const formattedEvents = assignedEvents.map(event => {
      const assignment = event.assignedOrganizers.find(
        a => a.organizerId.toString() === organizerId
      );

      return {
        ...event,
        assignmentStatus: assignment.status,
        assignedAt: assignment.assignedAt,
        respondedAt: assignment.respondedAt,
        assignedVolunteers: assignment.assignedVolunteers,
        assignedLocation: assignment.assignedLocation,
        specificResponsibilities: assignment.specificResponsibilities,
        assignmentNotes: assignment.notes
      };
    });

    // Categorize events by status
    const pending = formattedEvents.filter(e => e.assignmentStatus === 'pending');
    const accepted = formattedEvents.filter(e => e.assignmentStatus === 'accepted');
    const rejected = formattedEvents.filter(e => e.assignmentStatus === 'rejected');
    const completed = formattedEvents.filter(e => e.assignmentStatus === 'completed');

    res.json({
      success: true,
      data: {
        all: formattedEvents,
        pending,
        accepted,
        rejected,
        completed,
        counts: {
          total: formattedEvents.length,
          pending: pending.length,
          accepted: accepted.length,
          rejected: rejected.length,
          completed: completed.length
        }
      }
    });
  } catch (error) {
    console.error('Error fetching assigned events:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch assigned events', error: error.message });
  }
};

// Respond to an event assignment (accept/reject)
export const respondToAssignment = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { response, reason } = req.body; // response: 'accept' or 'reject'
    const organizerId = req.user.userId;

    if (!['accept', 'reject'].includes(response)) {
      return res.status(400).json({ success: false, message: 'Invalid response. Use "accept" or "reject".' });
    }

    // Find the event
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    // Find the assignment
    const assignment = event.assignedOrganizers.find(
      a => a.organizerId.toString() === organizerId
    );

    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    if (assignment.status !== 'pending') {
      return res.status(400).json({ success: false, message: `Assignment already ${assignment.status}` });
    }

    // Update assignment status
    assignment.status = response === 'accept' ? 'accepted' : 'rejected';
    assignment.respondedAt = new Date();
    if (reason) {
      assignment.notes = (assignment.notes || '') + `\nResponse: ${reason}`;
    }

    await event.save();

    // Update organizer's workload
    if (response === 'accept') {
      await User.findByIdAndUpdate(organizerId, { $inc: { currentWorkload: 1 } });
    }

    // Create notification for NGO
    await Notification.create({
      userId: event.createdBy,
      title: `Event Assignment ${response === 'accept' ? 'Accepted' : 'Rejected'}`,
      message: `An organizer has ${response === 'accept' ? 'accepted' : 'rejected'} the assignment for "${event.eventName}"${reason ? ': ' + reason : ''}`,
      type: response === 'accept' ? 'success' : 'warning',
      relatedId: eventId,
      relatedModel: 'Event'
    });

    res.json({
      success: true,
      message: `Assignment ${response === 'accept' ? 'accepted' : 'rejected'} successfully`,
      data: {
        eventId,
        status: assignment.status,
        respondedAt: assignment.respondedAt
      }
    });
  } catch (error) {
    console.error('Error responding to assignment:', error);
    res.status(500).json({ success: false, message: 'Failed to respond to assignment', error: error.message });
  }
};

// Update organizer profile (skills, expertise, etc.)
export const updateOrganizerProfile = async (req, res) => {
  try {
    const organizerId = req.user.userId;
    const {
      expertise,
      organizerSkills,
      operatingAreas,
      maxDistance,
      capacity,
      availability
    } = req.body;

    const updateData = {};
    if (expertise !== undefined) updateData.expertise = expertise;
    if (organizerSkills !== undefined) updateData.organizerSkills = organizerSkills;
    if (operatingAreas !== undefined) updateData.operatingAreas = operatingAreas;
    if (maxDistance !== undefined) updateData.maxDistance = maxDistance;
    if (capacity !== undefined) updateData.capacity = capacity;
    if (availability !== undefined) updateData.availability = availability;

    const updatedUser = await User.findByIdAndUpdate(
      organizerId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser
    });
  } catch (error) {
    console.error('Error updating organizer profile:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile', error: error.message });
  }
};
