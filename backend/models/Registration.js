import mongoose from 'mongoose'

const registrationSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  roleAssigned: { type: String, trim: true },
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected', 'waitlisted', 'cancelled'], 
    default: 'pending' 
  },
  notes: { type: String, trim: true },
  registeredAt: { type: Date, default: Date.now },
  approvedAt: { type: Date },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true,
  collection: 'registrations'
})

// Compound index to prevent duplicate registrations
registrationSchema.index({ event: 1, user: 1 }, { unique: true })

// Index for queries
registrationSchema.index({ status: 1 })
registrationSchema.index({ event: 1 })
registrationSchema.index({ user: 1 })

const Registration = mongoose.model('Registration', registrationSchema)
export default Registration
