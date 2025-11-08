import User from '../models/User.js'
import Event from '../models/Event.js'
import Attendance from '../models/Attendance.js'
import RatingHistory from '../models/RatingHistory.js'
import Notification from '../models/Notification.js'

/**
 * Badge Definitions with Criteria
 */
const BADGE_DEFINITIONS = {
  EVENT_ENTHUSIAST: {
    badgeId: 'EVENT_ENTHUSIAST',
    name: 'Event Enthusiast',
    description: 'Completed multiple volunteer events',
    icon: '🎉',
    tiers: [
      { tier: 'Bronze', events: 5, points: 50 },
      { tier: 'Silver', events: 15, points: 100 },
      { tier: 'Gold', events: 30, points: 200 },
      { tier: 'Platinum', events: 50, points: 350 },
      { tier: 'Diamond', events: 100, points: 500 }
    ]
  },
  SKILL_MASTER: {
    badgeId: 'SKILL_MASTER',
    name: 'Skill Master',
    description: 'Completed skilled events requiring expertise',
    icon: '🎯',
    tiers: [
      { tier: 'Bronze', events: 3, points: 75 },
      { tier: 'Silver', events: 10, points: 150 },
      { tier: 'Gold', events: 20, points: 300 },
      { tier: 'Platinum', events: 35, points: 500 },
      { tier: 'Diamond', events: 50, points: 750 }
    ]
  },
  TIME_CONTRIBUTOR: {
    badgeId: 'TIME_CONTRIBUTOR',
    name: 'Time Contributor',
    description: 'Dedicated significant volunteer hours',
    icon: '⏰',
    tiers: [
      { tier: 'Bronze', hours: 10, points: 40 },
      { tier: 'Silver', hours: 50, points: 120 },
      { tier: 'Gold', hours: 100, points: 250 },
      { tier: 'Platinum', hours: 200, points: 400 },
      { tier: 'Diamond', hours: 500, points: 800 }
    ]
  },
  STREAK_KEEPER: {
    badgeId: 'STREAK_KEEPER',
    name: 'Streak Keeper',
    description: 'Maintained consistent volunteer activity',
    icon: '🔥',
    tiers: [
      { tier: 'Bronze', streak: 3, points: 60 },
      { tier: 'Silver', streak: 7, points: 140 },
      { tier: 'Gold', streak: 15, points: 280 },
      { tier: 'Platinum', streak: 30, points: 450 },
      { tier: 'Diamond', streak: 100, points: 1000 }
    ]
  },
  RATING_CLIMBER: {
    badgeId: 'RATING_CLIMBER',
    name: 'Rating Climber',
    description: 'Achieved high volunteer rating',
    icon: '📈',
    tiers: [
      { tier: 'Bronze', rating: 1100, points: 50 },
      { tier: 'Silver', rating: 1200, points: 100 },
      { tier: 'Gold', rating: 1300, points: 200 },
      { tier: 'Platinum', rating: 1400, points: 350 },
      { tier: 'Diamond', rating: 1500, points: 500 }
    ]
  }
}

/**
 * Calculate Rating Change based on Event Type and Hours
 * Formula: RatingChange = BaseGain × WeightFactor
 */
function calculateRatingChange(eventType, hoursContributed) {
  const BASE_GAIN = 15 // Base points for any event
  
  let weightFactor = 1.0
  
  if (eventType === 'Skilled Event') {
    // Skilled events get 1.5x to 2.0x multiplier
    weightFactor = 1.5 + (Math.min(hoursContributed, 8) / 16) // Up to 2.0x for 8+ hours
  } else {
    // Regular events can get up to 1.3x for long events
    weightFactor = 1.0 + (Math.min(hoursContributed, 6) / 20) // Up to 1.3x for 6+ hours
  }
  
  const ratingChange = Math.round(BASE_GAIN * weightFactor)
  return ratingChange
}

/**
 * Check and Award Badges
 */
