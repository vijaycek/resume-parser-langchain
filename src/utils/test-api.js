/**
 * Test script for the Resume Parser API
 * Usage: node src/utils/test-api.js
 */

const API_URL = process.env.API_URL || 'http://localhost:3000';

async function testHealth() {
  console.log('Testing health endpoint...');
  try {
    const response = await fetch(`${API_URL}/api/health`);
    const data = await response.json();
    console.log('✅ Health check:', data);
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
  }
}

async function testParseText() {
  console.log('\nTesting parse text endpoint...');
  try {
    const sampleText = `
John Doe
Software Engineer
Email: john.doe@example.com
Phone: (555) 123-4567

WORK EXPERIENCE
Senior Software Engineer | Tech Corp | 2020-Present
• Led development of microservices architecture

EDUCATION
BS Computer Science | University | 2016
    `;

    const response = await fetch(`${API_URL}/api/parse`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text: sampleText }),
    });

    const data = await response.json();
    if (response.ok) {
      console.log('✅ Parse text success');
      console.log(JSON.stringify(data, null, 2));
    } else {
      console.error('❌ Parse text failed:', data);
    }
  } catch (error) {
    console.error('❌ Parse text error:', error.message);
  }
}

// Run tests if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  testHealth();
  setTimeout(() => testParseText(), 1000);
}

export { testHealth, testParseText };

