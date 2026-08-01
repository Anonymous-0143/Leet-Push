import { EXTENSION_MESSAGES, STORAGE_KEYS } from '../utils/constants.js';
import { Storage } from './storage.js';
import { Auth } from './auth.js';
import { GitHubAPI } from './github.js';
import { generateFolderName, getExtensionForLanguage, formatDate } from '../utils/helpers.js';

const github = new GitHubAPI();

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === EXTENSION_MESSAGES.SYNC_START) {
    handleSync(request.data)
      .then(() => sendResponse({ success: true }))
      .catch((error) => {
        console.error("Sync error:", error);
        chrome.notifications.create({
          type: 'basic',
          iconUrl: '../assets/icons/icon48.png',
          title: 'LeetCode Sync Failed',
          message: error.message
        });
        sendResponse({ success: false, error: error.message });
      });
    return true; // Keeps the message channel open for async response
  }
  
  if (request.action === EXTENSION_MESSAGES.RECALCULATE_STATS) {
    handleRecalculate()
      .then(() => sendResponse({ success: true }))
      .catch((error) => {
        console.error("Recalculate error:", error);
        sendResponse({ success: false, error: error.message });
      });
    return true;
  }
});

async function handleRecalculate() {
  const isAuth = await Auth.checkAuthStatus();
  if (!isAuth) throw new Error("Not authenticated");

  await github.init();
  const treeData = await github.getTree();
  
  const folders = treeData.tree.filter(item => item.type === 'tree');
  
  let easy = 0; let med = 0; let hard = 0;
  const solvedIds = [];

  for (const folder of folders) {
    const parts = folder.path.split('/');
    if (parts.length === 2) {
      const difficulty = parts[0]; // 'easy', 'med', 'hard'
      const problemName = parts[1]; // '0001-Two-Sum'
      
      const idStr = problemName.split('-')[0];
      const id = idStr.replace(/^0+/, '') || '0';
      
      // Double check in case of unexpected folder names
      if (!isNaN(id) && !solvedIds.includes(id)) {
        solvedIds.push(id);
        if (difficulty === 'easy') easy++;
        else if (difficulty === 'med') med++;
        else if (difficulty === 'hard') hard++;
      }
    }
  }

  const oldStats = await Storage.getStats();
  const newStats = {
    ...oldStats,
    total: solvedIds.length,
    easy,
    medium: med,
    hard,
    solvedIds,
    lastSubmission: new Date().toISOString()
  };

  await Storage.set(STORAGE_KEYS.STATS, newStats);

  const rootReadmeContent = generateRootReadmeContent(newStats);
  await github.createOrUpdateFile(
    'README.md',
    rootReadmeContent,
    `Recalculate Root README & Stats`
  );
}

async function handleSync(problemData) {
  const isAuth = await Auth.checkAuthStatus();
  if (!isAuth) {
    throw new Error("Not authenticated. Please check your GitHub settings in the extension options.");
  }

  await github.init();

  const folderName = generateFolderName(problemData.frontendId, problemData.titleSlug);
  
  let difficultyFolder = problemData.difficulty.toLowerCase();
  if (difficultyFolder === 'medium') difficultyFolder = 'med';
  
  const basePath = `${difficultyFolder}/${folderName}`;
  
  // 1. Generate Markdown with embedded solution
  const readmeContent = generateReadmeContent(problemData);
  
  // 2. Generate Metadata
  const metadataContent = generateMetadataContent(problemData);
  
  // 3. Push to GitHub
  await github.createOrUpdateFile(
    `${basePath}/README.md`,
    readmeContent,
    `Add README for ${problemData.frontendId} ${problemData.title}`
  );
  
  await github.createOrUpdateFile(
    `${basePath}/metadata.json`,
    metadataContent,
    `Add metadata for ${problemData.frontendId} ${problemData.title}`
  );

  // 4. Update Stats & Root README
  const stats = await Storage.updateStats(problemData.difficulty, problemData.language, problemData.frontendId);
  const rootReadmeContent = generateRootReadmeContent(stats);
  
  await github.createOrUpdateFile(
    'README.md',
    rootReadmeContent,
    `Update Root README & Stats`
  );

  // Notify Success
  chrome.notifications.create({
    type: 'basic',
    iconUrl: '../assets/icons/icon48.png',
    title: 'LeetCode Sync Success',
    message: `Successfully pushed ${problemData.frontendId}. ${problemData.title}`
  });
}

function generateReadmeContent(data) {
  const diffBadgeColor = data.difficulty === 'Easy' ? 'success' : (data.difficulty === 'Medium' ? 'warning' : 'critical');
  return `# [${data.frontendId}. ${data.title}](${data.url})

![Difficulty](https://img.shields.io/badge/Difficulty-${data.difficulty}-${diffBadgeColor})
![Language](https://img.shields.io/badge/Language-${encodeURIComponent(data.language)}-blue)
![Runtime](https://img.shields.io/badge/Runtime-${encodeURIComponent(data.runtime)}-lightgrey)
![Memory](https://img.shields.io/badge/Memory-${encodeURIComponent(data.memory)}-lightgrey)

## Problem Statement
${data.content || "Problem statement not available."}

## Constraints
${data.constraints ? data.constraints.map(c => `- ${c}`).join('\n') : "N/A"}

## Topics
${data.tags ? data.tags.join(', ') : "N/A"}

## Approach & Complexity
- **Time Complexity**: ${data.complexity.time}
- **Space Complexity**: ${data.complexity.space}

## Solution
\`\`\`${data.language}
${data.code}
\`\`\`

> *Generated on ${formatDate()} by [LeetCode Auto Sync](https://github.com/)*
`;
}

function generateMetadataContent(data) {
  return JSON.stringify({
    id: data.frontendId,
    title: data.title,
    difficulty: data.difficulty,
    language: data.language,
    runtime: data.runtime,
    memory: data.memory,
    tags: data.tags,
    submission_date: new Date().toISOString(),
    url: data.url,
    leetcode_id: data.questionId,
    time_complexity: data.complexity.time,
    space_complexity: data.complexity.space
  }, null, 2);
}

function generateRootReadmeContent(stats) {
  return `# LeetCode Solutions

This repository contains my accepted LeetCode solutions, automatically synced via [LeetCode to GitHub Auto Sync Chrome Extension]().

## Statistics

- **Total Solved**: ${stats.total}
- **Easy**: ${stats.easy}
- **Medium**: ${stats.medium}
- **Hard**: ${stats.hard}

### Languages Used
${Object.entries(stats.languages).map(([lang, count]) => `- ${lang}: ${count}`).join('\n')}

> *Last updated: ${new Date(stats.lastSubmission).toLocaleString()}*
`;
}
