import { AIService } from './services/aiService';

async function test() {
  console.log('Testing AIService...');
  try {
    const result = await AIService.enrichResults(
      85,
      'Certified Cat Parents',
      'Alice',
      'Bob',
      80
    );
    console.log('Success:', result);
  } catch (error) {
    console.error('Error:', error);
  }
}

test();
