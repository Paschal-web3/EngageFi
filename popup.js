document.addEventListener('DOMContentLoaded', async () => {
  const apiKeyInput = document.getElementById('api-key');
  const modelSelect = document.getElementById('model');
  const saveBtn = document.getElementById('save-btn');
  const messageEl = document.getElementById('message');
  const statusText = document.getElementById('status-text');
  const remainingEl = document.getElementById('remaining');
  const rateLimitEl = document.getElementById('rate-limit');
  const toggleAutoBtn = document.getElementById('toggle-auto-btn');
  const btnText = document.getElementById('btn-text');
  const btnIcon = document.querySelector('.btn-icon');
  
  const autoScrollCheckbox = document.getElementById('auto-scroll');
  const autoLikeCheckbox = document.getElementById('auto-like');
  const autoCommentCheckbox = document.getElementById('auto-comment');
  const commentRateInput = document.getElementById('comment-rate');
  const speedPresetSelect = document.getElementById('speed-preset');

  const saved = await chrome.storage.local.get([
    'apiKey', 
    'model', 
    'autoScroll', 
    'autoLike', 
    'autoComment', 
    'commentRate',
    'speedPreset'
  ]);
  
  if (saved.apiKey) {
    apiKeyInput.value = saved.apiKey;
    statusText.textContent = 'API key configured';
    statusText.parentElement.classList.add('configured');
  } else {
    statusText.textContent = 'No API key set';
    statusText.parentElement.classList.add('not-configured');
  }

  if (saved.model) {
    modelSelect.value = saved.model;
  }

  autoScrollCheckbox.checked = saved.autoScroll !== false;
  autoLikeCheckbox.checked = saved.autoLike !== false;
  autoCommentCheckbox.checked = saved.autoComment !== false;
  commentRateInput.value = saved.commentRate || 0.3;
  speedPresetSelect.value = saved.speedPreset || 'normal';

  try {
    const rateLimit = await chrome.runtime.sendMessage({ action: 'getRateLimit' });
    remainingEl.textContent = rateLimit.remaining;
    rateLimitEl.classList.remove('hidden');
  } catch (e) {
    console.log('Could not get rate limit');
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && (tab.url.includes('twitter.com') || tab.url.includes('x.com'))) {
    try {
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'getStatus' });
      if (response && response.isAutoEngaging) {
        updateToggleButton(true);
      }
    } catch (e) {
      console.log('Content script not loaded');
    }
  }

  toggleAutoBtn.addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab || (!tab.url.includes('twitter.com') && !tab.url.includes('x.com'))) {
      await chrome.tabs.create({ url: 'https://twitter.com' });
      setTimeout(() => {
        chrome.runtime.sendMessage({ action: 'startAutoEngage' });
      }, 2000);
      updateToggleButton(true);
      return;
    }

    try {
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'getStatus' });
      const isEngaging = response && response.isAutoEngaging;
      
      if (isEngaging) {
        await chrome.tabs.sendMessage(tab.id, { action: 'stopAutoEngage' });
        updateToggleButton(false);
      } else {
        await chrome.tabs.sendMessage(tab.id, { action: 'startAutoEngage' });
        updateToggleButton(true);
      }
    } catch (e) {
      await chrome.tabs.sendMessage(tab.id, { action: 'startAutoEngage' });
      updateToggleButton(true);
    }
  });

  saveBtn.addEventListener('click', async () => {
    const apiKey = apiKeyInput.value.trim();
    const model = modelSelect.value;
    const speedPreset = speedPresetSelect.value;
    
    const settings = {
      apiKey,
      model,
      autoScroll: autoScrollCheckbox.checked,
      autoLike: autoLikeCheckbox.checked,
      autoComment: autoCommentCheckbox.checked,
      commentRate: parseFloat(commentRateInput.value),
      speedPreset
    };

    if (settings.autoComment && !apiKey) {
      showMessage('Please enter an API key for auto-comment', 'error');
      return;
    }

    if (apiKey && !apiKey.startsWith('sk-')) {
      showMessage('Invalid API key format', 'error');
      return;
    }

    await chrome.storage.local.set(settings);
    
    if (apiKey) {
      statusText.textContent = 'API key configured';
      statusText.parentElement.classList.remove('not-configured');
      statusText.parentElement.classList.add('configured');
    }
    
    showMessage('Settings saved!', 'success');
    setTimeout(() => messageEl.classList.add('hidden'), 3000);
  });

  function updateToggleButton(isEngaging) {
    if (isEngaging) {
      btnText.textContent = 'Stop Auto-Engage';
      btnIcon.textContent = '⏹️';
      toggleAutoBtn.classList.add('active');
    } else {
      btnText.textContent = 'Start Auto-Engage';
      btnIcon.textContent = '▶️';
      toggleAutoBtn.classList.remove('active');
    }
  }

  function showMessage(text, type) {
    messageEl.textContent = text;
    messageEl.className = `message ${type}`;
    messageEl.classList.remove('hidden');
  }
});
