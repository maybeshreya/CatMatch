import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

async function list() {
  try {
    // Try to list models
    console.log('Testing gemini-2.5-flash...');
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const res = await model.generateContent('Say Hello');
    console.log('gemini-2.5-flash works:', res.response.text());
  } catch (err: any) {
    console.error('gemini-2.5-flash failed:', err.message);
  }

  try {
    console.log('Testing gemini-2.0-flash...');
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const res = await model.generateContent('Say Hello');
    console.log('gemini-2.0-flash works:', res.response.text());
  } catch (err: any) {
    console.error('gemini-2.0-flash failed:', err.message);
  }

  try {
    console.log('Testing gemini-1.5-flash...');
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const res = await model.generateContent('Say Hello');
    console.log('gemini-1.5-flash works:', res.response.text());
  } catch (err: any) {
    console.error('gemini-1.5-flash failed:', err.message);
  }
}

list();
