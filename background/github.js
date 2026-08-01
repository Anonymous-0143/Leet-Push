import { GITHUB_API_URL } from '../utils/constants.js';
import { Storage } from './storage.js';
import { utoa } from '../utils/base64.js';

export class GitHubAPI {
  constructor() {
    this.token = null;
    this.username = null;
    this.repo = null;
    this.branch = null;
  }

  async init() {
    const settings = await Storage.getSettings();
    this.token = settings.token;
    this.username = settings.username;
    this.repo = settings.repository;
    this.branch = settings.branch || 'main';
  }

  getHeaders() {
    return {
      'Authorization': `Bearer ${this.token}`,
      'Accept': 'application/vnd.github.v3+json',
      'Content-Type': 'application/json'
    };
  }

  async getFile(path) {
    const url = `${GITHUB_API_URL}/repos/${this.username}/${this.repo}/contents/${path}?ref=${this.branch}`;
    const response = await fetch(url, { headers: this.getHeaders() });
    
    if (response.status === 404) {
      return null; // File doesn't exist
    }
    
    if (!response.ok) {
      throw new Error(`Failed to get file ${path}: ${response.statusText}`);
    }
    
    return await response.json();
  }

  async getTree() {
    const url = `${GITHUB_API_URL}/repos/${this.username}/${this.repo}/git/trees/${this.branch}?recursive=1`;
    const response = await fetch(url, { headers: this.getHeaders() });
    if (!response.ok) {
      throw new Error(`Failed to get tree: ${response.statusText}`);
    }
    return await response.json();
  }

  async createOrUpdateFile(path, content, message) {
    const existingFile = await this.getFile(path);
    const body = {
      message,
      content: utoa(content),
      branch: this.branch
    };

    if (existingFile && existingFile.sha) {
      body.sha = existingFile.sha;
    }

    const url = `${GITHUB_API_URL}/repos/${this.username}/${this.repo}/contents/${path}`;
    const response = await fetch(url, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error(`Failed to commit ${path}: ${response.statusText}`);
    }

    return await response.json();
  }
}