async function checkAndAwardBadges(volunteer) {
  const newBadges = []
  
  // EVENT_ENTHUSIAST Badge
  const totalEvents = volunteer.regularEventsCompleted + volunteer.skilledEventsCompleted
  const eventBadge = BADGE_DEFINITIONS.EVENT_ENTHUSIAST
  for (const tierData of eventBadge.tiers) {
    if (totalEvents >= tierData.events) {
      const existing = volunteer.badges.find(
        b => b.badgeId === eventBadge.badgeId && b.tier === tierData.tier
      )
      if (!existing) {
        newBadges.push({
          badgeId: eventBadge.badgeId,
          name: eventBadge.name,
          tier: tierData.tier,
          description: `${eventBadge.description} - ${tierData.tier} Tier (${tierData.events}+ events)`,
          icon: eventBadge.icon
        })
        volunteer.totalPoints += tierData.points
      }
    }
  }
  
  // SKILL_MASTER Badge
  const skillBadge = BADGE_DEFINITIONS.SKILL_MASTER
  for (const tierData of skillBadge.tiers) {
    if (volunteer.skilledEventsCompleted >= tierData.events) {
      const existing = volunteer.badges.find(
        b => b.badgeId === skillBadge.badgeId && b.tier === tierData.tier
      )
      if (!existing) {
        newBadges.push({
          badgeId: skillBadge.badgeId,
          name: skillBadge.name,
          tier: tierData.tier,
          description: `${skillBadge.description} - ${tierData.tier} Tier (${tierData.events}+ skilled events)`,
          icon: skillBadge.icon
        })
        volunteer.totalPoints += tierData.points
      }
    }
  }
  
  // TIME_CONTRIBUTOR Badge
  const timeBadge = BADGE_DEFINITIONS.TIME_CONTRIBUTOR
  for (const tierData of timeBadge.tiers) {
    if (volunteer.totalHours >= tierData.hours) {
      const existing = volunteer.badges.find(
        b => b.badgeId === timeBadge.badgeId && b.tier === tierData.tier
      )
      if (!existing) {
        newBadges.push({
          badgeId: timeBadge.badgeId,
          name: timeBadge.name,
          tier: tierData.tier,
          description: `${timeBadge.description} - ${tierData.tier} Tier (${tierData.hours}+ hours)`,
          icon: timeBadge.icon
        })
        volunteer.totalPoints += tierData.points
      }
    }
  }
  
  // RATING_CLIMBER Badge
  const ratingBadge = BADGE_DEFINITIONS.RATING_CLIMBER
  for (const tierData of ratingBadge.tiers) {
    if (volunteer.volunteerRating >= tierData.rating) {
      const existing = volunteer.badges.find(
        b => b.badgeId === ratingBadge.badgeId && b.tier === tierData.tier
      )
      if (!existing) {
        newBadges.push({
          badgeId: ratingBadge.badgeId,
          name: ratingBadge.name,
          tier: tierData.tier,
          description: `${ratingBadge.description} - ${tierData.tier} Tier (${tierData.rating}+ rating)`,
          icon: ratingBadge.icon
        })
        volunteer.totalPoints += tierData.points
      }
    }
  }
  
  return newBadges
}

/**
 * Create Badge Notification
 */
async function createBadgeNotification(volunteerId, badge) {
  try {
    await Notification.create({
      recipientId: volunteerId,
      type: 'BADGE_EARNED',
      title: `🏆 New Badge Earned: ${badge.name}`,
      content: `Congratulations! You've earned the ${badge.tier} ${badge.name} badge! ${badge.description}`,
      isRead: false
    })
  } catch (error) {
    console.error('Error creating badge notification:', error)
  }
}

/**
 * Main Function: Award Points and Badges upon Event Completion
 * Called when attendance is verified and event is marked as completed
 */
