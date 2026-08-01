import { Storage } from '../background/storage.js';
import { Auth } from '../background/auth.js';

document.addEventListener('DOMContentLoaded', async () => {
  const syncToggle = document.getElementById('sync-toggle');
  const settingsBtn = document.getElementById('settings-btn');
  const viewGithubBtn = document.getElementById('view-github-btn');
  
  const authStatus = document.getElementById('auth-status');
  const repoName = document.getElementById('repo-name');
  const branchName = document.getElementById('branch-name');
  
  const statTotal = document.getElementById('stat-total');
  const statEasy = document.getElementById('stat-easy');
  const statMedium = document.getElementById('stat-medium');
  const statHard = document.getElementById('stat-hard');

  settingsBtn.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });
  
  chrome.storage.local.get(['syncEnabled'], (res) => {
    syncToggle.checked = res.syncEnabled !== false;
  });

  syncToggle.addEventListener('change', (e) => {
    chrome.storage.local.set({ syncEnabled: e.target.checked });
  });

  // Load Settings
  const settings = await Storage.getSettings();
  
  if (settings.token && settings.username && settings.repository) {
    const isAuth = await Auth.checkAuthStatus();
    if (isAuth) {
      authStatus.textContent = 'Connected';
      authStatus.className = 'badge success';
      repoName.textContent = settings.repository;
      branchName.textContent = settings.branch || 'main';
      
      viewGithubBtn.addEventListener('click', () => {
        window.open(`https://github.com/${settings.username}/${settings.repository}/tree/${settings.branch || 'main'}`, '_blank');
      });
    } else {
      authStatus.textContent = 'Invalid Token';
      authStatus.className = 'badge error';
      viewGithubBtn.disabled = true;
    }
  } else {
    authStatus.textContent = 'Not Configured';
    authStatus.className = 'badge error';
    viewGithubBtn.disabled = true;
  }

  // Load Stats
  const stats = await Storage.getStats();
  statTotal.textContent = stats.total || 0;
  statEasy.textContent = stats.easy || 0;
  statMedium.textContent = stats.medium || 0;
  statHard.textContent = stats.hard || 0;
});
