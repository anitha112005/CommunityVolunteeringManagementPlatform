import Event from '../models/Event.js'
import Registration from '../models/Registration.js'

// Sync registeredCount for all events based on approved registrations
export async function syncAllEventCounts() {
  try {
    console.log('🔄 Syncing event registration counts...')
    
    const events = await Event.find({})
    let updated = 0
    let total = 0

    for (const event of events) {
      // Count approved registrations
      const approvedCount = await Registration.countDocuments({
        event: event._id,
        status: 'approved'
      })

      total++

      // Update if different
      if (event.registeredCount !== approvedCount) {
        event.registeredCount = approvedCount
        await event.save()
        updated++
        console.log(`   ✓ Updated "${event.title}": ${approvedCount} registered`)
      }
    }

    console.log(`✅ Event count sync complete: ${updated}/${total} events updated\n`)
  } catch (error) {
    console.error('❌ Error syncing event counts:', error)
  }
}
