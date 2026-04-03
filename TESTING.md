# 🔥 X AutoEngage - Testing Guide

## Quick Test Checklist

### 1. Test API Connection (Requires Credits)

```bash
node test.js
```

**Expected output:**
```
✅ API Key found: sk-xxxxx...
📝 Test Post: Just got a new Audi RS7...
✅ API Response received!
🗨️  Generated Reply: "rs7 really balances luxury and power so well"
✅ Test passed!
```

**If you see "Insufficient Balance":**
- Go to https://platform.deepseek.com/
- Add credits (even $5 lasts long)
- Run test again

---

### 2. Test Scroll & Like (No API Key Needed)

**Steps:**

1. Open Twitter in Chrome: https://twitter.com
2. Open Developer Console: `F12` or `Ctrl+Shift+J`
3. Copy contents of `test-scroll.js`
4. Paste into console and press Enter
5. Watch it scroll and like tweets automatically

**What it does:**
- Scrolls through your feed
- Finds 5 tweets
- Likes each one with human-like delays
- Shows progress in console

---

### 3. Test Full Extension

**After adding API credits:**

1. **Build the extension:**
   ```bash
   node build.js
   ```

2. **Load in Chrome:**
   - Go to `chrome://extensions/`
   - Enable **Developer mode**
   - Click **Load unpacked**
   - Select `X_AutoEngage` folder

3. **Configure:**
   - Click extension icon in toolbar
   - Verify API key is set (from .env)
   - Adjust settings if needed

4. **Test Manual Reply:**
   - Go to Twitter
   - Find any tweet
   - Click **✨ Auto Reply** button
   - Wait for generated reply
   - Post it!

5. **Test Auto-Engage:**
   - Click extension icon
   - Click **Start Auto-Engage**
   - Twitter opens and starts:
     - Scrolling automatically
     - Liking tweets
     - Commenting on ~30% of tweets
   - Floating widget shows "🔥 Auto-Engaging..."
   - Click **Stop** to end

---

## Troubleshooting

### "Insufficient Balance"
- Add credits at https://platform.deepseek.com/top
- Even $5 = ~50,000 replies

### Extension Not Loading
- Make sure you ran `node build.js`
- Check Chrome console for errors
- Try reloading extension

### No Auto Reply Button on Tweets
- Refresh Twitter page
- Wait 1-2 seconds after page load
- Check that content script loaded (F12 Console)

### Not Commenting
- Check Auto-comment is enabled in popup
- Verify API key has credits
- Check comment rate setting (try 0.5)

---

## Test Files

| File | Purpose |
|------|---------|
| `test.js` | Test API connection & reply generation |
| `test-scroll.js` | Test scroll & like (run in browser console) |
| `build.js` | Build extension with API key |

---

## Expected Behavior

### Scroll Test (test-scroll.js)
```
🔥 X AutoEngage - Scroll & Like Test

📜 Starting Auto-Scroll & Like Test

⚙️  Config:
   - Scroll delay: 2000ms
   - Like delay: 1500ms
   - Max tweets: 5

📍 Tweet 1:
   "Just launched my new startup!"
❤️  Tweet 1: Liked!
⏳ Waiting 2000ms before next tweet...

... (repeats 5 times)

✅ Test Complete!
📊 Processed 5 tweets
```

### API Test (test.js)
```
🔥 X AutoEngage - API Test

✅ API Key found: sk-12f379a...

📝 Test Post: Just got a new Audi RS7...

⏳ Generating reply...

✅ API Response received!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🗨️  Generated Reply:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   "rs7 really balances luxury and power so well"
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 Word count: 9
📊 Character count: 47

✅ Test passed! Extension is ready to use.
```

---

## Ready to Use?

Once both tests pass:
1. Run `node build.js`
2. Load extension in Chrome
3. Click **Start Auto-Engage**
4. Let it run while you do other things!

⚠️ **Remember:** Use responsibly, don't spam, take breaks!
