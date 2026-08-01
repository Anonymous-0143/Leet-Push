import { Storage } from '../background/storage.js';
import { Auth } from '../background/auth.js';
import { STORAGE_KEYS, EXTENSION_MESSAGES } from '../utils/constants.js';

document.addEventListener('DOMContentLoaded', async () => {
  const form = document.getElementById('settings-form');
  const tokenInput = document.getElementById('github-token');
  const usernameInput = document.getElementById('github-username');
  const repoInput = document.getElementById('github-repo');
  const branchInput = document.getElementById('github-branch');
  const autoPushInput = document.getElementById('auto-push');
  const saveBtn = document.getElementById('save-btn');
  const statusMsg = document.getElementById('status-message');

  // Load current settings
  const settings = await Storage.getSettings();
  if (settings.token) tokenInput.value = settings.token;
  if (settings.username) usernameInput.value = settings.username;
  if (settings.repository) repoInput.value = settings.repository;
  if (settings.branch) branchInput.value = settings.branch;
  autoPushInput.checked = settings.autoPush !== false; // Default true

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    saveBtn.disabled = true;
    saveBtn.textContent = 'Validating...';
    statusMsg.className = 'hidden';

    const token = tokenInput.value.trim();
    const username = usernameInput.value.trim();
    const repo = repoInput.value.trim();
    const branch = branchInput.value.trim() || 'main';
    const autoPush = autoPushInput.checked;

    try {
      // Validate Token first
      const authResult = await Auth.validateToken(token);
      
      if (!authResult.valid) {
        throw new Error(`Authentication failed: ${authResult.error}`);
      }
      
      if (authResult.username.toLowerCase() !== username.toLowerCase()) {
        console.warn("Token belongs to a different username. This might cause issues with pushes.");
      }

      await Storage.set(STORAGE_KEYS.GITHUB_TOKEN, token);
      await Storage.set(STORAGE_KEYS.USERNAME, username);
      await Storage.set(STORAGE_KEYS.REPOSITORY, repo);
      await Storage.set(STORAGE_KEYS.BRANCH, branch);
      await Storage.set(STORAGE_KEYS.AUTO_PUSH, autoPush);

      statusMsg.textContent = 'Settings saved successfully!';
      statusMsg.className = 'success';
      
    } catch (error) {
      statusMsg.textContent = error.message;
      statusMsg.className = 'error';
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save Settings';
      
      // Hide message after 3 seconds
      setTimeout(() => {
        statusMsg.className = 'hidden';
      }, 3000);
    }
  });

  const recalculateBtn = document.getElementById('recalculate-btn');
  recalculateBtn.addEventListener('click', () => {
    recalculateBtn.disabled = true;
    recalculateBtn.textContent = 'Fetching from GitHub...';
    statusMsg.className = 'hidden';
    
    chrome.runtime.sendMessage({ action: EXTENSION_MESSAGES.RECALCULATE_STATS }, (response) => {
      if (response && response.success) {
        statusMsg.textContent = 'Stats successfully synced with GitHub!';
        statusMsg.className = 'success';
      } else {
        statusMsg.textContent = `Failed to recalculate: ${response?.error}`;
        statusMsg.className = 'error';
      }
      recalculateBtn.disabled = false;
      recalculateBtn.textContent = 'Recalculate Stats from GitHub';
    });
  });
});
