import QRCode from '../models/QRCode.js'
import Event from '../models/Event.js'
import Registration from '../models/Registration.js'
import Attendance from '../models/Attendance.js'
import User from '../models/User.js'
import { awardPointsForEventCompletion } from './gamificationController.js'

/**
 * Generate QR codes for an event (called when event is created)
 */
export async function generateEventQRCodes(req, res) {
  try {
    const { eventId } = req.params
    
    const event = await Event.findById(eventId)
    if (!event) {
      return res.status(404).json({ error: 'Event not found' })
    }
    
    // Check if user is the organizer
    if (event.organizer.toString() !== req.userId) {
      return res.status(403).json({ error: 'Only event organizer can generate QR codes' })
    }
    
    // Delete old QR codes for this event
    await QRCode.deleteMany({ eventId })
    
    // Create new QR codes
    const qrCodes = await QRCode.createEventQRCodes(event)
    
    console.log(`✅ Generated QR codes for event: ${event.title}`)
    console.log(`   Check-in valid: ${qrCodes.checkIn.validFrom} - ${qrCodes.checkIn.validUntil}`)
    console.log(`   Check-out valid: ${qrCodes.checkOut.validFrom} - ${qrCodes.checkOut.validUntil}`)
    
    res.json({
      success: true,
      message: 'QR codes generated successfully',
      qrCodes: {
        checkIn: {
          code: qrCodes.checkIn.code,
          validFrom: qrCodes.checkIn.validFrom,
          validUntil: qrCodes.checkIn.validUntil,
          url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/scan/${qrCodes.checkIn.code}`
        },
        checkOut: {
          code: qrCodes.checkOut.code,
          validFrom: qrCodes.checkOut.validFrom,
          validUntil: qrCodes.checkOut.validUntil,
          url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/scan/${qrCodes.checkOut.code}`
        },
        validityMinutes: qrCodes.validityMinutes
      }
    })
  } catch (error) {
    console.error('Error generating QR codes:', error)
    res.status(500).json({ error: 'Server error', message: error.message })
  }
}

/**
 * Get active QR codes for an event
 */
