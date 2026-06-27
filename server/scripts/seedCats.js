"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const Cat_1 = require("../src/models/Cat");
dotenv_1.default.config();
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/catmatch';
const CATS_DATA = [
    {
        name: 'Sir Pounce, III',
        description: 'Expert biscuit maker & professional napper. Enjoys sunny spots and judging humans.',
        imageUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&auto=format&fit=crop&q=80',
        tags: ['4.2 Miles', 'Loves Tuna', 'Zoomies Expert'],
        source: 'Unsplash'
    },
    {
        name: 'Whiskers McGillicuddy',
        description: 'Specializes in high-speed hallway sprints at 3:00 AM. Opinionated about wet food brands.',
        imageUrl: 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=600&auto=format&fit=crop&q=80',
        tags: ['0.8 Miles', '3AM Zoomies', 'Fluffy'],
        source: 'Unsplash'
    },
    {
        name: 'Princess Barnaby',
        description: 'Looks like a cloud, behaves like a hurricane. Will knock your glass off the table with eye contact.',
        imageUrl: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=600&auto=format&fit=crop&q=80',
        tags: ['1.5 Miles', 'Chonky', 'Chaotic Good'],
        source: 'Unsplash'
    },
    {
        name: 'Madame Shadow',
        description: 'A mysterious void that only speaks in soft chirps. Obsessed with cardboard boxes.',
        imageUrl: 'https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13?w=600&auto=format&fit=crop&q=80',
        tags: ['3.1 Miles', 'Cardboard Lover', 'Void Energy'],
        source: 'Unsplash'
    },
    {
        name: 'Captain Cheddar',
        description: 'Extremely orange. Zero thoughts behind those beautiful eyes. Purrs like a diesel engine.',
        imageUrl: 'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=600&auto=format&fit=crop&q=80',
        tags: ['2.7 Miles', 'Single Braincell', 'Loves Cuddles'],
        source: 'Unsplash'
    },
    {
        name: 'Mochi',
        description: 'Professional blanket inspector. Demands chin scratches but only on her terms.',
        imageUrl: 'https://images.unsplash.com/photo-1519052537078-e6302a4968d4?w=600&auto=format&fit=crop&q=80',
        tags: ['0.2 Miles', 'Aggressive Napper', 'Polite'],
        source: 'Unsplash'
    },
    {
        name: 'Inspector Meow',
        description: 'Always curious, always sniffing bags. Will supervise your showers with intense concern.',
        imageUrl: 'https://images.unsplash.com/photo-1548247416-ec66f4900b2e?w=600&auto=format&fit=crop&q=80',
        tags: ['5.0 Miles', 'Shower Monitor', 'Tuna Enthusiast'],
        source: 'Unsplash'
    },
    {
        name: 'Barnaby Jr.',
        description: 'Distinguished gentleman who wears a permanent tuxedo. High-speed judgement is his hobby.',
        imageUrl: 'https://images.unsplash.com/photo-1495360010541-f48722b34f7d?w=600&auto=format&fit=crop&q=80',
        tags: ['1.2 Miles', 'Tuxedo', 'Judgmental'],
        source: 'Unsplash'
    }
];
const seed = async () => {
    try {
        console.log(`Connecting to database at ${MONGODB_URI}...`);
        await mongoose_1.default.connect(MONGODB_URI);
        console.log('Clearing existing cats database...');
        await Cat_1.CatModel.deleteMany({});
        console.log('Seeding cats dataset...');
        await Cat_1.CatModel.insertMany(CATS_DATA);
        console.log('Seeding completed successfully! 🐾');
        process.exit(0);
    }
    catch (error) {
        console.error('Failed to seed database:', error);
        process.exit(1);
    }
};
seed();