export async function awardPointsAndBadges(req, res) {
  try {
    const { attendanceId } = req.body
    
    // Get attendance record
    const attendance = await Attendance.findById(attendanceId)
      .populate('event')
      .populate('volunteer')
    
    if (!attendance) {
      return res.status(404).json({ error: 'Attendance record not found' })
    }
    
    if (attendance.status !== 'present' || !attendance.checkInTime || !attendance.checkOutTime) {
      return res.status(400).json({ error: 'Attendance must be verified with check-in and check-out times' })
    }
    
    // Check if rating already awarded
    const existingRating = await RatingHistory.findOne({
      volunteerId: attendance.volunteer._id,
      eventId: attendance.event._id
    })
    
    if (existingRating) {
      return res.status(400).json({ error: 'Rating already awarded for this event' })
    }
    
    const volunteer = await User.findById(attendance.volunteer._id)
    const event = attendance.event
    
    // Calculate hours contributed
    const checkIn = new Date(attendance.checkInTime)
    const checkOut = new Date(attendance.checkOutTime)
    const hoursContributed = Math.round((checkOut - checkIn) / (1000 * 60 * 60) * 10) / 10
    
    // Calculate rating change
    const ratingChange = calculateRatingChange(event.eventType, hoursContributed)
    const previousRating = volunteer.volunteerRating
    const newRating = previousRating + ratingChange
    
    // Update volunteer stats
    volunteer.volunteerRating = newRating
    volunteer.totalHours += hoursContributed
    volunteer.totalPoints += ratingChange
    
    if (event.eventType === 'Skilled Event') {
      volunteer.skilledEventsCompleted += 1
    } else {
      volunteer.regularEventsCompleted += 1
    }
    
    if (!volunteer.eventsAttended.includes(event._id)) {
      volunteer.eventsAttended.push(event._id)
    }
    
    // Check and award badges
    const newBadges = await checkAndAwardBadges(volunteer)
    
    if (newBadges.length > 0) {
      volunteer.badges.push(...newBadges)
      
      // Create notifications for each new badge
      for (const badge of newBadges) {
        await createBadgeNotification(volunteer._id, badge)
      }
    }
    
    await volunteer.save()
    
    // Create rating history entry
    await RatingHistory.create({
      volunteerId: volunteer._id,
      eventId: event._id,
      eventType: event.eventType,
      ratingChange,
      previousRating,
      newRating,
      reason: 'Event Completion',
      hoursContributed,
      notes: `Completed ${event.eventType}: ${event.title}`
    })
    
    console.log(`✅ Awarded ${ratingChange} rating points to ${volunteer.name} for ${event.eventType}`)
    
    res.json({
      success: true,
      message: 'Points and badges awarded successfully',
      data: {
        ratingChange,
        newRating,
        hoursContributed,
        badgesEarned: newBadges.length,
        newBadges
      }
    })
    
  } catch (error) {
    console.error('Error awarding points and badges:', error)
    res.status(500).json({ error: 'Server error', message: error.message })
  }
}

/**
 * Helper Function: Award Points for Event Completion (Internal use)
 * Called automatically when volunteer completes check-out
 */
