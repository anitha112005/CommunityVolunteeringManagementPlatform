import User from '../models/User.js'
import Event from '../models/Event.js'
import Attendance from '../models/Attendance.js'
import RatingHistory from '../models/RatingHistory.js'

/**
 * Badge Definitions (same as gamificationController)
 */
const BADGE_DEFINITIONS = {
  EVENT_ENTHUSIAST: {
    badgeId: 'EVENT_ENTHUSIAST',
    name: 'Event Enthusiast',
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
    tiers: [
      { tier: 'Bronze', hours: 10, points: 40 },
      { tier: 'Silver', hours: 50, points: 120 },
      { tier: 'Gold', hours: 100, points: 250 },
      { tier: 'Platinum', hours: 200, points: 400 },
      { tier: 'Diamond', hours: 500, points: 800 }
    ]
  },
  RATING_CLIMBER: {
    badgeId: 'RATING_CLIMBER',
    name: 'Rating Climber',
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
 * Calculate Rating Change (same formula)
 */
function calculateRatingChange(eventType, hoursContributed) {
  const BASE_GAIN = 15
  let weightFactor = 1.0
  
  if (eventType === 'Skilled Event') {
    weightFactor = 1.5 + (Math.min(hoursContributed, 8) / 16)
  } else {
    weightFactor = 1.0 + (Math.min(hoursContributed, 6) / 20)
  }
  
  return Math.round(BASE_GAIN * weightFactor)
}

/**
 * Award Badges Based on Stats
 */
function awardBadges(volunteer) {
  const badges = []
  let totalBadgePoints = 0
  
  const totalEvents = volunteer.regularEventsCompleted + volunteer.skilledEventsCompleted
  
  // EVENT_ENTHUSIAST
  for (const tierData of BADGE_DEFINITIONS.EVENT_ENTHUSIAST.tiers) {
    if (totalEvents >= tierData.events) {
      badges.push({
        badgeId: 'EVENT_ENTHUSIAST',
        name: 'Event Enthusiast',
        tier: tierData.tier,
        description: `Completed ${tierData.events}+ volunteer events`,
        icon: '🎉'
      })
      totalBadgePoints += tierData.points
    }
  }
  
  // SKILL_MASTER
  for (const tierData of BADGE_DEFINITIONS.SKILL_MASTER.tiers) {
    if (volunteer.skilledEventsCompleted >= tierData.events) {
      badges.push({
        badgeId: 'SKILL_MASTER',
        name: 'Skill Master',
        tier: tierData.tier,
        description: `Completed ${tierData.events}+ skilled events`,
        icon: '🎯'
      })
      totalBadgePoints += tierData.points
    }
  }
  
  // TIME_CONTRIBUTOR
  for (const tierData of BADGE_DEFINITIONS.TIME_CONTRIBUTOR.tiers) {
    if (volunteer.totalHours >= tierData.hours) {
      badges.push({
        badgeId: 'TIME_CONTRIBUTOR',
        name: 'Time Contributor',
        tier: tierData.tier,
        description: `Contributed ${tierData.hours}+ volunteer hours`,
        icon: '⏰'
      })
      totalBadgePoints += tierData.points
    }
  }
  
  // RATING_CLIMBER
  for (const tierData of BADGE_DEFINITIONS.RATING_CLIMBER.tiers) {
    if (volunteer.volunteerRating >= tierData.rating) {
      badges.push({
        badgeId: 'RATING_CLIMBER',
        name: 'Rating Climber',
        tier: tierData.tier,
        description: `Achieved ${tierData.rating}+ volunteer rating`,
        icon: '📈'
      })
      totalBadgePoints += tierData.points
    }
  }
  
  return { badges, totalBadgePoints }
}

/**
 * SYNC ALL VOLUNTEER GAMIFICATION DATA
 * Recalculates everything from attendance records
 */
export async function syncAllVolunteerStats(req, res) {
  try {
    console.log('🔄 Starting gamification sync...')
    
    // Get all volunteers
    const volunteers = await User.find({ role: 'Volunteer' })
    
    let successCount = 0
    let errorCount = 0
    const results = []
    
    for (const volunteer of volunteers) {
      try {
        // Reset stats
        volunteer.volunteerRating = 1000
        volunteer.totalHours = 0
        volunteer.totalPoints = 0
        volunteer.regularEventsCompleted = 0
        volunteer.skilledEventsCompleted = 0
        volunteer.badges = []
        volunteer.eventsAttended = []
        
        // Get all completed attendance records
        const attendanceRecords = await Attendance.find({
          user: volunteer._id,
          attendancePercentage: 100, // Only count 100% completed events
          checkInTime: { $exists: true },
          checkOutTime: { $exists: true }
        }).populate('event')
        
        console.log(`\n👤 Processing ${volunteer.name}: ${attendanceRecords.length} completed events`)
        
        // Calculate stats from each attendance
        for (const attendance of attendanceRecords) {
          if (!attendance.event) continue
          
          const event = attendance.event
          
          // Calculate hours
          const checkIn = new Date(attendance.checkInTime)
          const checkOut = new Date(attendance.checkOutTime)
          const hoursContributed = Math.round((checkOut - checkIn) / (1000 * 60 * 60) * 10) / 10
          
          // Calculate rating change
          const ratingChange = calculateRatingChange(event.eventType || 'Regular Event', hoursContributed)
          
          // Update stats
          volunteer.totalHours += hoursContributed
          volunteer.volunteerRating += ratingChange
          volunteer.totalPoints += ratingChange
          
          if (event.eventType === 'Skilled Event') {
            volunteer.skilledEventsCompleted += 1
          } else {
            volunteer.regularEventsCompleted += 1
          }
          
          if (!volunteer.eventsAttended.includes(event._id)) {
            volunteer.eventsAttended.push(event._id)
          }
          
          // Create rating history if it doesn't exist
          const existingHistory = await RatingHistory.findOne({
            volunteerId: volunteer._id,
            eventId: event._id
          })
          
          if (!existingHistory) {
            await RatingHistory.create({
              volunteerId: volunteer._id,
              eventId: event._id,
              event: event._id,
              eventType: event.eventType || 'Regular Event',
              ratingChange,
              previousRating: volunteer.volunteerRating - ratingChange,
              newRating: volunteer.volunteerRating,
              reason: 'Event Completion',
              hoursContributed,
              notes: `Completed ${event.eventType || 'Regular Event'}: ${event.title}`,
              date: attendance.checkOutTime || new Date()
            })
          }
        }
        
        // Award badges based on accumulated stats
        const { badges, totalBadgePoints } = awardBadges(volunteer)
        volunteer.badges = badges
        volunteer.totalPoints += totalBadgePoints
        
        await volunteer.save()
        
        console.log(`✅ ${volunteer.name}: Rating=${volunteer.volunteerRating}, Events=${volunteer.regularEventsCompleted + volunteer.skilledEventsCompleted}, Hours=${volunteer.totalHours.toFixed(1)}, Badges=${badges.length}`)
        
        results.push({
          volunteerId: volunteer._id,
          name: volunteer.name,
          rating: volunteer.volunteerRating,
          totalEvents: volunteer.regularEventsCompleted + volunteer.skilledEventsCompleted,
          regularEvents: volunteer.regularEventsCompleted,
          skilledEvents: volunteer.skilledEventsCompleted,
          totalHours: volunteer.totalHours,
          badges: badges.length,
          points: volunteer.totalPoints
        })
        
        successCount++
        
      } catch (error) {
        console.error(`❌ Error processing ${volunteer.name}:`, error.message)
        errorCount++
      }
    }
    
    console.log(`\n🎉 Sync Complete: ${successCount} successful, ${errorCount} errors`)
    
    res.json({
      success: true,
      message: `Synced ${successCount} volunteers successfully`,
      processed: volunteers.length,
      successful: successCount,
      errors: errorCount,
      results: results.sort((a, b) => b.rating - a.rating) // Sort by rating
    })
    
  } catch (error) {
    console.error('❌ Sync error:', error)
    res.status(500).json({ 
      success: false, 
      error: 'Server error', 
      message: error.message 
    })
  }
}

/**
 * Sync Single Volunteer Stats
 */
export async function syncSingleVolunteerStats(req, res) {
  try {
    const { volunteerId } = req.params
    
    const volunteer = await User.findById(volunteerId)
    if (!volunteer || volunteer.role !== 'Volunteer') {
      return res.status(404).json({ error: 'Volunteer not found' })
    }
    
    // Reset stats
    volunteer.volunteerRating = 1000
    volunteer.totalHours = 0
    volunteer.totalPoints = 0
    volunteer.regularEventsCompleted = 0
    volunteer.skilledEventsCompleted = 0
    volunteer.badges = []
    volunteer.eventsAttended = []
    
    // Get all completed attendance records
    const attendanceRecords = await Attendance.find({
      user: volunteer._id,
      attendancePercentage: 100,
      checkInTime: { $exists: true },
      checkOutTime: { $exists: true }
    }).populate('event')
    
    // Calculate stats from each attendance
    for (const attendance of attendanceRecords) {
      if (!attendance.event) continue
      
      const event = attendance.event
      const checkIn = new Date(attendance.checkInTime)
      const checkOut = new Date(attendance.checkOutTime)
      const hoursContributed = Math.round((checkOut - checkIn) / (1000 * 60 * 60) * 10) / 10
      const ratingChange = calculateRatingChange(event.eventType || 'Regular Event', hoursContributed)
      
      volunteer.totalHours += hoursContributed
      volunteer.volunteerRating += ratingChange
      volunteer.totalPoints += ratingChange
      
      if (event.eventType === 'Skilled Event') {
        volunteer.skilledEventsCompleted += 1
      } else {
        volunteer.regularEventsCompleted += 1
      }
      
      if (!volunteer.eventsAttended.includes(event._id)) {
        volunteer.eventsAttended.push(event._id)
      }
    }
    
    // Award badges
    const { badges, totalBadgePoints } = awardBadges(volunteer)
    volunteer.badges = badges
    volunteer.totalPoints += totalBadgePoints
    
    await volunteer.save()
    
    res.json({
      success: true,
      volunteer: {
        id: volunteer._id,
        name: volunteer.name,
        rating: volunteer.volunteerRating,
        totalEvents: volunteer.regularEventsCompleted + volunteer.skilledEventsCompleted,
        totalHours: volunteer.totalHours,
        badges: badges.length,
        points: volunteer.totalPoints
      }
    })
    
  } catch (error) {
    console.error('Error syncing volunteer:', error)
    res.status(500).json({ error: 'Server error', message: error.message })
  }
}
