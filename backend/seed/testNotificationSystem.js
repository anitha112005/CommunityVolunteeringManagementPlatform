import mongoose from 'mongoose';
import User from '../models/User.js';
import Event from '../models/Event.js';
import Notification from '../models/Notification.js';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cvmp';

async function testNotificationSystem() {
  try {
    console.log('🧪 Testing Notification System\n');
    console.log('=' .repeat(80));
    
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Step 1: Find test organizer
    console.log('📋 Step 1: Finding test organizer (eventpro_logistics)...');
    const organizer = await User.findOne({ 
      username: 'eventpro_logistics',
      role: 'Organizer'
    }).select('_id username name organizationName email');

    if (!organizer) {
      console.log('❌ Organizer not found!');
      process.exit(1);
    }

    console.log('✅ Found organizer:');
    console.log(`   ID: ${organizer._id}`);
    console.log(`   Username: ${organizer.username}`);
    console.log(`   Organization: ${organizer.organizationName}`);
    console.log('');

    // Step 2: Find test NGO
    console.log('📋 Step 2: Finding test NGO...');
    const ngo = await User.findOne({ role: 'NGO' }).select('_id name ngoName email');
    
    if (!ngo) {
      console.log('❌ No NGO found! Please create an NGO account first.');
      process.exit(1);
    }

    console.log('✅ Found NGO:');
    console.log(`   ID: ${ngo._id}`);
    console.log(`   Name: ${ngo.ngoName || ngo.name}`);
    console.log('');

    // Step 3: Create test event with organizer assignment
    console.log('📋 Step 3: Creating test event...');
    const testEvent = await Event.create({
      title: 'Test Event - Notification System',
      description: 'Testing notification system for organizer assignments',
      eventType: 'Regular Event',
      category: 'Community Service',
      location: 'Mumbai, Maharashtra',
      address: 'Test Location, Mumbai',
      dateStart: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      dateEnd: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000), // +4 hours
      capacity: 50,
      organizer: ngo._id,
      createdBy: ngo._id,
      status: 'Published',
      assignmentType: 'manual',
      assignedOrganizers: [{
        organizerId: organizer._id,
        assignedBy: ngo._id,
        assignedAt: new Date(),
        status: 'pending',
        notes: 'Test assignment for notification system'
      }]
    });

    console.log('✅ Event created:');
    console.log(`   Event ID: ${testEvent._id}`);
    console.log(`   Title: ${testEvent.title}`);
    console.log('');

    // Step 4: Create notification
    console.log('📋 Step 4: Creating notification...');
    const notification = await Notification.create({
      recipientId: organizer._id,
      senderId: ngo._id,
      type: 'NEW_EVENT',
      title: '🎯 New Event Assignment',
      content: `${ngo.ngoName || ngo.name} has assigned you to organize "${testEvent.title}". Location: ${testEvent.location}. Date: ${new Date(testEvent.dateStart).toLocaleDateString()}. Please review and respond.`,
      relatedEventId: testEvent._id,
      isRead: false
    });

    console.log('✅ Notification created:');
    console.log(`   Notification ID: ${notification._id}`);
    console.log(`   Recipient: ${organizer.username} (${organizer._id})`);
    console.log(`   Type: ${notification.type}`);
    console.log(`   Title: ${notification.title}`);
    console.log('');

    // Step 5: Verify notification
    console.log('📋 Step 5: Verifying notification in database...');
    const verifyNotification = await Notification.findById(notification._id)
      .populate('recipientId', 'username organizationName')
      .populate('senderId', 'name ngoName')
      .populate('relatedEventId', 'title location');

    if (verifyNotification) {
      console.log('✅ Notification verified in database:');
      console.log(`   Recipient: ${verifyNotification.recipientId.username}`);
      console.log(`   Sender: ${verifyNotification.senderId.ngoName || verifyNotification.senderId.name}`);
      console.log(`   Event: ${verifyNotification.relatedEventId.title}`);
      console.log(`   Read Status: ${verifyNotification.isRead ? 'Read' : 'Unread'}`);
      console.log('');
    }

    // Step 6: Check all notifications for this organizer
    console.log('📋 Step 6: Checking all notifications for organizer...');
    const allNotifications = await Notification.find({ recipientId: organizer._id })
      .populate('senderId', 'name ngoName')
      .populate('relatedEventId', 'title')
      .sort({ createdAt: -1 })
      .limit(10);

    console.log(`✅ Found ${allNotifications.length} total notification(s) for ${organizer.username}:`);
    allNotifications.forEach((notif, index) => {
      console.log(`   ${index + 1}. [${notif.type}] ${notif.title}`);
      console.log(`      Content: ${notif.content.substring(0, 80)}...`);
      console.log(`      Created: ${notif.createdAt.toLocaleString()}`);
      console.log(`      Read: ${notif.isRead ? 'Yes' : 'No'}`);
      console.log('');
    });

    console.log('=' .repeat(80));
    console.log('🎉 TEST COMPLETED SUCCESSFULLY!\n');
    console.log('✅ Summary:');
    console.log(`   • Organizer found: ${organizer.username}`);
    console.log(`   • Event created: ${testEvent._id}`);
    console.log(`   • Notification created: ${notification._id}`);
    console.log(`   • Notification verified in database`);
    console.log(`   • Total notifications for organizer: ${allNotifications.length}`);
    console.log('');
    console.log('🔐 To test in UI:');
    console.log(`   1. Login as: ${organizer.username}`);
    console.log(`   2. Password: password123`);
    console.log(`   3. Go to Notifications page`);
    console.log(`   4. You should see: "${notification.title}"`);
    console.log('');

  } catch (error) {
    console.error('❌ Error testing notification system:', error);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');
  }
}

testNotificationSystem();
