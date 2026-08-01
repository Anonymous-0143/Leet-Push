import { Storage } from './storage.js';
import { GITHUB_API_URL } from '../utils/constants.js';

export const Auth = {
  /**
   * Validates a GitHub Personal Access Token by making an authenticated API call
   */
  async validateToken(token) {
    try {
      const response = await fetch(`${GITHUB_API_URL}/user`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });
      if (response.status === 200) {
        const data = await response.json();
        return { valid: true, username: data.login };
      }
      return { valid: false, error: 'Invalid Token' };
    } catch (error) {
      console.error("Token validation error:", error);
      return { valid: false, error: error.message };
    }
  },

  /**
   * Check if user is currently authenticated with all required config
   */
  async checkAuthStatus() {
    const settings = await Storage.getSettings();
    if (!settings.token || !settings.username || !settings.repository) {
      return false;
    }
    return true;
  }
};
