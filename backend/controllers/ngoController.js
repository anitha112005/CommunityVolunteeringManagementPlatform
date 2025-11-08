import User from '../models/User.js'
import Event from '../models/Event.js'
import Notification from '../models/Notification.js'

// Get all volunteers grouped by year
export async function getVolunteersByYear(req, res) {
  try {
    const volunteers = await User.find({ role: 'Volunteer' })
      .select('name email registrationNumber currentYear department profilePhoto totalHours eventsAttended')
      .sort({ currentYear: -1, name: 1 })

    // Group by year
    const volunteersByYear = volunteers.reduce((acc, volunteer) => {
      const year = volunteer.currentYear || 1
      if (!acc[year]) {
        acc[year] = []
      }
      acc[year].push(volunteer)
      return acc
    }, {})

    res.json({ volunteersByYear, total: volunteers.length })
  } catch (error) {
    console.error('Error fetching volunteers by year:', error)
    res.status(500).json({ error: 'Failed to fetch volunteers' })
  }
}

// Get all organizers grouped by year
export async function getOrganizersByYear(req, res) {
  try {
    const organizers = await User.find({ role: 'Organizer' })
      .select('name email registrationNumber currentYear organizationName department profilePhoto eventsCreated eventsManaged')
      .sort({ currentYear: -1, name: 1 })

    // Group by year
    const organizersByYear = organizers.reduce((acc, organizer) => {
      const year = organizer.currentYear || 1
      if (!acc[year]) {
        acc[year] = []
      }
      acc[year].push(organizer)
      return acc
    }, {})

    res.json({ organizersByYear, total: organizers.length })
  } catch (error) {
    console.error('Error fetching organizers by year:', error)
    res.status(500).json({ error: 'Failed to fetch organizers' })
  }
}

