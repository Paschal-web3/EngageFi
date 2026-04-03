let isAutoEngaging = false;
let autoEngageInterval = null;
let processedTweets = new Set();
let currentTweetIndex = 0;
let consecutiveEmptyScrolls = 0;
let lastTweetCount = 0;

const HUMAN_DELAYS = {
  scrollMin: 2000,
  scrollMax: 5000,
  likeMin: 1500,
  likeMax: 4000,
  commentMin: 8000,
  commentMax: 15000,
  readMin: 3000,
  readMax: 7000,
  refreshMin: 3000,
  refreshMax: 5000
};

function randomDelay(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getVisibleTweets() {
  const articles = Array.from(document.querySelectorAll('article[data-testid="tweet"]'));
  return articles.filter(article => {
    const rect = article.getBoundingClientRect();
    return rect.top >= 0 && rect.top <= window.innerHeight;
  });
}

function getAllTweets() {
  return Array.from(document.querySelectorAll('article[data-testid="tweet"]'));
}

function getPostText(article) {
  const textElements = article.querySelectorAll('[dir="auto"]');
  let postText = '';
  
  for (let el of textElements) {
    const text = el.textContent.trim();
    if (text.length > 0 && text.length < 500) {
      postText = text;
      break;
    }
  }

  return postText || null;
}

function getLikeButton(article) {
  const likeButtons = article.querySelectorAll('[role="button"][data-testid="like"]');
  for (let btn of likeButtons) {
    return btn;
  }
  return null;
}

function isAlreadyLiked(article) {
  const likeBtn = getLikeButton(article);
  if (!likeBtn) return false;
  
  const isLiked = likeBtn.closest('[data-testid="unlike"]') || 
                  likeBtn.getAttribute('data-testid') === 'unlike' ||
                  likeBtn.style.color === 'rgb(249, 24, 128)' ||
                  likeBtn.style.color === '#f91880';
  
  return isLiked;
}

function getReplyButton(article) {
  return article.querySelector('[role="button"][data-testid="reply"]');
}

function getTextArea() {
  return document.querySelector('div[contenteditable="true"][data-testid="tweetTextarea_0"]');
}

function getPostButton() {
  const buttons = document.querySelectorAll('[role="button"]');
  for (let button of buttons) {
    if ((button.textContent.includes('Post') || button.textContent.includes('Reply')) && 
        !button.disabled && 
        button.getAttribute('aria-disabled') !== 'true') {
      return button;
    }
  }
  return null;
}

function getCloseButton() {
  const buttons = document.querySelectorAll('[role="button"]');
  for (let button of buttons) {
    if (button.querySelector('svg') && button.getAttribute('aria-label') === 'Close') {
      return button;
    }
  }
  return null;
}

async function simulateHumanClick(element) {
  if (!element) return false;
  
  element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  await sleep(randomDelay(300, 600));
  
  element.click();
  return true;
}

async function likeTweet(article) {
  if (isAlreadyLiked(article)) {
    console.log('❤️ Already liked, skipping');
    return false;
  }

  const likeBtn = getLikeButton(article);
  if (!likeBtn) {
    console.log('❌ No like button found');
    return false;
  }

  await sleep(randomDelay(HUMAN_DELAYS.likeMin, HUMAN_DELAYS.likeMax));
  await simulateHumanClick(likeBtn);
  
  console.log('❤️ Liked!');
  return true;
}

async function commentOnTweet(article, reply) {
  const replyBtn = getReplyButton(article);
  if (!replyBtn) return false;

  await sleep(randomDelay(HUMAN_DELAYS.commentMin, HUMAN_DELAYS.commentMax));
  await simulateHumanClick(replyBtn);
  
  await sleep(randomDelay(1000, 2000));
  
  const textarea = getTextArea();
  if (!textarea) {
    console.log('No textarea found');
    const closeBtn = getCloseButton();
    if (closeBtn) closeBtn.click();
    return false;
  }

  textarea.focus();
  
  for (let char of reply) {
    document.execCommand('insertText', false, char);
    await sleep(randomDelay(30, 150));
  }
  
  textarea.dispatchEvent(new InputEvent('input', { bubbles: true }));
  
  await sleep(randomDelay(500, 1500));
  
  const postBtn = getPostButton();
  if (postBtn) {
    await simulateHumanClick(postBtn);
    await sleep(randomDelay(1000, 2000));
    
    const closeBtn = getCloseButton();
    if (closeBtn) closeBtn.click();
    
    return true;
  }
  
  return false;
}

async function generateReply(postText) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(
      { action: 'generateReply', postText },
      (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else if (response.success) {
          resolve(response.reply);
        } else {
          reject(new Error(response.error || 'Unknown error'));
        }
      }
    );
  });
}

