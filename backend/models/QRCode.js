import mongoose from 'mongoose'

const qrCodeSchema = new mongoose.Schema({
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['CHECK_IN', 'CHECK_OUT'],
    required: true
  },
  code: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  validFrom: {
    type: Date,
    required: true,
    index: true
  },
  validUntil: {
    type: Date,
    required: true,
    index: true
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  scannedBy: [{
    volunteerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    scannedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true,
  collection: 'qrcodes'
})

// Compound indexes for fast queries
qrCodeSchema.index({ eventId: 1, type: 1 })
qrCodeSchema.index({ code: 1, isActive: 1 })
qrCodeSchema.index({ validFrom: 1, validUntil: 1 })

// Method to check if QR code is currently valid
qrCodeSchema.methods.isValid = function() {
  const now = new Date()
  return this.isActive && now >= this.validFrom && now <= this.validUntil
}

// Static method to generate unique QR code
qrCodeSchema.statics.generateUniqueCode = async function(eventId, type) {
  const crypto = await import('crypto')
  let code
  let exists = true
  
  while (exists) {
    // Generate random code: EVENT_ID + TYPE + TIMESTAMP + RANDOM
    const timestamp = Date.now()
    const random = crypto.randomBytes(8).toString('hex')
    code = `${eventId.toString().slice(-6)}_${type}_${timestamp}_${random}`
    
    // Check if code already exists
    const existing = await this.findOne({ code })
    exists = !!existing
  }
  
  return code
}

// Static method to create QR codes for an event
qrCodeSchema.statics.createEventQRCodes = async function(event) {
  const eventStart = new Date(event.dateStart)
  const eventEnd = new Date(event.dateEnd)
  
  // Calculate event duration in minutes
  const durationMinutes = (eventEnd - eventStart) / (1000 * 60)
  
  // Determine validity period based on event duration
  let validityMinutes
  if (durationMinutes <= 60) {
    // Short events (≤ 1 hour): 5 minutes validity
    validityMinutes = 5
  } else {
    // Long events (> 1 hour): 30 minutes validity
    validityMinutes = 30
  }
  
  // Generate CHECK-IN QR code
  const checkInCode = await this.generateUniqueCode(event._id, 'CHECK_IN')
  const checkInValidFrom = new Date(eventStart)
  const checkInValidUntil = new Date(eventStart.getTime() + validityMinutes * 60 * 1000)
  
  const checkInQR = await this.create({
    eventId: event._id,
    type: 'CHECK_IN',
    code: checkInCode,
    validFrom: checkInValidFrom,
    validUntil: checkInValidUntil,
    isActive: true
  })
  
  // Generate CHECK-OUT QR code
  const checkOutCode = await this.generateUniqueCode(event._id, 'CHECK_OUT')
  const checkOutValidFrom = new Date(eventEnd.getTime() - validityMinutes * 60 * 1000)
  const checkOutValidUntil = new Date(eventEnd)
  
  const checkOutQR = await this.create({
    eventId: event._id,
    type: 'CHECK_OUT',
    code: checkOutCode,
    validFrom: checkOutValidFrom,
    validUntil: checkOutValidUntil,
    isActive: true
  })
  
  return {
    checkIn: checkInQR,
    checkOut: checkOutQR,
    validityMinutes
  }
}

// Static method to get active QR codes for an event
qrCodeSchema.statics.getActiveQRCodes = async function(eventId) {
  const now = new Date()
  
  return await this.find({
    eventId,
    isActive: true,
    validFrom: { $lte: now },
    validUntil: { $gte: now }
  }).sort({ type: 1 })
}

const QRCode = mongoose.model('QRCode', qrCodeSchema)

export default QRCode
