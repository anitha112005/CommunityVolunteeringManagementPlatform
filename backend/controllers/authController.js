import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { validateStudentRegistration } from '../utils/registrationValidator.js'

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_long_secret'

export async function register(req, res) {
  try {
    const { name, email, password, role = 'Volunteer', organizationName, ngoName, registrationNumber } = req.body
    if (!email || !password || !name) return res.status(400).json({ error: 'Missing fields' })

    const existing = await User.findOne({ email })
    if (existing) return res.status(400).json({ error: 'Email already registered' })

    const passwordHash = await bcrypt.hash(password, 10)
    
    // Build user object based on role
    const userData = {
      name,
      email,
      passwordHash,
      role,
      profilePhoto: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=10b981&color=fff&size=200`
    }
    
    // Validate registration number for Volunteers and Organizers
    if (role === 'Volunteer' || role === 'Organizer') {
      if (!registrationNumber) {
        return res.status(400).json({ error: `Registration number is required for ${role.toLowerCase()}s` })
      }

      // Validate registration number format and existence
      const validation = validateStudentRegistration(registrationNumber)
      if (!validation.valid) {
        return res.status(400).json({ error: validation.error })
      }

      // Check if registration number is already used
      const existingReg = await User.findOne({ registrationNumber: validation.registrationNumber })
      if (existingReg) {
        return res.status(400).json({ error: 'Registration number already registered' })
      }

      // Add registration fields for volunteers and organizers
      userData.registrationNumber = validation.registrationNumber
      userData.currentYear = validation.currentYear
      userData.academicYearStart = validation.academicYearStart
    }
    
    // Add role-specific fields
    if (role === 'Organizer' && organizationName) {
      userData.organizationName = organizationName
    }
    
    if (role === 'NGO' && ngoName) {
      userData.ngoName = ngoName
      userData.ngoApprovalStatus = 'pending' // NGOs need approval
    }
    
    // Admins must be created by existing admins (prevent unauthorized admin creation)
    if (role === 'Admin') {
      return res.status(403).json({ error: 'Admin accounts must be created by existing administrators' })
    }
    
    const user = await User.create(userData)
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' })
    
    res.json({ 
      token, 
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email, 
        role: user.role,
        profilePhoto: user.profilePhoto,
        verified: user.verified,
        ngoApprovalStatus: user.ngoApprovalStatus,
        registrationNumber: user.registrationNumber,
        currentYear: user.currentYear
      } 
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
}

export async function login(req, res) {
  try {
    const { email, username, password } = req.body
    console.log('🔐 Login attempt:', { email, username, hasPassword: !!password })
    
    if ((!email && !username) || !password) {
      console.log('❌ Missing fields:', { hasEmail: !!email, hasUsername: !!username, hasPassword: !!password })
      return res.status(400).json({ error: 'Missing fields' })
    }

    // Find user by email OR username
    const query = username ? { username } : { email }
    console.log('🔍 Searching for user with query:', query)
    
    // Debug: Check all users
    const allUsers = await User.find({}).select('email username role')
    console.log('📊 Total users in database:', allUsers.length)
    console.log('👥 All users:', allUsers.map(u => ({ email: u.email, username: u.username, role: u.role })))
    
    const user = await User.findOne(query)
    if (!user) {
      console.log('❌ User not found with query:', query)
      return res.status(400).json({ error: 'Invalid credentials' })
    }
    console.log('✅ User found:', { id: user._id, email: user.email, username: user.username, role: user.role })
    console.log('🔑 Password hash exists:', !!user.passwordHash, 'Length:', user.passwordHash?.length)

    if (!user.passwordHash) {
      console.log('❌ No password hash in database for this user!')
      return res.status(400).json({ error: 'Invalid credentials' })
    }

    const ok = await bcrypt.compare(password, user.passwordHash)
    console.log('🔐 Password comparison result:', ok)
    if (!ok) {
      console.log('❌ Password does not match')
      return res.status(400).json({ error: 'Invalid credentials' })
    }
    
    // Check if NGO account is approved
    if (user.role === 'NGO' && user.ngoApprovalStatus !== 'approved') {
      return res.status(403).json({ 
        error: 'Account pending approval', 
        message: 'Your NGO account is awaiting administrator approval. Please check back later.' 
      })
    }

    // Update academic year for volunteers (auto-increment after 1 year)
    if (user.role === 'Volunteer') {
      await user.updateAcademicYear()
    }

    // Record login activity
    await user.recordLogin()

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' })
    
    res.json({ 
      token, 
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email, 
        role: user.role,
        profilePhoto: user.profilePhoto,
        verified: user.verified,
        bio: user.bio,
        organizationName: user.organizationName,
        ngoName: user.ngoName,
        ngoApprovalStatus: user.ngoApprovalStatus,
        registrationNumber: user.registrationNumber,
        currentYear: user.currentYear
      } 
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
}

export async function me(req, res) {
  const user = await User.findById(req.userId).select('-passwordHash')
  if (!user) return res.status(404).json({ error: 'Not found' })
  
  // Return full profile based on role
  const profile = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    profilePhoto: user.profilePhoto,
    bio: user.bio,
    phone: user.phone,
    address: user.address,
    verified: user.verified,
    lastLogin: user.lastLogin,
    createdAt: user.createdAt
  }
  
  // Add role-specific fields
  if (user.role === 'Volunteer') {
    profile.registrationNumber = user.registrationNumber
    profile.currentYear = user.currentYear
    profile.academicYearStart = user.academicYearStart
    profile.skills = user.skills
    profile.interests = user.interests
    profile.totalHours = user.totalHours
    profile.certificates = user.certificates
    profile.eventsAttended = user.eventsAttended
  }
  
  if (user.role === 'Organizer') {
    profile.organizationName = user.organizationName
    profile.eventsCreated = user.eventsCreated
    profile.eventsManaged = user.eventsManaged
  }
  
  if (user.role === 'NGO') {
    profile.ngoName = user.ngoName
    profile.ngoRegistrationNumber = user.ngoRegistrationNumber
    profile.ngoWebsite = user.ngoWebsite
    profile.ngoAddress = user.ngoAddress
    profile.ngoApprovalStatus = user.ngoApprovalStatus
    profile.approvedAt = user.approvedAt
  }
  
  if (user.role === 'Admin') {
    profile.permissions = user.permissions
  }
  
  res.json({ user: profile })
}
