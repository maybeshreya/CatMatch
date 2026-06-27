import { Router, Response } from 'express';
import { RoomService } from '../services/roomService';
import { guestAuth, AuthenticatedRequest } from '../middleware/guestAuth';

const router = Router();

// Create a new room
router.post('/', guestAuth, async (req: AuthenticatedRequest, res: Response) => {
  const { catCount } = req.body;
  const user = req.user;

  if (!user) {
    return res.status(401).json({ error: 'User context not found' });
  }

  try {
    const room = await RoomService.createRoom(
      user.userId,
      user.displayName,
      parseInt(catCount) || 8
    );
    return res.status(201).json(room);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to create room' });
  }
});

// Fetch room details by code
router.get('/:code', guestAuth, async (req: AuthenticatedRequest, res: Response) => {
  const { code } = req.params;

  try {
    const room = await RoomService.getRoomByCode(code);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }
    return res.status(200).json(room);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch room' });
  }
});

// Validate joining a room (REST only)
router.post('/:code/join', guestAuth, async (req: AuthenticatedRequest, res: Response) => {
  const { code } = req.params;
  const user = req.user;

  if (!user) {
    return res.status(401).json({ error: 'User context not found' });
  }

  try {
    const room = await RoomService.getRoomByCode(code);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }
    
    if (room.status !== 'waiting') {
      return res.status(400).json({ error: 'Game already started' });
    }

    if (room.participants.length >= room.settings.maxParticipants && !room.participants.some((p: any) => p.userId === user.userId)) {
      return res.status(400).json({ error: 'Room is full' });
    }

    return res.status(200).json({ message: 'Room validation successful', code: room.code });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to validate joining room' });
  }
});

// Close a room
router.delete('/:code', guestAuth, async (req: AuthenticatedRequest, res: Response) => {
  const { code } = req.params;
  const user = req.user;

  if (!user) {
    return res.status(401).json({ error: 'User context not found' });
  }

  try {
    const room = await RoomService.getRoomByCode(code);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    if (room.hostId !== user.userId) {
      return res.status(403).json({ error: 'Only the host can close the room' });
    }

    await RoomService.deleteRoom(code);
    return res.status(200).json({ message: 'Room successfully closed' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to close room' });
  }
});

export default router;
