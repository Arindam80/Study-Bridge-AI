// List available Gemini models
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const axios = require('axios');

const apiKey = process.env.GEMINI_API_KEY;

async function listModels() {
  try {
    console.log('\n🔍 Fetching available Gemini models...\n');
    
    const response = await axios.get(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      }
    );

    console.log('✅ Available models:\n');
    response.data.models.forEach(model => {
      console.log(`📌 ${model.name}`);
      console.log(`   Display Name: ${model.displayName}`);
      console.log(`   Description: ${model.description}`);
      console.log(`   Supported methods: ${model.supportedGenerationMethods.join(', ')}`);
      console.log('');
    });
    
  } catch (error) {
    console.error('\n❌ ERROR listing models\n');
    console.error('Error:', error.response?.data || error.message);
  }
}

listModels();
