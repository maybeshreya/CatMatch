import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { UserModel, memoryUsers } from '../models/User';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'super_catmatch_secret_key_1234!';

router.post('/guest', async (req, res) => {
  const { displayName } = req.body;
  
  if (!displayName || !displayName.trim()) {
    return res.status(400).json({ error: 'Display name is required' });
  }

  const name = displayName.trim().substring(0, 15);
  let userId = '';

  try {
    const isDBConnected = UserModel.db.readyState === 1;

    if (isDBConnected) {
      const user = await UserModel.create({ displayName: name, isGuest: true });
      userId = user._id.toString();
    } else {
      // Memory Fallback
      userId = 'user_' + Math.random().toString(36).substring(2, 11);
      memoryUsers[userId] = {
        _id: userId,
        displayName: name,
        isGuest: true,
        createdAt: new Date()
      };
    }

    const token = jwt.sign({ userId, displayName: name }, JWT_SECRET, { expiresIn: '7d' });
    
    return res.status(200).json({
      token,
      user: {
        _id: userId,
        displayName: name,
        isGuest: true,
        createdAt: new Date().toISOString()
      }
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Guest login failed' });
  }
});

export default router;
