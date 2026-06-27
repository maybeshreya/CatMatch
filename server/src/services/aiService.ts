import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

let genAI: GoogleGenerativeAI | null = null;
if (GEMINI_API_KEY) {
  console.log('Gemini SDK initialized with GEMINI_API_KEY.');
  genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
} else {
  console.warn('GEMINI_API_KEY is not defined. aiService will run in MOCK mode.');
}

interface AIEnrichmentResult {
  horoscope: string;
  memeCaption: string;
  catAdvice: string;
  zodiacSign: string;
  rulingHouse: string;
}

export class AIService {
  static async enrichResults(
    score: number,
    personality: string,
    playerAName: string,
    playerBName: string,
    agreementRate: number
  ): Promise<AIEnrichmentResult> {
    
    if (!genAI) {
      return this.getMockResults(score, personality, playerAName, playerBName);
    }

    const systemPrompt = `You are a playful, sarcastic, and extremely creative AI copywriter for CatMatch, a retro-brutalist cat swiping matching app.
Your task is to take the final compatibility score and matching details of two users and generate a funny, quirky matching analysis.
You MUST respond with a raw JSON object containing exactly five string fields:
1. "horoscope": A 2-sentence cosmic reading describing their relationship if they were cats.
2. "memeCaption": A punchy one-liner meme caption fitting their personality.
3. "catAdvice": A short, funny tip from their cats.
4. "zodiacSign": A funny cat-astrology sign (e.g. "The Leaping Ginger Ascendant", "The Chonky Sphinx", "The Whispering Siamese").
5. "rulingHouse": A funny cosmic household (e.g. "House of the Half-Eaten Lizard", "House of the Unopened Pantry Door", "House of the 3AM Carpet Scratch").

Do NOT include any markdown formatting, code block markers, or explanations outside of the JSON object.`;

    const userPrompt = `
- Players: ${playerAName} and ${playerBName}
- Compatibility Score: ${score}/100
- Personality Type: ${personality}
- Agreement Rate: ${agreementRate}%
`;

    try {
      console.log('Sending compatibility details to Gemini API...');
      const model = genAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
        generationConfig: {
          responseMimeType: 'application/json',
        },
      });

      const response = await model.generateContent(`${systemPrompt}\n\n${userPrompt}`);
      const text = response.response.text() || '{}';
      console.log('Gemini response received:', text);

      const parsed = JSON.parse(text) as AIEnrichmentResult;

      return {
        horoscope: parsed.horoscope || '',
        memeCaption: parsed.memeCaption || '',
        catAdvice: parsed.catAdvice || '',
        zodiacSign: parsed.zodiacSign || 'The Whispering Tabby',
        rulingHouse: parsed.rulingHouse || 'House of the Empty Bowl'
      };
    } catch (error: any) {
      console.error('Gemini API call failed. Falling back to local mock generator:', error.message);
      return this.getMockResults(score, personality, playerAName, playerBName);
    }
  }

  private static getMockResults(score: number, personality: string, playerA: string, playerB: string): AIEnrichmentResult {
    let horoscope = '';
    let memeCaption = '';
    let catAdvice = '';
    let zodiacSign = 'The Whispering Tabby';
    let rulingHouse = 'House of the Empty Bowl';

    if (personality === 'Certified Cat Parents') {
      horoscope = `The stars declare that ${playerA} and ${playerB} are a match made in cat heaven. You would share the premium salmon paste without a single hiss.`;
      memeCaption = 'You both look at a cat and say "baby" in the exact same squeaky pitch.';
      catAdvice = 'Your cats recommend buying scratching posts in bulk. Your joint affection is massive.';
      zodiacSign = 'The Double Chonky Persian';
      rulingHouse = 'House of the Premium Salmon paste';
    } else if (personality === 'Discerning Purrfectionists') {
      horoscope = `A quiet, sophisticated cosmic connection between ${playerA} and ${playerB}. You both maintain strict standards for behavioral compliance and fur alignment.`;
      memeCaption = 'Swiping NOPE on a cat because it looked like it was planning tax evasion.';
      catAdvice = 'The cats recommend a lint roller immediately. Black clothing is no longer safe.';
      zodiacSign = 'The Ascendant Hairless Sphinx';
      rulingHouse = 'House of the Spotless Velvet Couch';
    } else if (personality === 'Chaotic Floof Duo') {
      horoscope = `An energetic alignment of pure zoomies. One minute ${playerA} and ${playerB} are grooming each other\'s ears, the next you are running sprints at 3 AM.`;
      memeCaption = 'One of you is a ray of sunshine, and the other is a mysterious dark void.';
      catAdvice = 'Get a bigger box. Both of you are trying to squeeze into the same one.';
      zodiacSign = 'The Leaping Ginger Ascendant';
      rulingHouse = 'House of the 3AM corridor sprint';
    } else if (personality === 'Opposites Attract (Cats)') {
      horoscope = `A complex cosmic push and pull. While ${playerA} wants to adopt the flat-faced gargoyle, ${playerB} is checking the pedigree papers.`;
      memeCaption = 'One wants to adopt the gremlin, the other wants a showroom champion.';
      catAdvice = 'Compromise: adopt the shelter cat, but let the neat-freak choose the litter brand.';
      zodiacSign = 'The Dual Tabby-Siamese Moon';
      rulingHouse = 'House of the Half-Opened Door';
    } else {
      horoscope = `Pure feline pandemonium! ${playerA} and ${playerB} disagree on almost every single cat, creating an erratic vortex of chaos.`;
      memeCaption = 'One reaches for the camera, the other reaches for the exit sign.';
      catAdvice = 'The cats advise keeping separate water bowls. The energy is simply too chaotic.';
      zodiacSign = 'The Chaotic Hissing Feral';
      rulingHouse = 'House of the Knocked-Over Glass';
    }

    return { horoscope, memeCaption, catAdvice, zodiacSign, rulingHouse };
  }
}
