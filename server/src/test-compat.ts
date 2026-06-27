import { RoomService } from './services/roomService';
import { CompatibilityService } from './services/compatibilityService';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import dns from 'dns';

dns.setServers(['8.8.8.8', '1.1.1.1']);

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/catmatch';

async function runTest() {
  console.log('--- STARTING COMPATIBILITY INTEGRATION TEST ---');
  
  // 1. Connect mongoose (if available, else fallback is handled in roomService)
  try {
    console.log(`Attempting connection to MongoDB: ${MONGODB_URI}`);
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB connected.');
  } catch (err) {
    console.log('MongoDB not running, will proceed with in-memory fallback.');
  }

  try {
    const hostId = 'test_user_host_123';
    const hostName = 'Alice';
    
    // 2. Create Room
    console.log('Creating Room...');
    const room = await RoomService.createRoom(hostId, hostName, 8);
    console.log(`Room created successfully. Code: ${room.code}`);

    // 3. Start Room (adds simulated partner MeowMatrix)
    console.log('Starting Room...');
    const startedRoom = await RoomService.startRoom(room.code);
    console.log('Room started. Participants:', startedRoom.participants.map((p: any) => `${p.displayName} (${p.userId})`));

    // 4. Simulate swiping all cats in the queue
    console.log('Simulating swipes for Alice and MeowMatrix...');
    for (const catId of startedRoom.catQueue) {
      // Alice swipes right
      await RoomService.addSwipe(room.code, hostId, catId, 'right');
      // MeowMatrix swipes right
      await RoomService.addSwipe(room.code, 'simulated_partner_ai', catId, 'right');
    }
    console.log('Swipes logged successfully.');

    // 5. Run Compatibility Calculation
    console.log('Triggering Compatibility Engine...');
    const results = await CompatibilityService.calculateCompatibility(room.code);
    console.log('--- TEST COMPLETED SUCCESSFULLY ---');
    console.log('Calculated Score:', results.compatibilityScore);
    console.log('Personality Verdict:', results.personality);
    console.log('Zodiac Sign:', results.zodiacSign);
    console.log('Ruling House:', results.rulingHouse);
    console.log('Horoscope:', results.horoscope);
    console.log('Meme Caption:', results.memeCaption);
    console.log('Cat Advice:', results.catAdvice);
    
    // Cleanup room if using DB
    if (mongoose.connection.readyState === 1) {
      console.log('Cleaning up database room and result...');
      await RoomService.deleteRoom(room.code);
      // Clean up results
      const { ResultModel } = require('./models/Result');
      await ResultModel.deleteOne({ roomId: results.roomId });
    }
  } catch (error) {
    console.error('--- INTEGRATION TEST FAILED ---');
    console.error(error);
  } finally {
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
    process.exit(0);
  }
}

runTest();
