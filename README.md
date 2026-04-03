# 🔥 X AutoEngage

A Chrome extension that auto-scrolls, likes, and comments on Twitter/X using DeepSeek AI with human-like timing.

## Quick Start

### 1. Add Your API Key

Edit the `.env` file and add your DeepSeek API key:

```
DEEPSEEK_API_KEY=sk-your-actual-api-key-here
```

Get your key from: https://platform.deepseek.com/api-keys

### 2. Build

Run the build script to inject the API key:

```bash
node build.js
```

### 3. Load in Chrome

1. Open `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right)
3. Click **Load unpacked**
4. Select the `X_AutoEngage` folder

### 4. Start Engaging

1. Click the extension icon in toolbar
2. Click **Start Auto-Engage**
3. Twitter opens and starts engaging automatically

## Features

- 🤖 **Auto-Scroll** - Automatically scrolls through your Twitter feed
- ❤️ **Auto-Like** - Likes tweets as you scroll
- 💬 **Auto-Comment** - Generates and posts human-like replies
- ⏱️ **Human-Like Delays** - Random timing between actions
- 🎯 **Configurable Rate** - Set what % of tweets get comments
- ⚡ **Rate Limiting** - 50 replies/hour to avoid detection
- 💰 **Cheap** - DeepSeek is very affordable

## Human-Like Timing

| Action | Slow | Normal | Fast |
|--------|------|--------|------|
| Scroll delay | 4-8s | 2-5s | 1-3s |
| Like delay | 3-6s | 1.5-4s | 0.8-2s |
| Read before action | 3-7s | 3-7s | 3-7s |
| Comment delay | 8-15s | 8-15s | 8-15s |

## Settings

Configure in the extension popup:

- **Auto-scroll** - Enable to automatically scroll through feed
- **Auto-like** - Enable to like tweets
- **Auto-comment** - Enable to post AI-generated replies
- **Comment rate** - Percentage of tweets to comment on (0.3 = 30%)
- **Speed** - Slow/Normal/Fast for human-like timing
- **Model** - DeepSeek Chat or Coder

## Files

```
X_AutoEngage/
├── .env                # Your API key (create from .env.example)
├── .env.example        # Template for .env
├── build.js            # Build script to inject API key
├── manifest.json       # Extension configuration
├── background.js       # Service worker (DeepSeek API calls)
├── content.js          # Auto-scroll, like, comment logic
├── popup.html          # Settings popup UI
├── popup.js            # Popup logic
├── popup.css           # Popup styles
├── styles.css          # Injected styles for Twitter
├── config.js           # Auto-generated config (don't edit)
├── icons/              # Extension icons
└── README.md           # This file
```

## Adding Icons

Create 3 PNG icons (16x16, 48x48, 128x128) in `icons/`:
- `icon16.png`
- `icon48.png`
- `icon128.png`

Or open `generate-icons.html` in Chrome, right-click each canvas → Save image.

## Troubleshooting

**"API key not set"**
- Make sure you ran `node build.js` after adding key to `.env`
- Check that `.env` has valid key (not `sk-your-api-key-here`)

**"Rate limit reached"**
- Wait for the hourly limit to reset (50 replies/hour)

**Extension not working**
- Refresh Twitter page
- Check console (F12) for errors
- Make sure extension is loaded in Chrome

## Tips

1. **Use Normal or Slow speed** - More human-like
2. **Set comment rate to 0.2-0.4** - Don't comment on every tweet
3. **Take breaks** - Stop after 30-50 tweets
4. **Mix manual and auto** - Don't rely 100% on automation

## Disclaimer

⚠️ Use responsibly. This is for assistance only. Always review replies before posting. Don't use for spam.

## License

MIT
