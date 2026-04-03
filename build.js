const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env');
const backgroundPath = path.join(__dirname, 'background.js');

console.log('🔥 Building X AutoEngage...');

if (!fs.existsSync(envPath)) {
  console.error('❌ .env file not found! Copy .env.example to .env and add your API key.');
  process.exit(1);
}

const envContent = fs.readFileSync(envPath, 'utf-8');
const apiKey = envContent
  .split('\n')
  .find(line => line.startsWith('DEEPSEEK_API_KEY='))
  ?.split('=')[1]
  ?.trim();

if (!apiKey || apiKey === 'sk-your-api-key-here') {
  console.error('❌ Please add your DeepSeek API key to .env file');
  process.exit(1);
}

let backgroundContent = fs.readFileSync(backgroundPath, 'utf-8');

// Inject API key
backgroundContent = backgroundContent.replace(
  /^let API_KEY = '';/m,
  `let API_KEY = '${apiKey}'; // Injected from .env`
);

fs.writeFileSync(backgroundPath, backgroundContent);

console.log('✅ Build completed successfully!');
console.log('✅ API key injected from .env');
console.log('\n📁 Load the extension from this folder in Chrome:');
console.log('   chrome://extensions/ → Developer mode → Load unpacked');
