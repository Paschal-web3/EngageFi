// Test script for auto-scroll and like functionality
// This runs in the browser console on Twitter

console.log('🔥 X AutoEngage - Scroll & Like Test\n');

const TEST_CONFIG = {
  scrollDelay: 2000,
  likeDelay: 1500,
  maxTweets: 5
};

let processedTweets = new Set();
let testCount = 0;

function getVisibleTweets() {
  const articles = Array.from(document.querySelectorAll('article[data-testid="tweet"]'));
  return articles.filter(article => {
    const rect = article.getBoundingClientRect();
    return rect.top >= 0 && rect.top <= window.innerHeight;
  });
}

function getLikeButton(article) {
  const likeButtons = article.querySelectorAll('[role="button"][data-testid="like"]');
  for (let btn of likeButtons) {
    if (!btn.closest('[data-testid="unlike"]')) {
      return btn;
    }
  }
  return null;
}

function getPostText(article) {
  const textElements = article.querySelectorAll('[dir="auto"]');
  for (let el of textElements) {
    const text = el.textContent.trim();
    if (text.length > 0 && text.length < 500) {
      return text;
    }
  }
  return null;
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function simulateHumanClick(element) {
  if (!element) return false;
  element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  await sleep(300);
  element.click();
  return true;
}

async function likeTweet(article, index) {
  const likeBtn = getLikeButton(article);
  if (!likeBtn) {
    console.log(`❌ Tweet ${index}: No like button found`);
    return false;
  }

  const isLiked = likeBtn.closest('[data-testid="unlike"]') || 
                  likeBtn.getAttribute('data-testid') === 'unlike';
  
  if (isLiked) {
    console.log(`⏭️  Tweet ${index}: Already liked, skipping`);
    return false;
  }

  await sleep(TEST_CONFIG.likeDelay);
  await simulateHumanClick(likeBtn);
  
  console.log(`❤️  Tweet ${index}: Liked!`);
  return true;
}

async function testScrollAndLike() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📜 Starting Auto-Scroll & Like Test');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  console.log(`⚙️  Config:`);
  console.log(`   - Scroll delay: ${TEST_CONFIG.scrollDelay}ms`);
  console.log(`   - Like delay: ${TEST_CONFIG.likeDelay}ms`);
  console.log(`   - Max tweets: ${TEST_CONFIG.maxTweets}\n`);
  
  console.log('📜 Scrolling to find tweets...\n');
  await sleep(2000);
  
  while (testCount < TEST_CONFIG.maxTweets) {
    const tweets = getVisibleTweets();
    
    if (tweets.length === 0) {
      console.log('⏳ No tweets visible, scrolling down...');
      window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' });
      await sleep(2000);
      continue;
    }
    
    const tweet = tweets[0];
    const tweetId = tweet.getAttribute('data-tweet-id') || Math.random().toString(36).substr(2, 9);
    
    if (processedTweets.has(tweetId)) {
      console.log('⏭️  Already processed this tweet, scrolling...');
      window.scrollBy({ top: 200, behavior: 'smooth' });
      await sleep(TEST_CONFIG.scrollDelay);
      continue;
    }
    
    testCount++;
    const postText = getPostText(tweet);
    const preview = postText ? postText.substring(0, 60) + '...' : '[No text]';
    
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`📍 Tweet ${testCount}:`);
    console.log(`   "${preview}"`);
    
    await likeTweet(tweet, testCount);
    
    processedTweets.add(tweetId);
    
    console.log(`⏳ Waiting ${TEST_CONFIG.scrollDelay}ms before next tweet...\n`);
    window.scrollBy({ top: 300, behavior: 'smooth' });
    await sleep(TEST_CONFIG.scrollDelay);
  }
  
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('✅ Test Complete!');
  console.log(`📊 Processed ${testCount} tweets`);
  console.log(`📊 Liked ${processedTweets.size} tweets`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  console.log('💡 To test commenting, make sure:');
  console.log('   1. Add credits to your DeepSeek account');
  console.log('   2. Run: node build.js');
  console.log('   3. Load extension in Chrome');
  console.log('   4. Click "Start Auto-Engage"\n');
}

// Run the test
console.log('💡 This test will scroll and like 5 tweets\n');
console.log('⏳ Starting in 3 seconds...\n');

setTimeout(() => {
  testScrollAndLike();
}, 3000);
