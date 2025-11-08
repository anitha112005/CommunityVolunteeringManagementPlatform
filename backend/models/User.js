import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  // Basic Info (All Roles)
  name: { type: String, required: true, trim: true },
  email: { type: String, required: false, unique: true, sparse: true, lowercase: true, trim: true },
  username: { type: String, required: false, unique: true, sparse: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['Volunteer', 'Organizer', 'NGO', 'Admin'], 
    default: 'Volunteer',
    required: true 
  },
  
  // Profile Information (All Roles)
  profilePhoto: { 
    type: String, 
    default: 'https://ui-avatars.com/api/?name=User&background=10b981&color=fff&size=200'
  },
  bio: { type: String, trim: true, maxlength: 500 },
  phone: { type: String, trim: true },
  address: { type: String, trim: true },
  verified: { type: Boolean, default: false },
  
  // Registration Number & Academic Year (Volunteers and Organizers)
  registrationNumber: { 
    type: String, 
    trim: true,
    uppercase: true,
    validate: {
      validator: function(v) {
        // Only validate if user is a volunteer/organizer and registration number is provided
        if (this.role !== 'Volunteer' && this.role !== 'Organizer') return true
        if (!v) return false
        
        // Format: 10 characters, at least 3 numbers and 2 letters (e.g., 231FA04534)
        if (v.length !== 10) return false
        
        const numbers = (v.match(/\d/g) || []).length
        const letters = (v.match(/[A-Z]/g) || []).length
        
        return numbers >= 3 && letters >= 2
      },
      message: 'Registration number must be exactly 10 characters with at least 3 numbers and 2 letters'
    }
  },
  department: {
    type: String,
    trim: true,
    enum: [
      '', 
      'Computer Science & Engineering (CSE)', 
      'Artificial Intelligence & Computer Science (ACSE)',
      'Artificial Intelligence & Machine Learning (AI&ML)',
      'Business Management (BM)',
      'Business Intelligence (BI)',
      'Bachelor of Business Administration (BBA)',
      'Bachelor of Laws (LLB)',
      'Bachelor of Science (BSc)',
      'Information Technology (IT)',
      'Electronics & Communication Engineering (ECE)',
      'Electrical & Electronics Engineering (EEE)',
      'Mechanical Engineering (ME)',
      'Civil Engineering (CE)',
      'Chemical Engineering',
      'Biotechnology',
      'Data Science',
      'Cyber Security',
      'Computer Applications (BCA/MCA)',
      'Commerce (BCom)',
      'Mathematics',
      'Physics',
      'Chemistry',
      'English',
      'Other'
    ]
  },
  currentYear: { 
    type: Number, 
    min: 1, 
    max: 5,
    default: 1 
  },
  academicYearStart: { 
    type: Date,
    default: Date.now 
  },
  skills: [{ type: String, trim: true }],
  interests: [{ type: String, trim: true }],
  totalHours: { type: Number, default: 0 },
  eventsAttended: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Event' }],
  
  // Gamification Fields (Volunteers)
  volunteerRating: { type: Number, default: 1000, min: 0 },
  totalPoints: { type: Number, default: 0 },
  badges: [{
    badgeId: { type: String, required: true },
    name: { type: String, required: true },
    tier: { type: String, enum: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'], default: 'Bronze' },
    description: { type: String },
    icon: { type: String },
    earnedAt: { type: Date, default: Date.now }
  }],
  regularEventsCompleted: { type: Number, default: 0 },
  skilledEventsCompleted: { type: Number, default: 0 },
  
  certificates: [{
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
    issuedDate: { type: Date },
    certificateUrl: { type: String },
    hours: { type: Number }
  }],
  
  // Organizer-Specific Fields
  organizationName: { type: String, trim: true },
  organizationType: { 
    type: String, 
    enum: ['Club', 'Society', 'NGO', 'Student Organization', 'Department', 'External Organization', 'Other'],
    trim: true 
  },
  eventsCreated: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Event' }],
  eventsManaged: { type: Number, default: 0 },
  
  // Organizer Primary Type & Specializations
  primaryOrganizerType: {
    type: String,
    enum: [
      '',
      'event_management',
      'community_service', 
      'environmental',
      'education',
      'healthcare',
      'disaster_relief',
      'technical',
      'creative',
      'specialized',
      'youth_engagement'
    ]
  },
  
  // Specific subtypes/specializations
  organizerSubtypes: [{
    name: { type: String, trim: true },
    category: { type: String, trim: true }, // e.g., "Event Planning & Logistics"
    experienceLevel: { 
      type: String, 
      enum: ['beginner', 'intermediate', 'expert'],
      default: 'intermediate'
    },
    yearsExperience: { type: Number, default: 0 }
  }],
  
  // Skills for smart matching
  organizerSkills: [{ type: String, trim: true }],
  
  // Legacy fields for backward compatibility
  expertise: {
    type: String,
    enum: ['', 'Education', 'Healthcare', 'Environment', 'Disaster Relief', 'Community Service', 'Social Welfare', 'Other']
  },
  
  // Operational details
  capacity: { type: Number, default: 5 }, // Max events they can handle simultaneously
  currentWorkload: { type: Number, default: 0 }, // Current active events
  performance: { type: Number, default: 100, min: 0, max: 100 }, // Performance rating
  operatingAreas: [{ type: String, trim: true }], // Locations they operate in
  maxDistance: { type: Number, default: 50 }, // km willing to travel
  availability: {
    type: String,
    enum: ['high', 'medium', 'low'],
    default: 'high'
  },
  
  // NGO-Specific Fields
  ngoName: { type: String, trim: true },
  ngoRegistrationNumber: { type: String, trim: true },
  ngoWebsite: { type: String, trim: true },
  ngoAddress: { type: String, trim: true },
  ngoVerificationDoc: { type: String }, // URL to verification document
  ngoApprovalStatus: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected'], 
    default: 'pending' 
  },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: { type: Date },
  
  // Admin-Specific Fields
  permissions: [{
    type: String,
    enum: ['manage_users', 'approve_ngos', 'moderate_events', 'view_analytics', 'system_settings']
  }],
  
  // Activity Tracking (All Roles)
  lastLogin: { type: Date },
  isActive: { type: Boolean, default: true },
  loginCount: { type: Number, default: 0 },
  
  // Timestamps
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true,
  collection: 'users'
})

