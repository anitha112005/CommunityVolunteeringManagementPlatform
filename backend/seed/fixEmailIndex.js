import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cvmp';

async function fixEmailIndex() {
  try {
    console.log('🔧 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    console.log('📋 Current indexes on users collection:');
    const indexes = await usersCollection.indexes();
    indexes.forEach(idx => {
      console.log(`   - ${idx.name}: ${JSON.stringify(idx.key)}`);
    });

    console.log('\n🗑️  Dropping email_1 unique index...');
    try {
      await usersCollection.dropIndex('email_1');
      console.log('✅ Email index dropped successfully');
    } catch (err) {
      if (err.codeName === 'IndexNotFound') {
        console.log('ℹ️  Email index already removed');
      } else {
        throw err;
      }
    }

    console.log('\n📋 Creating new sparse unique index for email...');
    await usersCollection.createIndex({ email: 1 }, { unique: true, sparse: true });
    console.log('✅ New sparse unique index created for email');

    console.log('\n📋 Creating sparse unique index for username...');
    await usersCollection.createIndex({ username: 1 }, { unique: true, sparse: true });
    console.log('✅ Sparse unique index created for username');

    console.log('\n📋 Final indexes on users collection:');
    const finalIndexes = await usersCollection.indexes();
    finalIndexes.forEach(idx => {
      console.log(`   - ${idx.name}: ${JSON.stringify(idx.key)}`);
    });

  } catch (error) {
    console.error('❌ Error fixing indexes:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Disconnected from MongoDB');
  }
}

fixEmailIndex();
