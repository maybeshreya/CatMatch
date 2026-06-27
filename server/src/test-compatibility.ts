import { RoomService } from './services/roomService';
import { CompatibilityService } from './services/compatibilityService';
import mongoose from 'mongoose';

async function test() {
  console.log('Testing Compatibility calculation...');
  try {
    // 1. Create a room
    console.log('Creating room...');
    const room = await RoomService.createRoom('user123', 'Tester99', 8);
    const code = room.code;
    console.log('Room created with code:', code);

    // 2. Start the room
    console.log('Starting room...');
    const startedRoom = await RoomService.startRoom(code);
    console.log('Started room participants:', startedRoom.participants);

    // 3. Add swipes for the user and the AI partner
    console.log('Adding swipes...');
    for (const catId of startedRoom.catQueue) {
      await RoomService.addSwipe(code, 'user123', catId, 'right');
      await RoomService.addSwipe(code, 'simulated_partner_ai', catId, 'right');
    }

    // 4. Calculate compatibility
    console.log('Calculating compatibility...');
    const result = await CompatibilityService.calculateCompatibility(code);
    console.log('Compatibility calculation success! Result:', result);
  } catch (error) {
    console.error('Error during test:', error);
  } finally {
    // Close mongoose connection if active
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
  }
}

test();
