import { RoomModel, IRoom, memoryRooms } from '../models/Room';
import { ResultModel, IResult, memoryResults, memoryLeaderboard } from '../models/Result';
import { AIService } from './aiService';

export class CompatibilityService {
  private static isDBActive(): boolean {
    return ResultModel.db.readyState === 1;
  }

  static async calculateCompatibility(roomCode: string): Promise<any> {
    const cleanCode = roomCode.trim().toUpperCase();
    const isDB = this.isDBActive();

    // 1. Fetch Room state
    let room: any = null;
    if (isDB) {
      room = await RoomModel.findOne({ code: cleanCode });
    } else {
      room = memoryRooms[cleanCode] || null;
    }

    if (!room) {
      throw new Error('Room not found for compatibility calculation');
    }

    const totalCats = room.catQueue.length || 1;
    const swipes = room.swipes;

    // Separate swipes by user
    const playerA = room.participants[0];
    let playerB = room.participants[1];

    const swipesA = swipes.filter((s: any) => s.userId === playerA.userId);
    let swipesB: any[] = [];

    if (room.participants.length < 2) {
      playerB = {
        userId: 'user_mock_partner',
        displayName: 'MeowMatrix',
        joinedAt: new Date(),
        isConnected: false,
        isReady: true
      } as any;

      // Populate swipesB with simulated partner swipes for calculation
      swipesB = room.catQueue.map((catId: string) => {
        const swipeA = swipesA.find((s: any) => s.catId === catId);
        const directionA = swipeA ? swipeA.direction : 'right';
        
        let direction = directionA;
        if (Math.random() > 0.75) {
          direction = directionA === 'right' ? 'left' : directionA === 'left' ? 'right' : 'left';
        }

        const tA = swipeA ? new Date(swipeA.timestamp).getTime() : Date.now();
        const delay = 300 + Math.random() * 800;
        const timestamp = new Date(tA + delay);

        return {
          userId: 'user_mock_partner',
          catId,
          direction,
          timestamp
        };
      });
    } else {
      swipesB = swipes.filter((s: any) => s.userId === playerB.userId);
    }

    let matchedSwipes = 0;
    let sharedSupers = 0;
    let speedBonusMatches = 0;
    let totalSpeedDiff = 0;

    // Check matches for each cat in the queue
    room.catQueue.forEach((catId: string) => {
      const swipeA = swipesA.find((s: any) => s.catId === catId);
      const swipeB = swipesB.find((s: any) => s.catId === catId);

      if (swipeA && swipeB) {
        // Base Match: both swiped same direction
        if (swipeA.direction === swipeB.direction) {
          matchedSwipes++;
          if (swipeA.direction === 'super') {
            sharedSupers++;
          }
        }

        // Speed Difference: difference in timestamps
        const tA = new Date(swipeA.timestamp).getTime();
        const tB = new Date(swipeB.timestamp).getTime();
        const diff = Math.abs(tA - tB);
        totalSpeedDiff += diff;
        speedBonusMatches++;
      }
    });

    // Score formulas
    const baseScore = Math.round((matchedSwipes / totalCats) * 100);
    const superLikeBonus = Math.min(20, sharedSupers * 5);
    
    const avgSpeedDiff = speedBonusMatches > 0 ? totalSpeedDiff / speedBonusMatches : 2000;
    const speedBonus = avgSpeedDiff < 800 ? 10 : Math.max(0, Math.round((1 - (avgSpeedDiff / 2000)) * 10));

    const rawScore = baseScore + superLikeBonus + speedBonus;
    const finalScore = Math.max(0, Math.min(100, rawScore));

    // Personality assignment
    let personality = 'Chaotic Floof Duo';
    let rightCount = swipesA.filter((s: any) => s.direction === 'right').length;
    let leftCount = swipesA.filter((s: any) => s.direction === 'left').length;

    if (finalScore >= 85) {
      if (rightCount > leftCount) {
        personality = 'Certified Cat Parents';
      } else {
        personality = 'Discerning Purrfectionists';
      }
    } else if (finalScore >= 65) {
      personality = 'Chaotic Floof Duo';
    } else if (finalScore >= 40) {
      personality = 'Opposites Attract (Cats)';
    } else {
      personality = 'Cat Chaos Agents';
    }

    // Select pre-set meme template based on personality
    const memeTemplates: Record<string, string> = {
      'Certified Cat Parents': 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&auto=format&fit=crop&q=80',
      'Discerning Purrfectionists': 'https://images.unsplash.com/photo-1495360010541-f48722b34f7d?w=600&auto=format&fit=crop&q=80',
      'Chaotic Floof Duo': 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=600&auto=format&fit=crop&q=80',
      'Opposites Attract (Cats)': 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=600&auto=format&fit=crop&q=80',
      'Cat Chaos Agents': 'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=600&auto=format&fit=crop&q=80'
    };
    const memeImageUrl = memeTemplates[personality] || memeTemplates['Chaotic Floof Duo'];

    // 2. Call Gemini AI copywriter
    const aiResponse = await AIService.enrichResults(
      finalScore,
      personality,
      playerA.displayName,
      playerB.displayName,
      baseScore
    );

    // 3. Construct Result Payload
    const roomIdStr = room._id.toString();
    const resultData = {
      roomId: roomIdStr,
      participants: [playerA.userId, playerB.userId],
      compatibilityScore: finalScore,
      breakdown: {
        agreementRate: baseScore,
        superLikeBonus,
        speedBonus
      },
      personality,
      horoscope: aiResponse.horoscope,
      memeCaption: aiResponse.memeCaption,
      memeImageUrl,
      catAdvice: aiResponse.catAdvice,
      zodiacSign: aiResponse.zodiacSign,
      rulingHouse: aiResponse.rulingHouse,
      createdAt: new Date()
    };

    // 4. Save result
    let savedResult: any = null;
    if (isDB) {
      savedResult = await ResultModel.findOneAndUpdate(
        { roomId: roomIdStr },
        resultData,
        { upsert: true, new: true }
      );
      
      // Update room status to finished
      await RoomModel.findOneAndUpdate({ code: cleanCode }, { status: 'finished', finishedAt: new Date() });
      savedResult = savedResult.toObject();
    } else {
      const _id = 'res_' + Math.random().toString(36).substring(2, 11);
      savedResult = { _id, ...resultData };
      memoryResults[roomIdStr] = savedResult;
      
      // Update in-memory room status to finished
      memoryRooms[cleanCode].status = 'finished';
      memoryRooms[cleanCode].finishedAt = new Date();
    }

    // 5. Cache entry in global leaderboard list
    const leaderboardEntry = {
      roomCode: cleanCode,
      players: [playerA.displayName, playerB.displayName],
      score: finalScore,
      personality,
      date: 'Just now'
    };

    const isExist = memoryLeaderboard.some(l => l.roomCode === cleanCode);
    if (!isExist) {
      memoryLeaderboard.unshift(leaderboardEntry);
    }

    return savedResult;
  }
}
