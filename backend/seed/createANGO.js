// Create Anitha NGO User
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cvmp';

async function createAnithaNGO() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // NGO user details
    const ngoData = {
      name: 'Anitha NGO',
      email: 'anitha@ngo.com',
      username: 'anitha',
      passwordHash: await bcrypt.hash('password123', 10),
      role: 'NGO',
      verified: true,
      ngoApprovalStatus: 'approved',
      ngoName: 'Anitha Community Service NGO',
      ngoWebsite: 'https://anitha-ngo.org',
      phone: '+91 9876543220',
      address: 'Community Center, Guntur',
      totalHours: 0
    };

    // Check if NGO already exists
    const existingNGO = await User.findOne({ $or: [{ email: ngoData.email }, { username: ngoData.username }] });
    
    if (existingNGO) {
      console.log('⚠️  NGO user already exists:');
      console.log(`   Email: ${existingNGO.email}`);
      console.log(`   Username: ${existingNGO.username}`);
      console.log(`   Name: ${existingNGO.name}`);
      console.log(`   Role: ${existingNGO.role}`);
    } else {
      // Create new NGO user
      const ngo = await User.create(ngoData);
      console.log('✅ NGO user created successfully!\n');
      console.log('📧 Email: anitha@ngo.com');
      console.log('👤 Username: anitha');
      console.log('🔑 Password: password123');
      console.log(`🏢 NGO Name: ${ngo.ngoName}`);
      console.log(`🆔 User ID: ${ngo._id}`);
    }

    // List all NGO users
    const allNGOs = await User.find({ role: 'NGO' }).select('email username name ngoName');
    console.log(`\n📊 Total NGO users: ${allNGOs.length}`);
    allNGOs.forEach(ngo => {
      console.log(`   - @${ngo.username || 'no-username'} | ${ngo.email} | ${ngo.ngoName || ngo.name}`);
    });

    console.log('\n🎯 You can now login with:');
    console.log('   Username: anitha');
    console.log('   Email: anitha@ngo.com');
    console.log('   Password: password123');

  } catch (error) {
    console.error('❌ Error creating NGO user:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 MongoDB connection closed');
  }
}

createAnithaNGO();
