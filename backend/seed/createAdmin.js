// Create Admin User Script
// Run with: node seed/createAdmin.js

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cvmp';

async function createAdminUser() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Admin user details
    const adminData = {
      name: 'System Administrator',
      email: 'admin@cvmp.com',
      passwordHash: await bcrypt.hash('admin123', 10),
      userType: 'admin',
      role: 'Admin',
      phone: '9876543210',
      status: 'active'
    };

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminData.email });
    
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists:');
      console.log(`   Email: ${existingAdmin.email}`);
      console.log(`   Name: ${existingAdmin.name}`);
      console.log(`   Role: ${existingAdmin.userType}`);
      
      // Update to ensure it has admin role
      if (existingAdmin.userType !== 'admin') {
        existingAdmin.userType = 'admin';
        existingAdmin.role = 'Admin';
        await existingAdmin.save();
        console.log('\n✅ Updated existing user to admin role');
      }
    } else {
      // Create new admin user
      const admin = await User.create(adminData);
      console.log('✅ Admin user created successfully!\n');
      console.log('📧 Email: admin@cvmp.com');
      console.log('🔑 Password: admin123');
      console.log(`👤 Name: ${admin.name}`);
      console.log(`🆔 User ID: ${admin._id}`);
    }

    console.log('\n🎯 You can now login with these credentials:');
    console.log('   Email: admin@cvmp.com');
    console.log('   Password: admin123');
    console.log('\n📊 Admin Dashboard will be accessible at /dashboard');

  } catch (error) {
    console.error('❌ Error creating admin user:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 MongoDB connection closed');
  }
}

createAdminUser();
