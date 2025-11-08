import mongoose from 'mongoose';
import User from '../models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cvmp';

async function getOrganizerUsernames() {
  try {
    console.log('🔍 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    const organizers = await User.find({ role: 'Organizer' })
      .select('username organizationName primaryOrganizerType organizerSubtypes')
      .sort({ primaryOrganizerType: 1, organizationName: 1 })
      .lean();

    console.log(`📊 Total Organizers: ${organizers.length}\n`);
    
    console.log('=' .repeat(80));
    console.log('ORGANIZER USERNAMES DATABASE');
    console.log('=' .repeat(80));
    console.log('\n');

    // Group by type
    const byType = {};
    organizers.forEach(org => {
      const type = org.primaryOrganizerType || 'unknown';
      if (!byType[type]) byType[type] = [];
      byType[type].push(org);
    });

    Object.keys(byType).sort().forEach(type => {
      const typeName = type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      console.log(`\n📁 ${typeName.toUpperCase()} (${byType[type].length})`);
      console.log('-'.repeat(80));
      
      byType[type].forEach((org, i) => {
        console.log(`${i + 1}. Username: ${org.username}`);
        console.log(`   Organization: ${org.organizationName}`);
        if (org.organizerSubtypes && org.organizerSubtypes.length > 0) {
          console.log(`   Specialization: ${org.organizerSubtypes[0].name}`);
        }
        console.log('');
      });
    });

    console.log('\n' + '='.repeat(80));
    console.log('QUICK REFERENCE - ALL USERNAMES');
    console.log('='.repeat(80));
    organizers.forEach((org, i) => {
      console.log(`${String(i + 1).padStart(2, ' ')}. ${org.username.padEnd(25, ' ')} | ${org.organizationName}`);
    });
    console.log('\n🔐 Password for all: password123\n');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');
  }
}

getOrganizerUsernames();
