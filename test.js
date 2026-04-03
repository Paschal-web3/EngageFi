const fs = require('fs');
const path = require('path');

console.log('🔥 X AutoEngage - API Test\n');

// Load API key from .env
const envPath = path.join(__dirname, '.env');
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

console.log('✅ API Key found:', apiKey.substring(0, 10) + '...');

// Test post
const testPost = "Just got a new Audi RS7, this thing is insane";

console.log('\n📝 Test Post:', testPost);
console.log('\n⏳ Generating reply...\n');

const prompt = `You are a real human using Twitter casually.

Your task is to read a post and write a very short, natural, and intelligent reply that fits the context.

Think before you reply:
- Understand what the post is about
- Identify the tone (serious, hype, opinion, question, informational)
- Identify the topic (e.g. cars, crypto, tech, lifestyle, etc.)

Then respond like a normal human would.

Rules:
- Maximum 1 sentence (very important)
- Keep it short and clean (ideally under 15 words)
- Sound natural and human, not robotic or formal
- No hashtags
- No emojis unless it feels extremely natural (rare)
- No generic replies like "nice", "great post", "awesome"
- No repetition or copy-paste style responses
- Do NOT restate the post
- Add a subtle opinion, reaction, or insight when possible
- Match the tone of the post

Behavior guidelines:
- If it's a question → give a casual, thoughtful answer
- If it's a statement/opinion → react or slightly add to it
- If it's a showcase (e.g. car, win, product) → acknowledge naturally
- If it's negative → respond neutrally or thoughtfully (avoid aggression)
- If it's technical → simplify your response

Style:
- Write like a real person scrolling quickly
- Slightly imperfect, conversational tone is good
- Avoid sounding like AI or customer support

Personality:
- Casual
- Observant
- Slightly opinionated
- Not overly excited

Post:
"${testPost}"

Reply:`;

async function testAPI() {
  try {
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: 'You are a casual Twitter user who replies naturally and briefly.' },
          { role: 'user', content: prompt }
        ],
        max_tokens: 60,
        temperature: 0.9,
        top_p: 0.95,
        presence_penalty: 0.3,
        frequency_penalty: 0.3
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    let reply = data.choices[0].message.content.trim();
    
    // Clean up
    reply = reply.replace(/^["']|["']$/g, '').replace(/^\*|\*$/g, '');
    
    console.log('✅ API Response received!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🗨️  Generated Reply:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`   "${reply}"`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`\n📊 Word count: ${reply.split(' ').length}`);
    console.log(`📊 Character count: ${reply.length}`);
    console.log(`\n✅ Test passed! Extension is ready to use.\n`);
    
  } catch (error) {
    console.error('❌ API Error:', error.message);
    console.error('\n💡 Make sure:');
    console.error('   1. Your API key is valid');
    console.error('   2. You have credits in your DeepSeek account');
    console.error('   3. Your internet connection is working\n');
    process.exit(1);
  }
}

testAPI();
