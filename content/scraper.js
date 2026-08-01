import { fetchQuestionData } from './graphql.js';
import { extractComplexity } from '../utils/helpers.js';

export async function scrapeSubmissionData() {
  const urlObj = new URL(window.location.href);
  const pathParts = urlObj.pathname.split('/').filter(Boolean);
  
  if (pathParts[0] !== 'problems' || !pathParts[1]) {
    throw new Error("Not a valid LeetCode problem URL.");
  }
  
  const titleSlug = pathParts[1];
  
  // Try GraphQL First
  let questionData = await fetchQuestionData(titleSlug);
  
  // Scrape DOM for submission specific details
  // Wait a small delay to ensure DOM is fully populated with Accepted data
  await new Promise(r => setTimeout(r, 1000));
  
  const runtimeEl = document.querySelector('[data-e2e-locator="submission-result"] .text-sd-green-50, .text-green-s');
  const memoryEl = document.querySelectorAll('[data-e2e-locator="submission-result"] .text-sd-green-50, .text-green-s')[1] || 
                   document.querySelector('span:contains("MB")'); 
                   
  const runtimeText = runtimeEl ? runtimeEl.innerText.trim() : 'N/A';
  // Sometimes memory is the second element with that class, this requires robust selectors.
  const memoryText = memoryEl ? memoryEl.innerText.trim() : 'N/A';
  
  // Scrape Code
  // Monaco editor lines
  const codeLines = Array.from(document.querySelectorAll('.view-lines .view-line'));
  let code = '';
  if (codeLines.length > 0) {
    code = codeLines.map(line => line.innerText).join('\n');
  } else {
    // Fallback if we are in submission details view
    const codeArea = document.querySelector('code');
    if (codeArea) code = codeArea.innerText;
  }

  // Scrape Language
  const langBtn = document.querySelector('button[id^="headlessui-listbox-button"]');
  const language = langBtn ? langBtn.innerText.trim() : 'python3'; // Fallback
  
  // Complexity from comments
  const complexity = extractComplexity(code);

  return {
    frontendId: questionData ? questionData.questionFrontendId : '0000',
    title: questionData ? questionData.title : titleSlug,
    titleSlug: titleSlug,
    difficulty: questionData ? questionData.difficulty : 'Unknown',
    content: questionData ? questionData.content : '',
    tags: questionData && questionData.topicTags ? questionData.topicTags.map(t => t.name) : [],
    url: window.location.href,
    language,
    code,
    runtime: runtimeText,
    memory: memoryText,
    complexity
  };
}