async function engageWithTweet(article) {
  const tweetId = article.getAttribute('data-tweet-id') || 
                  article.querySelector('[data-tweet-id]')?.getAttribute('data-tweet-id') ||
                  Math.random().toString(36).substr(2, 9);
  
  if (processedTweets.has(tweetId)) {
    console.log('⏭️ Already processed tweet');
    return;
  }

  const postText = getPostText(article);
  if (!postText) {
    console.log('❌ Could not get post text');
    return;
  }

  console.log('📝 Processing tweet:', postText.substring(0, 50) + '...');

  const settings = await chrome.storage.local.get(['autoLike', 'autoComment', 'commentRate']);
  const shouldLike = settings.autoLike !== false;
  const shouldComment = settings.autoComment !== false;
  const commentRate = settings.commentRate || 0.3;

  if (shouldLike) {
    await likeTweet(article);
  } else {
    console.log('⏭️ Like disabled in settings');
  }

  if (shouldComment && Math.random() < commentRate) {
    try {
      const reply = await generateReply(postText);
      console.log('💬 Generated reply:', reply);
      await commentOnTweet(article, reply);
    } catch (error) {
      console.error('❌ Failed to generate reply:', error.message);
    }
  } else if (shouldComment) {
    console.log('⏭️ Skipping comment (random rate)');
  }

  processedTweets.add(tweetId);
  
  const scrollDelay = randomDelay(HUMAN_DELAYS.scrollMin, HUMAN_DELAYS.scrollMax);
  console.log(`⏳ Waiting ${scrollDelay}ms before next action\n`);
  await sleep(scrollDelay);
}

function refreshPage() {
  console.log('🔄 Refreshing page to load new tweets...');
  window.location.reload();
}

async function checkForNewTweets() {
  const currentTweetCount = getAllTweets().length;
  
  if (currentTweetCount <= lastTweetCount) {
    consecutiveEmptyScrolls++;
    console.log(`📍 End of feed detected (${consecutiveEmptyScrolls}/3)`);
    
    if (consecutiveEmptyScrolls >= 3) {
      console.log('🔄 No new tweets, refreshing page...');
      await sleep(randomDelay(HUMAN_DELAYS.refreshMin, HUMAN_DELAYS.refreshMax));
      refreshPage();
      return false;
    }
  } else {
    consecutiveEmptyScrolls = 0;
  }
  
  lastTweetCount = currentTweetCount;
  return true;
}

async function autoScroll() {
  if (!isAutoEngaging) return;

  const tweets = getVisibleTweets();
  
  if (tweets.length === 0) {
    console.log('📍 No visible tweets, scrolling down...');
    window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' });
    await sleep(randomDelay(1000, 2000));
    
    const hasNewTweets = await checkForNewTweets();
    if (!hasNewTweets) return;
    
    if (isAutoEngaging) {
      autoScroll();
    }
    return;
  }

  const tweet = tweets[currentTweetIndex % tweets.length];
  currentTweetIndex++;

  tweet.scrollIntoView({ behavior: 'smooth', block: 'center' });
  
  await sleep(randomDelay(HUMAN_DELAYS.readMin, HUMAN_DELAYS.readMax));
  
  await engageWithTweet(tweet);
  
  if (!isAutoEngaging) return;
  
  const hasNewTweets = await checkForNewTweets();
  if (!hasNewTweets) return;
  
  autoScroll();
}

