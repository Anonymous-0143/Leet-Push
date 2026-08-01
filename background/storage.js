import { STORAGE_KEYS } from '../utils/constants.js';

export const Storage = {
  /**
   * Get an item from local storage
   */
  async get(key) {
    return new Promise((resolve) => {
      chrome.storage.local.get([key], (result) => {
        resolve(result[key]);
      });
    });
  },

  /**
   * Set an item in local storage
   */
  async set(key, value) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [key]: value }, () => {
        resolve();
      });
    });
  },

  /**
   * Retrieve multiple settings at once
   */
  async getSettings() {
    return new Promise((resolve) => {
      const keys = [
        STORAGE_KEYS.GITHUB_TOKEN,
        STORAGE_KEYS.USERNAME,
        STORAGE_KEYS.REPOSITORY,
        STORAGE_KEYS.BRANCH,
        STORAGE_KEYS.AUTO_PUSH
      ];
      chrome.storage.local.get(keys, (result) => {
        resolve({
          token: result[STORAGE_KEYS.GITHUB_TOKEN],
          username: result[STORAGE_KEYS.USERNAME],
          repository: result[STORAGE_KEYS.REPOSITORY],
          branch: result[STORAGE_KEYS.BRANCH] || 'main',
          autoPush: result[STORAGE_KEYS.AUTO_PUSH] !== false // Default to true
        });
      });
    });
  },
  
  async getStats() {
    const stats = await this.get(STORAGE_KEYS.STATS);
    return stats || {
      total: 0,
      easy: 0,
      medium: 0,
      hard: 0,
      languages: {},
      commits: 0,
      lastSubmission: null,
      solvedIds: []
    };
  },
  
  async updateStats(difficulty, language, problemId) {
    const stats = await this.getStats();
    
    if (!stats.solvedIds) stats.solvedIds = [];
    
    stats.commits++;
    stats.lastSubmission = new Date().toISOString();
    
    if (!stats.solvedIds.includes(problemId)) {
      stats.solvedIds.push(problemId);
      stats.total++;
      if (difficulty === 'Easy') stats.easy++;
      else if (difficulty === 'Medium') stats.medium++;
      else if (difficulty === 'Hard') stats.hard++;
      
      stats.languages[language] = (stats.languages[language] || 0) + 1;
    }
    
    await this.set(STORAGE_KEYS.STATS, stats);
    return stats;
  }
};
