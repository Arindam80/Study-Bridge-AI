// Quick test to verify Gemini API is working
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const axios = require('axios');

const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.AI_MODEL || 'gemini-1.5-flash';
const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

console.log('\n🧪 Testing Gemini API...\n');
console.log('API Key:', apiKey ? apiKey.substring(0, 20) + '...' : 'NOT FOUND');
console.log('Model:', model);
console.log('Endpoint:', apiUrl.replace(apiKey, '***'));

async function testAPI() {
  try {
    const response = await axios.post(
      apiUrl,
      {
        contents: [{
          parts: [{
            text: 'Say "Hello! The Gemini API is working!" if you can read this.'
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 100,
        }
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      }
    );

    console.log('\n✅ SUCCESS! Gemini API is working!\n');
    console.log('Response:', response.data.candidates[0].content.parts[0].text);
    console.log('\n🎉 Your API key is valid and working!\n');
    
  } catch (error) {
    console.error('\n❌ ERROR! Gemini API test failed\n');
    console.error('Status:', error.response?.status);
    console.error('Error:', JSON.stringify(error.response?.data, null, 2));
    console.error('\n📝 Possible issues:');
    console.error('1. API key is invalid or expired');
    console.error('2. API key doesn\'t have permissions');
    console.error('3. Network/firewall blocking the request\n');
  }
}

testAPI();
