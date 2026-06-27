import { Router } from 'express';
import { generateCatProfile } from '../utils/catGenerator';

const router = Router();

const DEFAULT_FALLBACK_CATS = [
  {
    _id: 'cat_f1',
    name: 'Sir Pounce, III',
    description: 'Expert biscuit maker & professional napper. Enjoys sunny spots and judging humans.',
    imageUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&auto=format&fit=crop&q=80',
    tags: ['4.2 Miles', 'Loves Tuna', 'Zoomies Expert'],
    source: 'Unsplash'
  },
  {
    _id: 'cat_f2',
    name: 'Whiskers McGillicuddy',
    description: 'Specializes in high-speed hallway sprints at 3:00 AM. Opinionated about wet food brands.',
    imageUrl: 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=600&auto=format&fit=crop&q=80',
    tags: ['0.8 Miles', '3AM Zoomies', 'Fluffy'],
    source: 'Unsplash'
  },
  {
    _id: 'cat_f3',
    name: 'Princess Barnaby',
    description: 'Looks like a cloud, behaves like a hurricane. Will knock your glass off the table with eye contact.',
    imageUrl: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=600&auto=format&fit=crop&q=80',
    tags: ['1.5 Miles', 'Chonky', 'Chaotic Good'],
    source: 'Unsplash'
  },
  {
    _id: 'cat_f4',
    name: 'Madame Shadow',
    description: 'A mysterious void that only speaks in soft chirps. Obsessed with cardboard boxes.',
    imageUrl: 'https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13?w=600&auto=format&fit=crop&q=80',
    tags: ['3.1 Miles', 'Cardboard Lover', 'Void Energy'],
    source: 'Unsplash'
  },
  {
    _id: 'cat_f5',
    name: 'Captain Cheddar',
    description: 'Extremely orange. Zero thoughts behind those beautiful eyes. Purrs like a diesel engine.',
    imageUrl: 'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=600&auto=format&fit=crop&q=80',
    tags: ['2.7 Miles', 'Single Braincell', 'Loves Cuddles'],
    source: 'Unsplash'
  },
  {
    _id: 'cat_f6',
    name: 'Mochi',
    description: 'Professional blanket inspector. Demands chin scratches but only on her terms.',
    imageUrl: 'https://images.unsplash.com/photo-1519052537078-e6302a4968d4?w=600&auto=format&fit=crop&q=80',
    tags: ['0.2 Miles', 'Aggressive Napper', 'Polite'],
    source: 'Unsplash'
  }
];

router.get('/', async (req, res) => {
  const { ids, count } = req.query;

  if (ids) {
    const idList = (ids as string).split(',');
    try {
      const isDBConnected = require('../models/Cat').CatModel.db.readyState === 1;
      if (isDBConnected) {
        const { CatModel } = require('../models/Cat');
        const cats = await CatModel.find({ _id: { $in: idList } }).lean();
        const orderedCats = idList.map(id => cats.find((c: any) => c._id.toString() === id)).filter(Boolean);
        return res.status(200).json(orderedCats);
      } else {
        const orderedCats = idList.map((id, index) => {
          const baseId = id.split('_copy_')[0];
          const fallback = DEFAULT_FALLBACK_CATS.find(c => c._id === baseId || c._id === id);
          if (fallback) {
            return { ...fallback, _id: id };
          } else {
            const template = DEFAULT_FALLBACK_CATS[index % DEFAULT_FALLBACK_CATS.length];
            return {
              ...template,
              _id: id,
              name: `${template.name} II`
            };
          }
        });
        return res.status(200).json(orderedCats);
      }
    } catch (error: any) {
      return res.status(500).json({ error: error.message || 'Failed to fetch specific cats' });
    }
  }

  const countNum = parseInt(count as string) || 8;

  try {
    console.log(`Fetching ${countNum} random cats from The Cat API...`);
    const apiRes = await fetch(`https://api.thecatapi.com/v1/images/search?limit=${countNum}`);
    
    if (!apiRes.ok) {
      throw new Error(`The Cat API returned HTTP status ${apiRes.status}`);
    }

    const images = await apiRes.json() as Array<{ id: string; url: string }>;
    
    // Map image payloads into rich cat profiles
    const cats = images.map((img) => generateCatProfile(img.id, img.url));

    return res.status(200).json(cats);
  } catch (error: any) {
    console.error('The Cat API request failed. Falling back to default catalog:', error.message);
    
    // Slit or loop fallback set to match requested size
    const cats = Array.from({ length: countNum }, (_, i) => {
      const fallback = DEFAULT_FALLBACK_CATS[i % DEFAULT_FALLBACK_CATS.length];
      return {
        ...fallback,
        _id: `${fallback._id}_copy_${i}`
      };
    });

    return res.status(200).json(cats);
  }
});

export default router;
