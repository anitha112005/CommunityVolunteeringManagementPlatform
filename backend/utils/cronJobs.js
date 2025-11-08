import cron from 'node-cron'
import User from '../models/User.js'

/**
 * Scheduled job to update academic years for all volunteers and organizers
 * Runs daily at midnight to check if any user needs year update
 */
export function startAcademicYearUpdateJob() {
  // Run every day at 00:00 (midnight)
  cron.schedule('0 0 * * *', async () => {
    console.log('Running academic year update job...')
    
    try {
      const users = await User.find({ 
        role: { $in: ['Volunteer', 'Organizer'] },
        currentYear: { $lt: 5 },
        academicYearStart: { $exists: true }
      })

      let updatedCount = 0

      for (const user of users) {
        const currentDate = new Date()
        const yearStart = new Date(user.academicYearStart)
        const yearsDiff = Math.floor((currentDate - yearStart) / (365.25 * 24 * 60 * 60 * 1000))
        
        if (yearsDiff > 0 && user.currentYear < 5) {
          const newYear = Math.min(user.currentYear + yearsDiff, 5)
          
          if (newYear !== user.currentYear) {
            user.currentYear = newYear
            await user.save()
            updatedCount++
            console.log(`Updated ${user.name} (${user.registrationNumber}) to year ${newYear}`)
          }
        }
      }

      console.log(`Academic year update completed. Updated ${updatedCount} users.`)
    } catch (error) {
      console.error('Error in academic year update job:', error)
    }
  })

  console.log('Academic year update cron job started (runs daily at midnight)')
}

/**
 * Manual trigger for academic year updates
 * Can be called via admin endpoint
 */
export async function manualAcademicYearUpdate() {
  try {
    const users = await User.find({ 
      role: { $in: ['Volunteer', 'Organizer'] },
      currentYear: { $lt: 5 },
      academicYearStart: { $exists: true }
    })

    let updatedCount = 0

    for (const user of users) {
      await user.updateAcademicYear()
      if (user.isModified('currentYear')) {
        updatedCount++
      }
    }

    return { success: true, updatedCount }
  } catch (error) {
    console.error('Error in manual academic year update:', error)
    return { success: false, error: error.message }
  }
}

export default {
  startAcademicYearUpdateJob,
  manualAcademicYearUpdate
}
