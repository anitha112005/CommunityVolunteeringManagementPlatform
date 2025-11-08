import mongoose from 'mongoose'

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  
  // NEW: Event Type Classification
  eventType: {
    type: String,
    enum: ['Regular Event', 'Skilled Event'],
    required: true,
    default: 'Regular Event'
  },
  
  category: { 
    type: String, 
    enum: ['Clean-up', 'Health', 'Education', 'Environment', 'Community Service', 'Other'],
    default: 'Other'
  },
  location: { type: String, required: true, trim: true },
  address: { type: String, trim: true },
  coordinates: {
    lat: { type: Number },
    lng: { type: Number }
  },
  dateStart: { type: Date, required: true },
  dateEnd: { type: Date, required: true },
  capacity: { type: Number, required: true, min: 1 },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // NGO or Organizer who created
  registeredCount: { type: Number, default: 0 },
  attendedCount: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['Draft', 'Published', 'Ongoing', 'Completed', 'Cancelled'],
    default: 'Draft'
  },
  requiredSkills: [{ type: String, trim: true }],
  tags: [{ type: String, trim: true }],
  
  // Assignment System for NGO → Organizer workflow
  assignmentType: {
    type: String,
    enum: ['direct', 'auto', 'manual', 'multiple'],
    default: 'direct' // direct = NGO manages, others = assigned to organizers
  },
  assignedOrganizers: [{
    organizerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    assignedAt: { type: Date, default: Date.now },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // NGO who assigned
    status: { 
      type: String, 
      enum: ['pending', 'accepted', 'rejected', 'completed'],
      default: 'pending'
    },
    respondedAt: { type: Date },
    // For split events - specific responsibilities
    assignedVolunteers: { type: Number },
    assignedLocation: { type: String },
    specificResponsibilities: [{ type: String }],
    notes: { type: String }
  }],
  
  // Visibility control
  visibleToAllOrganizers: { type: Boolean, default: false }, // false = only assigned see it
  
  photos: [{ type: String }],
  gallery: [{
    url: { type: String, required: true },
    caption: { type: String, trim: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    uploadedAt: { type: Date, default: Date.now }
  }],
  impact: {
    people: { type: Number, default: 0 },
    trees: { type: Number, default: 0 },
    wasteCollected: { type: Number, default: 0 },
    hoursContributed: { type: Number, default: 0 }
  },
  
  // Sub-event support for NGO event splitting
  hasSubEvents: { type: Boolean, default: false },
  subEvents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Event' }],
  parentEvent: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
  isSubEvent: { type: Boolean, default: false },
  subEventIndex: { type: Number },
  splitType: { 
    type: String, 
    enum: ['geographical', 'capacity', 'equal', 'time_based'],
    default: 'equal'
  },
  splitConfig: { type: mongoose.Schema.Types.Mixed },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true,
  collection: 'events'
})

// Indexes for common queries
eventSchema.index({ dateStart: 1 })
eventSchema.index({ eventType: 1 })
eventSchema.index({ category: 1 })
eventSchema.index({ status: 1 })
eventSchema.index({ organizer: 1 })

const Event = mongoose.model('Event', eventSchema)
export default Event
