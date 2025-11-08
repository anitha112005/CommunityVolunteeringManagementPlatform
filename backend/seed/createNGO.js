// Create NGO User Script
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cvmp';

async function createNGOUser() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Check current users
    const userCount = await User.countDocuments();
    console.log(`📊 Current users in database: ${userCount}`);

    // NGO user details
    const ngoData = {
      name: 'Vignan Seva NGO',
      email: 'seva@vignan.edu',
      passwordHash: await bcrypt.hash('password123', 10),
      role: 'NGO',
      verified: true,
      ngoApprovalStatus: 'approved',
      ngoName: 'Vignan Seva NGO',
      ngoWebsite: 'https://vignan.ac.in/seva',
      phone: '+91 9876543213',
      address: 'Vignan University Campus, Guntur',
      totalHours: 500
    };

    // Check if NGO already exists
    const existingNGO = await User.findOne({ email: ngoData.email });
    
    if (existingNGO) {
      console.log('⚠️  NGO user already exists:');
      console.log(`   Email: ${existingNGO.email}`);
      console.log(`   Name: ${existingNGO.name}`);
      console.log(`   Role: ${existingNGO.role}`);
    } else {
      // Create new NGO user
      const ngo = await User.create(ngoData);
      console.log('✅ NGO user created successfully!\n');
      console.log('📧 Email: seva@vignan.edu');
      console.log('🔑 Password: password123');
      console.log(`👤 Name: ${ngo.name}`);
      console.log(`🆔 User ID: ${ngo._id}`);
    }

    // List all users
    const allUsers = await User.find({}).select('email role name');
    console.log(`\n📊 Total users now: ${allUsers.length}`);
    allUsers.forEach(user => {
      console.log(`   - ${user.email} (${user.role}) - ${user.name}`);
    });

    console.log('\n🎯 You can now login with:');
    console.log('   Email: seva@vignan.edu');
    console.log('   Password: password123');

  } catch (error) {
    console.error('❌ Error creating NGO user:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 MongoDB connection closed');
  }
}

createNGOUser();
