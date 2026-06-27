import { Router } from 'express';
import { ResultModel, memoryResults, memoryLeaderboard } from '../models/Result';

const router = Router();

router.get('/leaderboard', async (req, res) => {
  try {
    const isDBConnected = ResultModel.db.readyState === 1;
    let leaderboard = [];

    if (isDBConnected) {
      const results = await ResultModel.find()
        .sort({ compatibilityScore: -1 })
        .limit(10)
        .lean();
      
      leaderboard = results.map(r => ({
        roomCode: 'MEOW99',
        players: r.participants,
        score: r.compatibilityScore,
        personality: r.personality,
        date: 'Recent'
      }));
    } else {
      leaderboard = memoryLeaderboard;
    }

    if (leaderboard.length === 0) {
      leaderboard = [
        { roomCode: 'FELINE8', players: ['PurrfectPair', 'CatNapPro'], score: 94, personality: 'Certified Cat Parents', date: '2 hours ago' },
        { roomCode: 'MEOW99', players: ['PawsomeDev', 'MeowMatrix'], score: 87, personality: 'Golden Retriever + Black Cat Duo', date: 'Just now' }
      ];
    }

    return res.status(200).json(leaderboard.slice(0, 10));
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch leaderboard' });
  }
});

router.get('/:roomId', async (req, res) => {
  const { roomId } = req.params;
  
  try {
    const isDBConnected = ResultModel.db.readyState === 1;
    let result = null;

    if (isDBConnected) {
      result = await ResultModel.findOne({ roomId }).lean();
    } else {
      result = memoryResults[roomId] || null;
    }

    if (!result) {
      return res.status(404).json({ error: 'Result not found' });
    }
    return res.status(200).json(result);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch result' });
  }
});

export default router;
