import mongoose from 'mongoose';
import User from '../models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cvmp';

async function verifyOrganizers() {
  try {
    console.log('🔍 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    const organizers = await User.find({ role: 'Organizer' })
      .select('name username organizationName primaryOrganizerType organizerSubtypes')
      .lean();

    console.log(`📊 Total Organizers in Database: ${organizers.length}\n`);
    
    console.log('📋 List of All Organizers:\n');
    organizers.forEach((org, i) => {
      console.log(`${i + 1}. ${org.organizationName || org.name}`);
      console.log(`   Type: ${org.primaryOrganizerType}`);
      console.log(`   Username: ${org.username}`);
      if (org.organizerSubtypes && org.organizerSubtypes.length > 0) {
        console.log(`   Specialization: ${org.organizerSubtypes[0].name}`);
      }
      console.log('');
    });

    // Count by type
    const typeCount = {};
    organizers.forEach(org => {
      const type = org.primaryOrganizerType || 'unknown';
      typeCount[type] = (typeCount[type] || 0) + 1;
    });

    console.log('📈 Breakdown by Type:');
    Object.keys(typeCount).sort().forEach(type => {
      console.log(`   ${type}: ${typeCount[type]}`);
    });

  } catch (error) {
    console.error('❌ Error verifying organizers:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Disconnected from MongoDB');
  }
}

verifyOrganizers();
