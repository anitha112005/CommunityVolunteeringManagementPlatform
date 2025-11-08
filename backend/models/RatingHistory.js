import mongoose from 'mongoose'

const ratingHistorySchema = new mongoose.Schema({
  volunteerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  eventType: {
    type: String,
    enum: ['Regular Event', 'Skilled Event'],
    required: true
  },
  date: {
    type: Date,
    default: Date.now,
    required: true,
    index: true
  },
  ratingChange: {
    type: Number,
    required: true
  },
  previousRating: {
    type: Number,
    required: true
  },
  newRating: {
    type: Number,
    required: true
  },
  reason: {
    type: String,
    enum: ['Event Completion', 'Event Cancellation', 'Badge Award', 'Penalty', 'Bonus'],
    default: 'Event Completion'
  },
  hoursContributed: {
    type: Number,
    default: 0
  },
  notes: {
    type: String
  }
}, {
  timestamps: true,
  collection: 'ratinghistories'
})

// Compound indexes for faster queries
ratingHistorySchema.index({ volunteerId: 1, date: -1 })
ratingHistorySchema.index({ eventId: 1, volunteerId: 1 }, { unique: true })

// Static method to get rating history for a volunteer
ratingHistorySchema.statics.getVolunteerHistory = async function(volunteerId, limit = 50) {
  return this.find({ volunteerId })
    .populate('eventId', 'title eventType category dateStart')
    .sort({ date: -1 })
    .limit(limit)
}

// Static method to calculate total rating change
ratingHistorySchema.statics.getTotalRatingChange = async function(volunteerId) {
  const result = await this.aggregate([
    { $match: { volunteerId: mongoose.Types.ObjectId(volunteerId) } },
    { $group: { _id: null, total: { $sum: '$ratingChange' } } }
  ])
  return result.length > 0 ? result[0].total : 0
}

const RatingHistory = mongoose.model('RatingHistory', ratingHistorySchema)
export default RatingHistory