export async function awardPointsForEventCompletion(attendanceId) {
  try {
    // Get attendance record
    const attendance = await Attendance.findById(attendanceId)
      .populate('event')
      .populate('user')
    
    if (!attendance) {
      console.error('❌ Attendance record not found:', attendanceId)
      return { success: false, error: 'Attendance record not found' }
    }
    
    if (!attendance.checkInTime || !attendance.checkOutTime) {
      console.log('⚠️ Skipping gamification: Missing check-in or check-out time')
      return { success: false, error: 'Incomplete attendance' }
    }
    
    // Check if rating already awarded
    const existingRating = await RatingHistory.findOne({
      volunteerId: attendance.user._id,
      eventId: attendance.event._id
    })
    
    if (existingRating) {
      console.log('⚠️ Rating already awarded for this event')
      return { success: false, error: 'Rating already awarded' }
    }
    
    const volunteer = await User.findById(attendance.user._id)
    const event = attendance.event
    
    // Calculate hours contributed
    const checkIn = new Date(attendance.checkInTime)
    const checkOut = new Date(attendance.checkOutTime)
    const hoursContributed = Math.round((checkOut - checkIn) / (1000 * 60 * 60) * 10) / 10
    
    // Calculate rating change
    const ratingChange = calculateRatingChange(event.eventType || 'Regular Event', hoursContributed)
    const previousRating = volunteer.volunteerRating
    const newRating = previousRating + ratingChange
    
    // Update volunteer stats
    volunteer.volunteerRating = newRating
    volunteer.totalHours = (volunteer.totalHours || 0) + hoursContributed
    volunteer.totalPoints = (volunteer.totalPoints || 0) + ratingChange
    
    if (event.eventType === 'Skilled Event') {
      volunteer.skilledEventsCompleted = (volunteer.skilledEventsCompleted || 0) + 1
    } else {
      volunteer.regularEventsCompleted = (volunteer.regularEventsCompleted || 0) + 1
    }
    
    if (!volunteer.eventsAttended) {
      volunteer.eventsAttended = []
    }
    if (!volunteer.eventsAttended.includes(event._id)) {
      volunteer.eventsAttended.push(event._id)
    }
    
    // Check and award badges
    const newBadges = await checkAndAwardBadges(volunteer)
    
    if (newBadges.length > 0) {
      if (!volunteer.badges) {
        volunteer.badges = []
      }
      volunteer.badges.push(...newBadges)
      
      console.log(`🏆 Awarded ${newBadges.length} new badges to ${volunteer.name}`)
    }
    
    await volunteer.save()
    
    // Create rating history entry
    await RatingHistory.create({
      volunteerId: volunteer._id,
      eventId: event._id,
      event: event._id,
      eventType: event.eventType || 'Regular Event',
      ratingChange,
      previousRating,
      newRating,
      reason: 'Event Completion',
      hoursContributed,
      notes: `Completed ${event.eventType || 'Regular Event'}: ${event.title}`,
      date: new Date()
    })
    
    console.log(`✅ Gamification: Awarded ${ratingChange} points to ${volunteer.name} for ${event.title}`)
    console.log(`   Previous Rating: ${previousRating} → New Rating: ${newRating}`)
    console.log(`   Hours Logged: ${hoursContributed}h`)
    
    return {
      success: true,
      data: {
        ratingChange,
        newRating,
        hoursContributed,
        badgesEarned: newBadges.length,
        newBadges
      }
    }
    
  } catch (error) {
    console.error('❌ Error awarding points:', error)
    return { success: false, error: error.message }
  }
}

/**
 * Get Volunteer Gamification Stats
 */
export async function getGamificationStats(req, res) {
  try {
    const volunteerId = req.userId
    
    const volunteer = await User.findById(volunteerId)
      .select('name volunteerRating totalPoints badges regularEventsCompleted skilledEventsCompleted totalHours')
    
    if (!volunteer) {
      return res.status(404).json({ error: 'Volunteer not found' })
    }
    
    // Get rating history and ensure all fields are valid
    const rawRatingHistory = await RatingHistory.getVolunteerHistory(volunteerId, 50)
    
    // Filter and clean rating history data
    const ratingHistory = rawRatingHistory
      .filter(entry => entry && entry.ratingChange !== null && entry.ratingChange !== undefined)
      .map(entry => ({
        date: entry.date || new Date(),
        ratingChange: entry.ratingChange || 0,
        previousRating: entry.previousRating || 1000,
        newRating: entry.newRating || 1000,
        eventType: entry.eventType || 'Regular Event',
        hoursContributed: entry.hoursContributed || 0,
        event: entry.eventId ? {
          _id: entry.eventId._id,
          title: entry.eventId.title || 'Unknown Event',
          eventType: entry.eventId.eventType || 'Regular Event',
          category: entry.eventId.category || 'General'
        } : {
          _id: null,
          title: 'Event Deleted',
          eventType: 'Regular Event',
          category: 'General'
        }
      }))
    
    // Calculate global rank
    const higherRatedCount = await User.countDocuments({
      role: 'Volunteer',
      volunteerRating: { $gt: volunteer.volunteerRating }
    })
    const globalRank = higherRatedCount + 1
    
    // Get total volunteers for context
    const totalVolunteers = await User.countDocuments({ role: 'Volunteer' })
    
    res.json({
      volunteer: {
        name: volunteer.name || 'Volunteer',
        rating: volunteer.volunteerRating || 1000,
        totalPoints: volunteer.totalPoints || 0,
        totalEvents: (volunteer.regularEventsCompleted || 0) + (volunteer.skilledEventsCompleted || 0),
        regularEvents: volunteer.regularEventsCompleted || 0,
        skilledEvents: volunteer.skilledEventsCompleted || 0,
        totalHours: volunteer.totalHours || 0,
        badges: volunteer.badges || []
      },
      globalRank,
      totalVolunteers,
      ratingHistory
    })
    
  } catch (error) {
    console.error('Error fetching gamification stats:', error)
    res.status(500).json({ 
      error: 'Server error',
      volunteer: {
        name: 'Volunteer',
        rating: 1000,
        totalPoints: 0,
        totalEvents: 0,
        regularEvents: 0,
        skilledEvents: 0,
        totalHours: 0,
        badges: []
      },
      globalRank: 0,
      totalVolunteers: 0,
      ratingHistory: []
    })
  }
}

