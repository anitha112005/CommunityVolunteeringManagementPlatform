import mongoose from 'mongoose'

const attendanceSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  registration: { type: mongoose.Schema.Types.ObjectId, ref: 'Registration' },
  
  // Check-in tracking
  checkInTime: { type: Date },
  checkInMethod: { 
    type: String, 
    enum: ['QR', 'manual', 'NFC'], 
    default: 'QR' 
  },
  
  // Check-out tracking
  checkOutTime: { type: Date },
  checkOutMethod: { 
    type: String, 
    enum: ['QR', 'manual', 'NFC'], 
    default: 'QR' 
  },
  
  // Attendance percentage calculation
  attendancePercentage: { 
    type: Number, 
    default: 0,
    min: 0,
    max: 100
  },
  
  // Hours calculation
  hoursLogged: { type: Number, default: 0 },
  
  // Status tracking
  status: { 
    type: String, 
    enum: ['pending', 'checked-in', 'completed', 'absent'], 
    default: 'pending' 
  },
  
  // Verification
  verified: { type: Boolean, default: false },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  // Rewards tracking
  rewardsAwarded: { type: Boolean, default: false },
  pointsAwarded: { type: Number, default: 0 },
  badgesAwarded: [{ type: String }],
  
  notes: { type: String, trim: true },
  location: {
    lat: { type: Number },
    lng: { type: Number }
  }
}, {
  timestamps: true,
  collection: 'attendances'
})

// Compound index to prevent duplicate attendance
attendanceSchema.index({ event: 1, user: 1 }, { unique: true })

// Indexes for common queries
attendanceSchema.index({ event: 1 })
attendanceSchema.index({ user: 1 })
attendanceSchema.index({ checkedInAt: 1 })

// Calculate hours and attendance percentage when data changes
attendanceSchema.pre('save', function(next) {
  // Calculate attendance percentage
  let percentage = 0
  if (this.checkInTime) {
    percentage += 50 // 50% for check-in
  }
  if (this.checkOutTime) {
    percentage += 50 // 50% for check-out
  }
  this.attendancePercentage = percentage
  
  // Update status based on attendance
  if (this.checkInTime && this.checkOutTime) {
    this.status = 'completed'
  } else if (this.checkInTime) {
    this.status = 'checked-in'
  }
  
  // Calculate hours if both check-in and check-out exist
  if (this.checkOutTime && this.checkInTime) {
    const hours = (this.checkOutTime - this.checkInTime) / (1000 * 60 * 60)
    this.hoursLogged = Math.round(hours * 10) / 10 // Round to 1 decimal
  }
  
  next()
})

const Attendance = mongoose.model('Attendance', attendanceSchema)
export default Attendance
