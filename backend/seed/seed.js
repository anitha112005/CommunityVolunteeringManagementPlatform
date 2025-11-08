import mongoose from 'mongoose'
import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'

import User from '../models/User.js'
import Event from '../models/Event.js'
import Registration from '../models/Registration.js'
import Attendance from '../models/Attendance.js'

dotenv.config()
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cvmp'

async function main() {
  try {
    console.log('🔗 Connecting to MongoDB Atlas...')
    await mongoose.connect(MONGO_URI)
    console.log('✅ Connected to MongoDB Atlas')
    console.log(`📊 Database: ${mongoose.connection.name}`)

    // Clear existing data
    console.log('\n🗑️  Clearing existing data...')
    await User.deleteMany({})
    await Event.deleteMany({})
    await Registration.deleteMany({})
    await Attendance.deleteMany({})
    console.log('✅ Existing data cleared')

    // Create password hash
    const password = await bcrypt.hash('password123', 10)

    // Create Users
    console.log('\n👥 Creating users...')
    const admin = await User.create({
      name: 'Platform Admin',
      email: 'admin@vignan.edu',
      passwordHash: password,
      role: 'Admin',
      verified: true,
      phone: '+91 9876543210',
      totalHours: 0
    })

    const organizer1 = await User.create({
      name: 'Priya Singh',
      email: 'priya.singh@vignan.edu',
      passwordHash: password,
      role: 'Organizer',
      verified: true,
      phone: '+91 9876543211',
      skills: ['Event Management', 'Coordination'],
      totalHours: 150
    })

    const organizer2 = await User.create({
      name: 'Rajesh Kumar',
      email: 'rajesh.kumar@vignan.edu',
      passwordHash: password,
      role: 'Organizer',
      verified: true,
      phone: '+91 9876543212',
      skills: ['Community Outreach'],
      totalHours: 120
    })

    const ngo = await User.create({
      name: 'Vignan Seva NGO',
      email: 'seva@vignan.edu',
      passwordHash: password,
      role: 'NGO',
      verified: true,
      ngoApprovalStatus: 'approved',
      ngoName: 'Vignan Seva NGO',
      ngoWebsite: 'https://vignan.ac.in/seva',
      phone: '+91 9876543213',
      address: 'Vignan University Campus, Guntur',
      totalHours: 500
    })

    const volunteer1 = await User.create({
      name: 'Aisha Khan',
      email: 'aisha.khan@vignan.edu',
      passwordHash: password,
      role: 'Volunteer',
      verified: true,
      phone: '+91 9876543214',
      skills: ['Teaching', 'First Aid'],
      interests: ['Education', 'Health'],
      totalHours: 45
    })

    const volunteer2 = await User.create({
      name: 'Rahul Verma',
      email: 'rahul.verma@vignan.edu',
      passwordHash: password,
      role: 'Volunteer',
      verified: true,
      phone: '+91 9876543215',
      skills: ['Gardening', 'Environmental Science'],
      interests: ['Environment', 'Clean-up'],
      totalHours: 30
    })

    const volunteer3 = await User.create({
      name: 'Sneha Reddy',
      email: 'sneha.reddy@vignan.edu',
      passwordHash: password,
      role: 'Volunteer',
      phone: '+91 9876543216',
      skills: ['Communication', 'Social Media'],
      interests: ['Community Service'],
      totalHours: 20
    })

    console.log(`✅ Created ${await User.countDocuments()} users`)

    // Create Events
    console.log('\n📅 Creating events...')
    
    const event1 = await Event.create({
      title: 'Beach Cleanup Drive - North Shore',
      description: 'Join us to remove litter and restore coastal health. We will provide gloves, bags, and refreshments. This is a great opportunity to contribute to environmental conservation.',
      category: 'Clean-up',
      location: 'North Shore Beach, Guntur',
      address: 'Beach Road, North Shore, Guntur - 522001',
      coordinates: { lat: 16.3067, lng: 80.4365 },
      dateStart: new Date('2025-11-15T08:00:00'),
      dateEnd: new Date('2025-11-15T12:00:00'),
      capacity: 50,
      organizer: organizer1._id,
      createdBy: organizer1._id,
      registeredCount: 18,
      attendedCount: 15,
      status: 'Published',
      requiredSkills: [],
      tags: ['environment', 'beach', 'cleanup'],
      impact: {
        people: 15,
        trees: 0,
        wasteCollected: 120,
        hoursContributed: 60
      }
    })

    const event2 = await Event.create({
      title: 'Free Health Camp - Riverside Community',
      description: 'Basic health checkups and awareness sessions for locals. Medical professionals will provide free consultations, BP checks, and distribute medicines.',
      category: 'Health',
      location: 'Riverside Community Hall',
      address: 'Community Hall, Riverside Colony, Guntur - 522002',
      coordinates: { lat: 16.3100, lng: 80.4400 },
      dateStart: new Date('2025-11-20T09:30:00'),
      dateEnd: new Date('2025-11-20T15:00:00'),
      capacity: 30,
      organizer: ngo._id,
      createdBy: ngo._id,
      registeredCount: 24,
      attendedCount: 22,
      status: 'Published',
      requiredSkills: ['First Aid', 'Medical Knowledge'],
      tags: ['health', 'medical', 'community'],
      impact: {
        people: 200,
        trees: 0,
        wasteCollected: 0,
        hoursContributed: 143
      }
    })

    const event3 = await Event.create({
      title: 'Tree Planting Drive - Green Park',
      description: 'Plant saplings and learn about aftercare. Help us make the campus greener! Each volunteer will plant at least 3 trees.',
      category: 'Environment',
      location: 'Green Park, Vignan University',
      address: 'Vignan University Campus, Vadlamudi, Guntur - 522213',
      coordinates: { lat: 16.4464, lng: 80.5219 },
      dateStart: new Date('2025-12-01T07:00:00'),
      dateEnd: new Date('2025-12-01T11:00:00'),
      capacity: 100,
      organizer: organizer2._id,
      createdBy: organizer2._id,
      registeredCount: 60,
      attendedCount: 0,
      status: 'Published',
      requiredSkills: [],
      tags: ['trees', 'environment', 'plantation'],
      impact: {
        people: 60,
        trees: 150,
        wasteCollected: 0,
        hoursContributed: 0
      }
    })

    const event4 = await Event.create({
      title: 'Rural Education Workshop',
      description: 'Teaching basic literacy and digital skills to children in nearby villages. Volunteers will conduct interactive sessions.',
      category: 'Education',
      location: 'Pedakakani Village School',
      address: 'Government Primary School, Pedakakani Village, Guntur',
      coordinates: { lat: 16.2500, lng: 80.3800 },
      dateStart: new Date('2025-11-25T10:00:00'),
      dateEnd: new Date('2025-11-25T15:00:00'),
      capacity: 25,
      organizer: organizer1._id,
      createdBy: organizer1._id,
      registeredCount: 15,
      attendedCount: 0,
      status: 'Published',
      requiredSkills: ['Teaching', 'Communication'],
      tags: ['education', 'children', 'rural'],
      impact: {
        people: 0,
        trees: 0,
        wasteCollected: 0,
        hoursContributed: 0
      }
    })

    const event5 = await Event.create({
      title: 'Food Distribution Drive',
      description: 'Distribute food packets to homeless people in the city. We will prepare and pack 500+ meal kits.',
      category: 'Community Service',
      location: 'City Railway Station Area',
      address: 'Guntur Railway Station, Guntur - 522004',
      coordinates: { lat: 16.3020, lng: 80.4360 },
      dateStart: new Date('2025-12-05T18:00:00'),
      dateEnd: new Date('2025-12-05T21:00:00'),
      capacity: 40,
      organizer: ngo._id,
      createdBy: ngo._id,
      registeredCount: 0,
      attendedCount: 0,
      status: 'Published',
      requiredSkills: [],
      tags: ['food', 'homeless', 'community'],
      impact: {
        people: 0,
        trees: 0,
        wasteCollected: 0,
        hoursContributed: 0
      }
    })

    console.log(`✅ Created ${await Event.countDocuments()} events`)

    // Create Registrations
    console.log('\n📝 Creating registrations...')
    
    await Registration.create({ event: event1._id, user: volunteer1._id, status: 'approved', roleAssigned: 'Team Leader' })
    await Registration.create({ event: event1._id, user: volunteer2._id, status: 'approved', roleAssigned: 'Volunteer' })
    await Registration.create({ event: event1._id, user: volunteer3._id, status: 'approved', roleAssigned: 'Volunteer' })
    
    await Registration.create({ event: event2._id, user: volunteer1._id, status: 'approved', roleAssigned: 'Medical Assistant' })
    await Registration.create({ event: event2._id, user: volunteer3._id, status: 'approved', roleAssigned: 'Registration Desk' })
    
    await Registration.create({ event: event3._id, user: volunteer1._id, status: 'approved', roleAssigned: 'Volunteer' })
    await Registration.create({ event: event3._id, user: volunteer2._id, status: 'approved', roleAssigned: 'Volunteer' })
    await Registration.create({ event: event3._id, user: volunteer3._id, status: 'pending', roleAssigned: 'Volunteer' })
    
    await Registration.create({ event: event4._id, user: volunteer1._id, status: 'approved', roleAssigned: 'Teacher' })

    console.log(`✅ Created ${await Registration.countDocuments()} registrations`)

    // Create Sample Attendance
    console.log('\n✅ Creating attendance records...')
    
    await Attendance.create({
      event: event1._id,
      user: volunteer1._id,
      checkedInAt: new Date('2025-11-15T08:15:00'),
      checkedOutAt: new Date('2025-11-15T12:00:00'),
      hoursContributed: 3.75,
      checkInMethod: 'QR',
      verified: true
    })

    await Attendance.create({
      event: event1._id,
      user: volunteer2._id,
      checkedInAt: new Date('2025-11-15T08:30:00'),
      checkedOutAt: new Date('2025-11-15T12:00:00'),
      hoursContributed: 3.5,
      checkInMethod: 'manual',
      verified: true
    })

    await Attendance.create({
      event: event2._id,
      user: volunteer1._id,
      checkedInAt: new Date('2025-11-20T09:45:00'),
      checkedOutAt: new Date('2025-11-20T15:30:00'),
      hoursContributed: 5.75,
      checkInMethod: 'QR',
      verified: true
    })

    console.log(`✅ Created ${await Attendance.countDocuments()} attendance records`)

    // Summary
    console.log('\n' + '='.repeat(50))
    console.log('🎉 SEED DATA CREATED SUCCESSFULLY!')
    console.log('='.repeat(50))
    console.log('\n📊 Summary:')
    console.log(`   - Users: ${await User.countDocuments()}`)
    console.log(`   - Events: ${await Event.countDocuments()}`)
    console.log(`   - Registrations: ${await Registration.countDocuments()}`)
    console.log(`   - Attendance: ${await Attendance.countDocuments()}`)
    
    console.log('\n🔐 Test Accounts (password: password123):')
    console.log(`   Admin:      ${admin.email}`)
    console.log(`   Organizer:  ${organizer1.email}`)
    console.log(`   NGO:        ${ngo.email}`)
    console.log(`   Volunteer:  ${volunteer1.email}`)
    
    console.log('\n✅ Database seeding completed!')
    console.log('🚀 You can now start your backend server: npm start\n')

    await mongoose.connection.close()
    process.exit(0)
  } catch (err) {
    console.error('❌ Error seeding database:', err)
    process.exit(1)
  }
}

main()
