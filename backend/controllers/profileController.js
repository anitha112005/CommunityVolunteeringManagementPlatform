import User from '../models/User.js'
import Event from '../models/Event.js'

/**
 * Get user profile by ID
 */
export async function getProfile(req, res) {
  try {
    const user = await User.findById(req.params.userId).select('-passwordHash')
    if (!user) return res.status(404).json({ error: 'User not found' })
    
    res.json({ user })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
}

/**
 * Update user profile
 */
export async function updateProfile(req, res) {
  try {
    const userId = req.params.userId || req.userId
    
    // Only allow users to update their own profile (or admins)
    if (userId !== req.userId && req.userRole !== 'Admin') {
      return res.status(403).json({ error: 'Access denied' })
    }
    
    const user = await User.findById(userId)
    if (!user) return res.status(404).json({ error: 'User not found' })
    
    // Fields that can be updated by all roles
    const allowedUpdates = ['name', 'bio', 'phone', 'address', 'profilePhoto']
    
    // Role-specific fields
    if (user.role === 'Volunteer') {
      allowedUpdates.push('skills', 'interests', 'department')
    }
    
    if (user.role === 'Organizer') {
      allowedUpdates.push('organizationName', 'department')
    }
    
    if (user.role === 'NGO') {
      allowedUpdates.push('ngoName', 'ngoWebsite', 'ngoAddress', 'ngoRegistrationNumber')
    }
    
    // Update only allowed fields
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        user[key] = req.body[key]
      }
    })
    
    user.updatedAt = new Date()
    await user.save()
    
    const updated = await User.findById(userId).select('-passwordHash')
    
    // Return user object with id field (not _id)
    const userResponse = updated.toObject()
    userResponse.id = userResponse._id
    delete userResponse._id
    
    res.json(userResponse)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
}

/**
 * Upload profile photo (placeholder - you'll need to add file upload middleware)
 */
export async function uploadProfilePhoto(req, res) {
  try {
    const userId = req.userId
    const { photoUrl } = req.body // In real app, this would be uploaded file URL
    
    if (!photoUrl) {
      return res.status(400).json({ error: 'Photo URL required' })
    }
    
    const user = await User.findByIdAndUpdate(
      userId,
      { profilePhoto: photoUrl, updatedAt: new Date() },
      { new: true }
    ).select('-passwordHash')
    
    // Return user object with id field (not _id)
    const userResponse = user.toObject()
    userResponse.id = userResponse._id
    delete userResponse._id
    
    res.json({ profilePhoto: photoUrl, user: userResponse })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
}

/**
 * Get user dashboard data based on role
 */
export async function getDashboardData(req, res) {
  try {
    const user = await User.findById(req.userId)
      .populate('eventsAttended')
      .populate('eventsCreated')
      .select('-passwordHash')
    
    if (!user) return res.status(404).json({ error: 'User not found' })
    
    const dashboardData = {
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
        profilePhoto: user.profilePhoto
      }
    }
    
    // Role-specific dashboard data
    if (user.role === 'Volunteer') {
      // Fetch upcoming events (events that haven't ended yet)
      const currentDate = new Date()
      
      const upcomingEvents = await Event.find({
        dateEnd: { $gte: currentDate },
        status: { $in: ['Published', 'Ongoing', 'active'] }
      })
      .populate('organizer', 'name organizationName')
      .sort({ dateStart: 1 })
      .limit(6)
      
      dashboardData.totalHours = user.totalHours
      dashboardData.eventsAttended = user.eventsAttended?.length || 0
      dashboardData.certificates = user.certificates?.length || 0
      dashboardData.upcomingEvents = upcomingEvents
    }
    
    if (user.role === 'Organizer' || user.role === 'NGO') {
      const currentDate = new Date()
      
      // Fetch all events created by this organizer
      const myEvents = await Event.find({ organizer: req.userId })
        .populate('organizer', 'name organizationName')
        .sort({ dateStart: -1 })
      
      // Calculate stats
      const eventsCreated = myEvents.length
      const activeEvents = myEvents.filter(e => {
        const eventStart = new Date(e.dateStart)
        const eventEnd = new Date(e.dateEnd)
        return currentDate >= eventStart && currentDate <= eventEnd
      }).length
      
      // Get total volunteers from all events
      const totalVolunteers = myEvents.reduce((sum, event) => {
        return sum + (event.registeredCount || 0)
      }, 0)
      
      // Get pending approvals across all events
      const Registration = (await import('../models/Registration.js')).default
      const pendingApprovals = await Registration.countDocuments({
        event: { $in: myEvents.map(e => e._id) },
        status: 'pending'
      })
      
      dashboardData.eventsCreated = eventsCreated
      dashboardData.activeEvents = activeEvents
      dashboardData.totalVolunteers = totalVolunteers
      dashboardData.pendingApprovals = pendingApprovals
      dashboardData.myEvents = myEvents.slice(0, 5).map(event => ({
        _id: event._id,
        title: event.title,
        date: event.dateStart,
        location: event.location,
        volunteersNeeded: event.capacity,
        registeredVolunteers: event.registeredCount || 0
      }))
    }
    
    if (user.role === 'Admin') {
      dashboardData.totalUsers = await User.countDocuments()
      dashboardData.pendingNGOs = await User.countDocuments({ 
        role: 'NGO', 
        ngoApprovalStatus: 'pending' 
      })
    }
    
    res.json(dashboardData)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
}