export async function getEventQRCodes(req, res) {
  try {
    const { eventId } = req.params
    
    const event = await Event.findById(eventId)
    if (!event) {
      return res.status(404).json({ error: 'Event not found' })
    }
    
    // Check if user is the organizer
    if (event.organizer.toString() !== req.userId) {
      return res.status(403).json({ error: 'Only event organizer can view QR codes' })
    }
    
    const now = new Date()
    const eventStart = new Date(event.dateStart)
    const eventEnd = new Date(event.dateEnd)
    
    // Calculate event duration and validity window
    const durationMinutes = (eventEnd - eventStart) / (1000 * 60)
    const validityMinutes = durationMinutes <= 60 ? 5 : 30
    
    // Define time windows for QR code validity
    const checkInWindowStart = eventStart
    const checkInWindowEnd = new Date(eventStart.getTime() + validityMinutes * 60 * 1000)
    const checkOutWindowStart = new Date(eventEnd.getTime() - validityMinutes * 60 * 1000)
    const checkOutWindowEnd = eventEnd
    
    // Check if we're currently in a valid time window
    const isCheckInTime = now >= checkInWindowStart && now <= checkInWindowEnd
    const isCheckOutTime = now >= checkOutWindowStart && now <= checkOutWindowEnd
    
    // Get existing QR codes
    let allQRCodes = await QRCode.find({ eventId }).sort({ type: 1 })
    
    // Generate QR codes only if we're in a valid time window and they don't exist
    if ((isCheckInTime || isCheckOutTime) && allQRCodes.length === 0) {
      console.log(`🔄 Auto-generating QR codes for event: ${event.title}`)
      const qrCodes = await QRCode.createEventQRCodes(event)
      allQRCodes = await QRCode.find({ eventId }).sort({ type: 1 })
    }
    
    // Get currently active QR codes (within time window)
    const activeQRCodes = await QRCode.getActiveQRCodes(eventId)
    
    const response = {
      event: {
        id: event._id,
        title: event.title,
        dateStart: event.dateStart,
        dateEnd: event.dateEnd
      },
      activeQRCodes: activeQRCodes.map(qr => ({
        type: qr.type,
        code: qr.code,
        validFrom: qr.validFrom,
        validUntil: qr.validUntil,
        isCurrentlyValid: qr.isValid(),
        scannedCount: qr.scannedBy.length,
        url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/scan/${qr.code}`
      })),
      allQRCodes: allQRCodes.map(qr => ({
        type: qr.type,
        validFrom: qr.validFrom,
        validUntil: qr.validUntil,
        isActive: qr.isActive,
        isCurrentlyValid: qr.isValid(),
        scannedCount: qr.scannedBy.length
      })),
      currentTime: now,
      timeWindows: {
        checkIn: {
          start: checkInWindowStart,
          end: checkInWindowEnd,
          isActive: isCheckInTime
        },
        checkOut: {
          start: checkOutWindowStart,
          end: checkOutWindowEnd,
          isActive: isCheckOutTime
        }
      },
      message: (!isCheckInTime && !isCheckOutTime) 
        ? 'QR codes will be available during check-in and check-out windows'
        : null
    }
    
    res.json(response)
  } catch (error) {
    console.error('Error fetching QR codes:', error)
    res.status(500).json({ error: 'Server error' })
  }
}

/**
 * Scan QR code and mark attendance
 */
export async function scanQRCode(req, res) {
  try {
    const { code } = req.params
    const volunteerId = req.userId
    
    console.log('📱 Scan attempt:', { code, volunteerId })
    
    // Validate code parameter
    if (!code || code.trim() === '') {
      console.log('❌ Invalid code - empty or null')
      return res.status(400).json({ 
        error: 'Invalid request',
        message: 'QR code is required'
      })
    }
    
    // Find QR code
    const qrCode = await QRCode.findOne({ code: code.trim(), isActive: true }).populate('eventId')
    
    if (!qrCode) {
      console.log(`❌ QR code not found: ${code}`)
      return res.status(404).json({ 
        error: 'Invalid QR code',
        message: 'This QR code is not recognized or has been deactivated'
      })
    }
    
    console.log('✓ QR code found:', { type: qrCode.type, eventId: qrCode.eventId?._id })
    
    // Check if QR code is currently valid
    if (!qrCode.isValid()) {
      const now = new Date()
      console.log('❌ QR code not valid:', { 
        now: now.toISOString(), 
        validFrom: qrCode.validFrom.toISOString(), 
        validUntil: qrCode.validUntil.toISOString() 
      })
      
      if (now < qrCode.validFrom) {
        return res.status(400).json({ 
          error: 'QR code not yet valid',
          message: `This QR code will be valid from ${qrCode.validFrom.toLocaleString()}`
        })
      } else {
        return res.status(400).json({ 
          error: 'QR code expired',
          message: `This QR code expired at ${qrCode.validUntil.toLocaleString()}`
        })
      }
    }
    
    console.log('✓ QR code is valid')
    
    const event = qrCode.eventId
    
    if (!event) {
      console.log(`❌ Event not found for QR code: ${code}`)
      return res.status(404).json({ 
        error: 'Event not found',
        message: 'The event associated with this QR code could not be found'
      })
    }
    
    console.log('✓ Event found:', event.title)
    
    // Check if volunteer is registered for this event
    const registration = await Registration.findOne({
      event: event._id,
      user: volunteerId,
      status: 'approved'
    })
    
    if (!registration) {
      console.log(`❌ Registration not found or not approved for user ${volunteerId} and event ${event._id}`)
      return res.status(403).json({ 
        error: 'Not registered',
        message: 'You have not registered for this event. Please register and wait for organizer approval before scanning.'
      })
    }
    
    console.log('✓ Volunteer is registered and approved')
    
    // Find or create attendance record
    let attendance = await Attendance.findOne({
      event: event._id,
      user: volunteerId
    })
    
    if (!attendance) {
      attendance = await Attendance.create({
        event: event._id,
        user: volunteerId,
        registration: registration._id,
        status: 'pending'
      })
      console.log('✓ Created new attendance record')
    }
    
    const now = new Date()
    
    // Mark attendance based on QR type
    if (qrCode.type === 'CHECK_IN') {
      if (attendance.checkInTime) {
        return res.status(400).json({ 
          error: 'Already checked in',
          message: `You already checked in at ${attendance.checkInTime.toLocaleString()}. Your attendance: ${attendance.attendancePercentage}%`
        })
      }
      
      // Mark check-in (50% attendance)
      attendance.checkInTime = now
      attendance.checkInMethod = 'QR'
      attendance.status = 'checked-in'
      await attendance.save()
      
      // Record scan in QR code
      qrCode.scannedBy.push({
        volunteerId,
        scannedAt: now
      })
      await qrCode.save()
      
      console.log(`✅ Check-in successful: ${volunteerId} for event ${event.title} - ${attendance.attendancePercentage}% attendance`)
      
      return res.json({
        success: true,
        message: '✅ Check-in successful! You have earned 50% attendance.',
        attendance: {
          type: 'CHECK_IN',
          event: event.title,
          checkInTime: attendance.checkInTime,
          attendancePercentage: attendance.attendancePercentage,
          status: attendance.status,
          nextStep: 'Don\'t forget to scan the check-out QR code after the event to earn the remaining 50% attendance!'
        }
      })
      
    } else if (qrCode.type === 'CHECK_OUT') {
      if (attendance.checkOutTime) {
        return res.status(400).json({ 
          error: 'Already checked out',
          message: `You already checked out at ${attendance.checkOutTime.toLocaleString()}. Your total attendance: ${attendance.attendancePercentage}%`
        })
      }
      
      // Mark check-out (50% attendance)
      // No requirement to check-in first - volunteer can scan either QR independently
      attendance.checkOutTime = now
      attendance.checkOutMethod = 'QR'
      
      // Determine completion status based on what was scanned
      const hasCheckIn = !!attendance.checkInTime
      const hasCheckOut = true // Just scanned check-out
      
      if (hasCheckIn && hasCheckOut) {
        // Both scanned - 100% attendance, award rewards
        attendance.status = 'completed'
      } else {
        // Only check-out scanned - 50% attendance
        attendance.status = 'partial'
      }
      
      await attendance.save()
      
      // Record scan in QR code
      qrCode.scannedBy.push({
        volunteerId,
        scannedAt: now
      })
      await qrCode.save()
      
      console.log(`✅ Check-out successful: ${volunteerId} for event ${event.title}`)
      console.log(`   Check-in: ${hasCheckIn ? 'Yes' : 'No'}, Hours: ${attendance.hoursLogged}, Attendance: ${attendance.attendancePercentage}%`)
      
      // Award gamification points and badges if 100% attendance achieved
      let gamificationResult = { success: false }
      try {
        if (attendance.attendancePercentage === 100 && !attendance.rewardsAwarded) {
          gamificationResult = await awardPointsForEventCompletion(attendance._id)
          
          if (gamificationResult.success) {
            // Mark rewards as awarded
            attendance.rewardsAwarded = true
            attendance.pointsAwarded = gamificationResult.data.ratingChange
            attendance.badgesAwarded = gamificationResult.data.badgesEarned.map(b => b.name)
            await attendance.save()
            
            console.log(`🎮 Rewards awarded: +${gamificationResult.data.ratingChange} points, ${gamificationResult.data.badgesEarned.length} badges`)
          }
        }
      } catch (gamError) {
        console.error('⚠️ Gamification error (non-blocking):', gamError.message)
      }
      
      // Prepare response message based on completion status
      const message = attendance.attendancePercentage === 100
        ? '🎉 Check-out successful! You have completed 100% attendance and earned rewards!'
        : `✅ Check-out successful! You have earned ${attendance.attendancePercentage}% attendance.${hasCheckIn ? '' : ' You can still scan the check-in QR to earn the remaining 50%!'}`
      
      return res.json({
        success: true,
        message,
        attendance: {
          type: 'CHECK_OUT',
          event: event.title,
          checkInTime: attendance.checkInTime,
          checkOutTime: attendance.checkOutTime,
          hoursLogged: attendance.hoursLogged,
          attendancePercentage: attendance.attendancePercentage,
          status: attendance.status,
          rewardsAwarded: attendance.rewardsAwarded,
          pointsAwarded: attendance.pointsAwarded,
          badgesEarned: attendance.badgesAwarded
        },
        rewards: gamificationResult.success ? {
          ratingChange: gamificationResult.data.ratingChange,
          newRating: gamificationResult.data.newRating,
          badgesEarned: gamificationResult.data.badgesEarned,
          message: `🏆 You earned +${gamificationResult.data.ratingChange} points! Your new rating: ${gamificationResult.data.newRating}`
        } : null
      })
    }
    
  } catch (error) {
    console.error('Error scanning QR code:', error)
    res.status(500).json({ error: 'Server error', message: error.message })
  }
}

/**
 * Get volunteer's attendance status for an event
 */
export async function getVolunteerAttendance(req, res) {
  try {
    const { eventId } = req.params
    const volunteerId = req.userId
    
    const attendance = await Attendance.findOne({
      event: eventId,
      user: volunteerId  // Changed from 'volunteer' to 'user'
    }).populate('event', 'title dateStart dateEnd')
    
    if (!attendance) {
      return res.json({
        hasAttendance: false,
        message: 'No attendance record found'
      })
    }
    
    res.json({
      hasAttendance: true,
      attendance: {
        checkInTime: attendance.checkInTime,
        checkOutTime: attendance.checkOutTime,
        hoursLogged: attendance.hoursLogged,
        status: attendance.status,
        event: attendance.event
      }
    })
  } catch (error) {
    console.error('Error fetching attendance:', error)
    res.status(500).json({ error: 'Server error' })
  }
}