/**
 * Get Leaderboard
 */
export async function getLeaderboard(req, res) {
  try {
    const { limit = 100, offset = 0 } = req.query
    
    const leaderboard = await User.find({ role: 'Volunteer' })
      .select('name profilePhoto volunteerRating totalPoints badges regularEventsCompleted skilledEventsCompleted totalHours department')
      .sort({ volunteerRating: -1 })
      .skip(parseInt(offset))
      .limit(parseInt(limit))
      .lean()
    
    // Add rank to each volunteer
    const rankedLeaderboard = leaderboard.map((volunteer, index) => ({
      ...volunteer,
      rank: parseInt(offset) + index + 1
    }))
    
    const totalVolunteers = await User.countDocuments({ role: 'Volunteer' })
    
    res.json({
      leaderboard: rankedLeaderboard,
      total: totalVolunteers,
      limit: parseInt(limit),
      offset: parseInt(offset)
    })
    
  } catch (error) {
    console.error('Error fetching leaderboard:', error)
    res.status(500).json({ error: 'Server error' })
  }
}

/**
 * Get Badge Progress for a Volunteer
 */
export async function getBadgeProgress(req, res) {
  try {
    const volunteerId = req.userId
    
    const volunteer = await User.findById(volunteerId)
      .select('badges regularEventsCompleted skilledEventsCompleted totalHours volunteerRating')
    
    if (!volunteer) {
      return res.status(404).json({ error: 'Volunteer not found' })
    }
    
    const progress = []
    
    // Calculate progress for each badge type
    for (const [key, badge] of Object.entries(BADGE_DEFINITIONS)) {
      const earnedTiers = volunteer.badges.filter(b => b.badgeId === badge.badgeId)
      const highestTier = earnedTiers.length > 0 
        ? earnedTiers[earnedTiers.length - 1].tier 
        : null
      
      let currentValue = 0
      let nextTier = null
      
      // Determine current value based on badge type
      if (badge.badgeId === 'EVENT_ENTHUSIAST') {
        currentValue = volunteer.regularEventsCompleted + volunteer.skilledEventsCompleted
        nextTier = badge.tiers.find(t => currentValue < t.events)
      } else if (badge.badgeId === 'SKILL_MASTER') {
        currentValue = volunteer.skilledEventsCompleted
        nextTier = badge.tiers.find(t => currentValue < t.events)
      } else if (badge.badgeId === 'TIME_CONTRIBUTOR') {
        currentValue = volunteer.totalHours
        nextTier = badge.tiers.find(t => currentValue < t.hours)
      } else if (badge.badgeId === 'RATING_CLIMBER') {
        currentValue = volunteer.volunteerRating
        nextTier = badge.tiers.find(t => currentValue < t.rating)
      }
      
      progress.push({
        badgeId: badge.badgeId,
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
        earnedTiers,
        highestTier,
        currentValue,
        nextTier: nextTier ? {
          tier: nextTier.tier,
          requirement: nextTier.events || nextTier.hours || nextTier.rating || nextTier.streak,
          progress: currentValue,
          percentage: Math.round((currentValue / (nextTier.events || nextTier.hours || nextTier.rating || nextTier.streak)) * 100)
        } : null
      })
    }
    
    res.json({ progress })
    
  } catch (error) {
    console.error('Error fetching badge progress:', error)
    res.status(500).json({ error: 'Server error' })
  }
}