// Get all users (volunteers + organizers) statistics
export async function getUserStatistics(req, res) {
  try {
    const volunteerCount = await User.countDocuments({ role: 'Volunteer' })
    const organizerCount = await User.countDocuments({ role: 'Organizer' })
    const ngoCount = await User.countDocuments({ role: 'NGO' })

    // Count by year
    const volunteersByYear = await User.aggregate([
      { $match: { role: 'Volunteer' } },
      { $group: { _id: '$currentYear', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ])

    const organizersByYear = await User.aggregate([
      { $match: { role: 'Organizer' } },
      { $group: { _id: '$currentYear', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ])

    res.json({
      volunteerCount,
      organizerCount,
      ngoCount,
      volunteersByYear,
      organizersByYear
    })
  } catch (error) {
    console.error('Error fetching user statistics:', error)
    res.status(500).json({ error: 'Failed to fetch statistics' })
  }
}

// Upload event pictures
export async function uploadEventPictures(req, res) {
  try {
    const { eventId, pictures, caption } = req.body
    const userId = req.user.id

    // Verify user is NGO
    const user = await User.findById(userId)
    if (user.role !== 'NGO') {
      return res.status(403).json({ error: 'Only NGOs can upload event pictures' })
    }

    // Verify event exists
    const event = await Event.findById(eventId)
    if (!event) {
      return res.status(404).json({ error: 'Event not found' })
    }

    // Add pictures to event
    if (!event.gallery) {
      event.gallery = []
    }

    const newPictures = pictures.map(pic => ({
      url: pic,
      caption: caption || '',
      uploadedBy: userId,
      uploadedAt: new Date()
    }))

    event.gallery.push(...newPictures)
    await event.save()

    res.json({ 
      message: 'Pictures uploaded successfully',
      gallery: event.gallery
    })
  } catch (error) {
    console.error('Error uploading pictures:', error)
    res.status(500).json({ error: 'Failed to upload pictures' })
  }
}

// Get recent event pictures
export async function getRecentEventPictures(req, res) {
  try {
    const { limit = 20 } = req.query

    const events = await Event.find({ 
      gallery: { $exists: true, $ne: [] } 
    })
      .select('title gallery dateStart location')
      .sort({ 'gallery.uploadedAt': -1 })
      .limit(parseInt(limit))
      .populate('organizer', 'name organizationName')

    // Flatten gallery items with event info
    const pictures = []
    events.forEach(event => {
      if (event.gallery && event.gallery.length > 0) {
        event.gallery.forEach(pic => {
          pictures.push({
            ...pic.toObject(),
            eventId: event._id,
            eventTitle: event.title,
            eventDate: event.dateStart,
            eventLocation: event.location,
            organizer: event.organizer
          })
        })
      }
    })

    // Sort by upload date and limit
    pictures.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))
    const recentPictures = pictures.slice(0, parseInt(limit))

    res.json({ pictures: recentPictures, total: pictures.length })
  } catch (error) {
    console.error('Error fetching recent pictures:', error)
    res.status(500).json({ error: 'Failed to fetch pictures' })
  }
}

// Get NGO Dashboard data
export async function getNGODashboard(req, res) {
  try {
    const userId = req.userId;

    // Get NGO's events
    const myEvents = await Event.find({ organizer: userId })
      .populate('organizer', 'name organizationName')
      .sort({ dateStart: -1 })
      .lean();

    // Get total volunteers and organizers count
    const totalVolunteers = await User.countDocuments({ role: 'Volunteer' });
    const totalOrganizers = await User.countDocuments({ role: 'Organizer' });

    // Calculate stats
    const opportunitiesPosted = myEvents.length;
    const activeEvents = myEvents.filter(e => e.status === 'Upcoming' || e.status === 'Ongoing').length;
    const completedEvents = myEvents.filter(e => e.status === 'Completed').length;

    res.json({
      myEvents,
      opportunitiesPosted,
      totalVolunteers,
      totalOrganizers,
      activeEvents,
      completedEvents
    });
  } catch (error) {
    console.error('Error fetching NGO dashboard:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
}

// Get all volunteers
export async function getAllVolunteers(req, res) {
  try {
    const volunteers = await User.find({ role: 'Volunteer' })
      .select('name email registrationNumber currentYear department profilePhoto totalHours eventsAttended volunteerRating badges')
      .sort({ name: 1 })
      .lean();

    res.json({ volunteers, total: volunteers.length });
  } catch (error) {
    console.error('Error fetching volunteers:', error);
    res.status(500).json({ error: 'Failed to fetch volunteers' });
  }
}

// Get all organizers
export async function getAllOrganizers(req, res) {
  try {
    console.log('📋 Fetching ALL organizers for NGO...');
    
    // Get ALL organizers regardless of workload or availability
    const organizers = await User.find({ 
      $or: [
        { role: 'Organizer' },      // Legacy field
        { userType: 'organizer' }   // New field
      ]
    })
      .select('name email username organizationName organizationType department profilePhoto phone address description eventsCreated eventsManaged primaryOrganizerType organizerSubtypes expertise organizerSkills capacity currentWorkload performance operatingAreas maxDistance availability')
      .sort({ organizationName: 1, name: 1 })
      .lean();

    // Add display fields for frontend
    const enrichedOrganizers = organizers.map(org => ({
      ...org,
      displayUsername: org.username || org.email?.split('@')[0] || org.name,
      displayName: org.organizationName || org.name,
      workloadPercentage: org.capacity > 0 ? Math.round((org.currentWorkload / org.capacity) * 100) : 0,
      availableSlots: Math.max(0, (org.capacity || 10) - (org.currentWorkload || 0))
    }));

    console.log(`✅ Found ${enrichedOrganizers.length} organizers`);
    enrichedOrganizers.forEach(org => {
      console.log(`   - ${org.displayName} (@${org.displayUsername}) - ${org.primaryOrganizerType || 'General'}`);
    });

    res.json({ organizers: enrichedOrganizers, total: enrichedOrganizers.length });
  } catch (error) {
    console.error('❌ Error fetching organizers:', error);
    res.status(500).json({ error: 'Failed to fetch organizers' });
  }
}

// Smart assignment algorithm: Suggest best organizers for an event
export async function suggestOrganizersForEvent(req, res) {
  try {
    const { eventData } = req.body;
    const { expertise, requiredSkills, location, estimatedVolunteers, eventType } = eventData;

    console.log('🎯 Generating recommendations for:', { expertise, location, eventType });

    // Map event category to organizer type
    const categoryToType = {
      'Education': 'education',
      'Healthcare': 'healthcare',
      'Health': 'healthcare',
      'Environment': 'environmental',
      'Disaster Relief': 'disaster_relief',
      'Community Service': 'community_service',
      'Clean-up': 'environmental',
      'Other': null
    };

    const targetType = categoryToType[expertise] || null;

    // Get ALL organizers (removed workload filter)
    const query = { 
      $or: [
        { role: 'Organizer' },
        { userType: 'organizer' }
      ]
    };

    const organizers = await User.find(query)
      .select('name username organizationName primaryOrganizerType organizerSubtypes expertise organizerSkills capacity currentWorkload performance operatingAreas maxDistance availability')
      .lean();

    console.log(`📊 Evaluating ${organizers.length} organizers...`);

    // Score each organizer
    const scoredOrganizers = organizers.map(organizer => {
      let score = 0;
      const reasons = [];

      // 1. Primary Type Match (40 points)
      if (targetType && organizer.primaryOrganizerType === targetType) {
        score += 40;
        const subtypeName = organizer.organizerSubtypes?.[0]?.name || organizer.primaryOrganizerType;
        reasons.push(`Specializes in ${subtypeName}`);
      } else if (organizer.expertise && expertise && organizer.expertise.toLowerCase() === expertise.toLowerCase()) {
        score += 30; // Fallback to legacy expertise
        reasons.push(`Expertise: ${expertise}`);
      } else if (organizer.primaryOrganizerType) {
        score += 10; // Increased from 5 - still include them
      } else {
        score += 5; // Include general organizers
      }

      // 2. Subtype/Specialization Match (additional 10 points)
      if (organizer.organizerSubtypes && organizer.organizerSubtypes.length > 0) {
        const subtype = organizer.organizerSubtypes[0];
        if (subtype.experienceLevel === 'expert') {
          score += 10;
          reasons.push(`Expert level: ${subtype.yearsExperience}+ years`);
        } else if (subtype.experienceLevel === 'intermediate') {
          score += 5;
        }
      }

      // 3. Skills Match (30 points)
      if (organizer.organizerSkills && organizer.organizerSkills.length > 0 && requiredSkills && requiredSkills.length > 0) {
        const matchingSkills = organizer.organizerSkills.filter(skill => 
          requiredSkills.some(reqSkill => 
            reqSkill.toLowerCase().includes(skill.toLowerCase()) ||
            skill.toLowerCase().includes(reqSkill.toLowerCase())
          )
        );
        const skillMatchPercentage = matchingSkills.length / requiredSkills.length;
        score += Math.floor(skillMatchPercentage * 30);
        if (matchingSkills.length > 0) {
          reasons.push(`Skilled in: ${matchingSkills.slice(0, 3).join(', ')}`);
        }
      }

      // 4. Location Match (20 points)
      if (organizer.operatingAreas && organizer.operatingAreas.length > 0 && location) {
        const locationMatch = organizer.operatingAreas.some(area => 
          location.toLowerCase().includes(area.toLowerCase()) ||
          area.toLowerCase().includes(location.toLowerCase())
        );
        if (locationMatch) {
          score += 20;
          reasons.push(`Operates in ${location} area`);
        } else {
          score += 5; // Some credit for having operating areas
        }
      }

      // 5. Performance Rating (10 points)
      const performanceScore = ((organizer.performance?.score || organizer.performance || 80) / 100) * 10;
      score += Math.floor(performanceScore);
      const perfValue = organizer.performance?.score || organizer.performance || 80;
      if (perfValue >= 90) {
        reasons.push(`Excellent performance: ${perfValue}%`);
      } else if (perfValue >= 75) {
        reasons.push(`Good performance: ${perfValue}%`);
      }

      // 6. Availability indication (not a filter!)
      const workloadPercentage = (organizer.currentWorkload / (organizer.capacity || 10)) * 100;
      let availabilityStatus = 'Available';
      if (workloadPercentage < 50) {
        score += 5;
        availabilityStatus = 'High availability';
        reasons.push(`${Math.floor(100 - workloadPercentage)}% available`);
      } else if (workloadPercentage < 80) {
        score += 2;
        availabilityStatus = 'Medium availability';
      } else if (workloadPercentage >= 80) {
        availabilityStatus = 'Busy (can still be selected)';
        reasons.push('Currently busy but can be assigned');
      }

      // 7. Bonus for availability setting (3 points)
      if (organizer.availability === 'high') {
        score += 3;
      } else if (organizer.availability === 'medium') {
        score += 1;
      }

      // Ensure minimum score for all organizers
      score = Math.max(score, 15); // Everyone gets at least 15 points

      // Display organizer with their specialization name
      const displayName = organizer.organizerSubtypes?.[0]?.name 
        ? `${organizer.organizationName || organizer.name} (${organizer.organizerSubtypes[0].name})`
        : organizer.organizationName || organizer.name;

      return {
        ...organizer,
        _id: organizer._id,
        organizerId: organizer._id,
        displayName,
        displayUsername: organizer.username || organizer.email?.split('@')[0] || organizer.name,
        matchScore: Math.round(score),
        matchReasons: reasons.length > 0 ? reasons : ['General organizer available'],
        workloadPercentage: Math.round(workloadPercentage),
        availableCapacity: (organizer.capacity || 10) - (organizer.currentWorkload || 0),
        availabilityStatus,
        specializationType: organizer.primaryOrganizerType || 'general',
        specialization: organizer.organizerSubtypes?.[0]?.name || 'General Organizer'
      };
    });

    // Sort by score (but still return ALL organizers)
    const sortedOrganizers = scoredOrganizers
      .sort((a, b) => b.matchScore - a.matchScore);

    // Top recommendations (high scores)
    const topOrganizers = sortedOrganizers.filter(o => o.matchScore >= 50).slice(0, 8);
    
    console.log(`✅ Generated recommendations:`);
    console.log(`   - Top matches: ${topOrganizers.length}`);
    console.log(`   - Total organizers: ${sortedOrganizers.length}`);

    res.json({ 
      success: true,
      suggestions: topOrganizers.length > 0 ? topOrganizers : sortedOrganizers.slice(0, 8), // Fallback to top 8 if no high scorers
      allOrganizers: sortedOrganizers, // Include ALL organizers
      total: sortedOrganizers.length
    });
  } catch (error) {
    console.error('❌ Error generating recommendations:', error);
    res.status(500).json({ error: 'Failed to generate recommendations' });
  }
}

// Assign organizers to event
export async function assignOrganizersToEvent(req, res) {
  try {
    const { eventId } = req.params;
    const { organizers, assignmentType, visibleToAllOrganizers } = req.body;
    const userId = req.userId;

    console.log('📋 Assignment Request:', {
      eventId,
      organizersCount: organizers?.length,
      organizersData: organizers,
      userId
    });

    // Get the event
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if user owns the event
    if (event.createdBy.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Not authorized to modify this event' });
    }

    // Prepare assignment data
    const assignedOrganizers = organizers.map(org => ({
      organizerId: org.organizerId,
      assignedAt: new Date(),
      assignedBy: userId,
      status: 'pending',
      assignedVolunteers: org.assignedVolunteers || null,
      assignedLocation: org.assignedLocation || null,
      specificResponsibilities: org.specificResponsibilities || [],
      notes: org.notes || ''
    }));

    // Update event - set the organizer field to the assigned organizer (for single assignment)
    event.assignmentType = assignmentType || 'manual';
    event.assignedOrganizers = assignedOrganizers;
    event.visibleToAllOrganizers = visibleToAllOrganizers !== undefined ? visibleToAllOrganizers : false;
    
    // If single organizer assigned, update the organizer field
    if (organizers.length === 1) {
      event.organizer = organizers[0].organizerId;
    }
    
    await event.save();

    // Get NGO details
    const ngo = await User.findById(userId).select('name ngoName');
    const ngoName = ngo?.ngoName || ngo?.name || 'NGO';

    console.log('👤 NGO Details:', { ngoName, userId });

    // Create notifications for each assigned organizer
    const notificationPromises = organizers.map(async (org, index) => {
      // Get organizer details
      const organizer = await User.findById(org.organizerId).select('name username organizationName');
      
      console.log(`📧 Creating notification ${index + 1}/${organizers.length} for:`, {
        organizerId: org.organizerId,
        organizerName: organizer?.organizationName || organizer?.name,
        username: organizer?.username
      });
      
      const notification = await Notification.create({
        recipientId: org.organizerId,
        senderId: userId,
        type: 'NEW_EVENT',
        title: '🎯 New Event Assignment',
        content: `${ngoName} has assigned you to organize "${event.title}". Location: ${event.location}. Date: ${new Date(event.dateStart).toLocaleDateString()}. Please review and respond.`,
        relatedEventId: eventId,
        isRead: false
      });

      console.log(`✅ Notification created:`, notification._id);
      return notification;
    });
    
    const createdNotifications = await Promise.all(notificationPromises);

    // Log assignment
    console.log(`\n✅ Event "${event.title}" assigned to ${organizers.length} organizer(s)`);
    organizers.forEach((org, i) => {
      console.log(`   ${i + 1}. Organizer ID: ${org.organizerId}`);
    });
    console.log(`📬 ${createdNotifications.length} notifications sent successfully\n`);

    res.json({ 
      success: true, 
      message: `Successfully assigned ${organizers.length} organizer(s) and sent notifications`,
      event,
      notificationsSent: createdNotifications.length
    });
  } catch (error) {
    console.error('Error assigning organizers:', error);
    res.status(500).json({ error: 'Failed to assign organizers' });
  }
}

// Split event into sub-events
export async function splitEvent(req, res) {
  try {
    const { eventId } = req.params;
    const { splits, splitType } = req.body;
    const userId = req.userId;

    // Get the parent event
    const parentEvent = await Event.findById(eventId);
    if (!parentEvent) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if user owns the event
    if (parentEvent.organizer.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Not authorized to modify this event' });
    }

    // Validate total capacity
    const totalCapacity = splits.reduce((sum, split) => sum + split.capacity, 0);
    if (totalCapacity > parentEvent.capacity) {
      return res.status(400).json({ 
        error: `Total split capacity (${totalCapacity}) exceeds event capacity (${parentEvent.capacity})` 
      });
    }

    // Create sub-events
    const subEvents = [];
    for (let i = 0; i < splits.length; i++) {
      const split = splits[i];
      const subEvent = new Event({
        ...parentEvent.toObject(),
        _id: undefined,
        title: `${parentEvent.title} - ${split.location}`,
        location: split.location,
        capacity: split.capacity,
        parentEvent: parentEvent._id,
        isSubEvent: true,
        subEventIndex: i + 1,
        registeredCount: 0
      });
      
      const savedSubEvent = await subEvent.save();
      subEvents.push(savedSubEvent);
    }

    // Update parent event
    parentEvent.hasSubEvents = true;
    parentEvent.subEvents = subEvents.map(se => se._id);
    parentEvent.splitType = splitType;
    await parentEvent.save();

    res.json({ 
      success: true, 
      message: `Event split into ${subEvents.length} sub-events`,
      parentEvent,
      subEvents 
    });
  } catch (error) {
    console.error('Error splitting event:', error);
    res.status(500).json({ error: 'Failed to split event' });
  }
}

export default {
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
}