// Indexes for faster queries
userSchema.index({ email: 1 })
userSchema.index({ role: 1 })
userSchema.index({ verified: 1 })
userSchema.index({ ngoApprovalStatus: 1 })
userSchema.index({ registrationNumber: 1 }, { sparse: true })

// Virtual for profile completion percentage
userSchema.virtual('profileCompletion').get(function() {
  let completed = 0
  let total = 6
  
  if (this.name) completed++
  if (this.email) completed++
  if (this.profilePhoto && !this.profilePhoto.includes('ui-avatars')) completed++
  if (this.phone) completed++
  if (this.bio) completed++
  if (this.address) completed++
  
  return Math.round((completed / total) * 100)
})

// Method to update last login
userSchema.methods.recordLogin = async function() {
  this.lastLogin = new Date()
  this.loginCount += 1
  await this.save()
}

// Method to check and update academic year for volunteers
userSchema.methods.updateAcademicYear = async function() {
  if (this.role !== 'Volunteer' || !this.academicYearStart) return
  
  const currentDate = new Date()
  const yearStart = new Date(this.academicYearStart)
  const yearsDiff = Math.floor((currentDate - yearStart) / (365.25 * 24 * 60 * 60 * 1000))
  
  // Update current year if a full academic year has passed
  if (yearsDiff > 0 && this.currentYear < 5) {
    const newYear = Math.min(this.currentYear + yearsDiff, 5)
    if (newYear !== this.currentYear) {
      this.currentYear = newYear
      await this.save()
    }
  }
}

const User = mongoose.model('User', userSchema)
export default User