function startAutoEngage() {
  if (isAutoEngaging) return;
  
  isAutoEngaging = true;
  processedTweets.clear();
  currentTweetIndex = 0;
  consecutiveEmptyScrolls = 0;
  lastTweetCount = getAllTweets().length;
  
  console.log('🔥 AutoEngage started');
  console.log('📊 Starting tweet count:', lastTweetCount);
  showFloatingControl();
  
  autoScroll();
}

function stopAutoEngage() {
  isAutoEngaging = false;
  console.log('⏹️ AutoEngage stopped');
  console.log('📊 Total tweets processed:', processedTweets.size);
  
  const control = document.querySelector('.autoengage-floating-control');
  if (control) control.remove();
}

function showFloatingControl() {
  const existing = document.querySelector('.autoengage-floating-control');
  if (existing) existing.remove();

  const control = document.createElement('div');
  control.className = 'autoengage-floating-control';
  control.innerHTML = `
    <div class="control-content">
      <span>🔥 Auto-Engaging...</span>
      <span id="ae-counter">0</span>
      <button class="stop-btn">Stop</button>
    </div>
  `;
  
  control.querySelector('.stop-btn').addEventListener('click', stopAutoEngage);
  
  document.body.appendChild(control);
  
  setInterval(() => {
    const counter = document.getElementById('ae-counter');
    if (counter) {
      counter.textContent = `${processedTweets.size} tweets`;
    }
  }, 2000);
}

function createManualGenerateButton() {
  const articles = document.querySelectorAll('article[data-testid="tweet"]');
  articles.forEach(article => {
    if (!article.querySelector('.autoengage-generate-btn')) {
      const replyBtn = article.querySelector('[role="button"][data-testid="reply"]');
      if (!replyBtn) return;

      const group = replyBtn.closest('[role="group"]');
      if (!group) return;

      const generateBtn = document.createElement('button');
      generateBtn.className = 'autoengage-generate-btn';
      generateBtn.innerHTML = '✨ Auto Reply';
      generateBtn.type = 'button';
      
      generateBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        const postText = getPostText(article);
        if (!postText) {
          showNotification('Could not read post');
          return;
        }

        generateBtn.disabled = true;
        generateBtn.textContent = '⏳ Generating...';

        try {
          const reply = await generateReply(postText);
          await openReplyBox(article, reply);
          showNotification('Reply generated!');
        } catch (error) {
          showNotification('Error: ' + error.message);
        } finally {
          generateBtn.disabled = false;
          generateBtn.textContent = '✨ Auto Reply';
        }
      });

      group.appendChild(generateBtn);
    }
  });
}

async function openReplyBox(article, reply) {
  const replyBtn = getReplyButton(article);
  if (!replyBtn) return;

  replyBtn.click();
  await sleep(500);

  const textarea = getTextArea();
  if (!textarea) return;

  textarea.focus();
  document.execCommand('insertText', false, reply);
  textarea.dispatchEvent(new InputEvent('input', { bubbles: true }));
}

function showNotification(message) {
  const existing = document.querySelector('.autoengage-notification');
  if (existing) existing.remove();

  const notification = document.createElement('div');
  notification.className = 'autoengage-notification';
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  setTimeout(() => notification.classList.add('show'), 10);
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  }, 2500);
}

function observeTweets() {
  const observer = new MutationObserver(() => {
    createManualGenerateButton();
    
    if (isAutoEngaging) {
      const visibleTweets = getVisibleTweets();
      if (visibleTweets.length > 0 && !document.querySelector('.autoengage-floating-control')) {
        showFloatingControl();
      }
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'startAutoEngage') {
    startAutoEngage();
    sendResponse({ success: true });
  }
  
  if (request.action === 'stopAutoEngage') {
    stopAutoEngage();
    sendResponse({ success: true });
  }
  
  if (request.action === 'getStatus') {
    sendResponse({ isAutoEngaging });
  }
  
  return true;
});

setTimeout(() => {
  createManualGenerateButton();
  observeTweets();
  
  chrome.storage.local.get(['autoMode']).then(settings => {
    if (settings.autoMode) {
      startAutoEngage();
    }
  });
}, 1500);
