// X AutoEngage - Background Service Worker
// API key is injected from .env during build

let API_KEY = 'sk-12f379a2342f473e811febfa669f3656'; // Injected from .env
let rateLimit = {
  count: 0,
  resetTime: Date.now() + 3600000
};

const SPEED_PRESETS = {
  slow: { scrollMin: 4000, scrollMax: 8000, likeMin: 3000, likeMax: 6000 },
  normal: { scrollMin: 2000, scrollMax: 5000, likeMin: 1500, likeMax: 4000 },
  fast: { scrollMin: 1000, scrollMax: 3000, likeMin: 800, likeMax: 2000 }
};

// Load API key from storage or use injected key
async function getApiKey() {
  const stored = await chrome.storage.local.get(['apiKey']);
  return stored.apiKey || API_KEY;
}

async function generateReply(postText) {
  const apiKey = await getApiKey();
  const stored = await chrome.storage.local.get(['model']);
  const model = stored.model || 'deepseek-chat';

  if (!apiKey) {
    throw new Error('API key not set. Please add your DeepSeek API key in .env file or extension settings.');
  }

  if (rateLimit.count >= 50) {
    if (Date.now() > rateLimit.resetTime) {
      rateLimit.count = 0;
      rateLimit.resetTime = Date.now() + 3600000;
    } else {
      throw new Error('Rate limit reached. Please wait before generating more replies.');
    }
  }

  rateLimit.count++;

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
"${postText}"

Reply:`;

  const response = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: model,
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
    throw new Error(error.error?.message || 'Failed to generate reply');
  }

  const data = await response.json();
  let reply = data.choices[0].message.content.trim();
  
  reply = reply.replace(/^["']|["']$/g, '').replace(/^\*|\*$/g, '');
  
  if (reply.length > 280) {
    reply = reply.substring(0, 277) + '...';
  }

  return reply;
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'generateReply') {
    generateReply(request.postText)
      .then(reply => sendResponse({ success: true, reply }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (request.action === 'getRateLimit') {
    sendResponse({
      count: rateLimit.count,
      remaining: 50 - rateLimit.count,
      resetIn: Math.max(0, rateLimit.resetTime - Date.now())
    });
    return true;
  }

  if (request.action === 'resetRateLimit') {
    rateLimit.count = 0;
    rateLimit.resetTime = Date.now() + 3600000;
    sendResponse({ success: true });
    return true;
  }

  if (request.action === 'getSpeedPreset') {
    chrome.storage.local.get(['speedPreset']).then(stored => {
      const preset = stored.speedPreset || 'normal';
      sendResponse({ preset: SPEED_PRESETS[preset] });
    });
    return true;
  }
});
