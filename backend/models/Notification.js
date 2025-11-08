import mongoose from 'mongoose'

const notificationSchema = new mongoose.Schema({
  recipientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  type: {
    type: String,
    enum: [
      'EVENT_REGISTERED',           // When volunteer registers for an event
      'REGISTRATION_APPROVED',      // When organizer approves volunteer
      'REGISTRATION_REJECTED',      // When organizer rejects volunteer
      'EVENT_REMINDER',             // Event reminder notifications
      'EVENT_CANCELLED',            // When event is cancelled
      'EVENT_UPDATED',              // When event details change
      'NEW_EVENT',                  // When new event is created
      'BADGE_EARNED'                // When volunteer earns a new badge
    ],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  relatedEventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event'
  },
  registrationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Registration'
  },
  isRead: {
    type: Boolean,
    default: false,
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
}, { 
  timestamps: true,
  collection: 'notifications'
})

// Compound indexes for faster queries
notificationSchema.index({ recipientId: 1, isRead: 1, createdAt: -1 })
notificationSchema.index({ recipientId: 1, type: 1 })

// Virtual for age of notification
notificationSchema.virtual('age').get(function() {
  return Date.now() - this.createdAt
})

const Notification = mongoose.model('Notification', notificationSchema)

export default Notification
