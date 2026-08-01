// Since Chrome doesn't support ES Modules directly in content scripts without a bundler, 
// we combine the necessary logic into this single file for the content script.

const EXTENSION_MESSAGES = {
  SYNC_START: "SYNC_START",
  SYNC_SUCCESS: "SYNC_SUCCESS",
  SYNC_ERROR: "SYNC_ERROR"
};

const LEETCODE_GRAPHQL = "https://leetcode.com/graphql";

const GQL_QUESTION_DATA = `
  query questionData($titleSlug: String!) {
    question(titleSlug: $titleSlug) {
      questionId
      questionFrontendId
      title
      titleSlug
      content
      isPaidOnly
      difficulty
      topicTags {
        name
        slug
      }
      hints
    }
  }
`;

async function fetchQuestionData(titleSlug) {
  try {
    const response = await fetch(LEETCODE_GRAPHQL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: GQL_QUESTION_DATA,
        variables: { titleSlug }
      })
    });
    
    if (!response.ok) throw new Error(`GraphQL Error: ${response.status}`);

    const data = await response.json();
    if (data && data.data && data.data.question) {
      return data.data.question;
    }
    return null;
  } catch (error) {
    console.error("Failed to fetch LeetCode GraphQL data:", error);
    return null;
  }
}

function extractComplexity(code) {
  const timeMatch = code.match(/Time Complexity:\s*(O\([^)]+\))/i);
  const spaceMatch = code.match(/Space Complexity:\s*(O\([^)]+\))/i);
  
  return {
    time: timeMatch ? timeMatch[1] : 'O(?)',
    space: spaceMatch ? spaceMatch[1] : 'O(?)'
  };
}

async function scrapeSubmissionData() {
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
  const memoryEls = document.querySelectorAll('[data-e2e-locator="submission-result"] .text-sd-green-50, .text-green-s');
  let memoryEl = memoryEls.length > 1 ? memoryEls[1] : null;
  if (!memoryEl) {
    // Fallback: search all spans for "MB"
    const spans = Array.from(document.querySelectorAll('span'));
    memoryEl = spans.find(span => span.textContent.includes('MB'));
  }
                   
  const runtimeText = runtimeEl ? runtimeEl.innerText.trim() : 'N/A';
  const memoryText = memoryEl ? memoryEl.innerText.trim() : 'N/A';
  
  // Scrape Code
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



let isSyncing = false;

function initObserver() {
  const targetNode = document.body;
  const config = { childList: true, subtree: true };

  const callback = async function(mutationsList, observer) {
    try {
      for (let mutation of mutationsList) {
        if (mutation.type === 'childList') {
          const acceptedElements = Array.from(document.querySelectorAll('span, div')).filter(
            el => el.textContent === 'Accepted' && 
                  (el.classList.contains('text-green-s') || 
                   el.getAttribute('data-e2e-locator') === 'submission-result')
          );
  
          if (acceptedElements.length > 0 && !isSyncing) {
            const submissionDetails = document.body.innerText.includes('Runtime') && document.body.innerText.includes('Memory');
            if (submissionDetails) {
              isSyncing = true;
              
              try {
                chrome.storage.local.get(['syncEnabled'], async (res) => {
                  if (chrome.runtime.lastError) {
                    console.warn("[LeetCode GitHub Sync] Context invalidated. Please refresh the page.");
                    isSyncing = false;
                    return;
                  }
                  if (res.syncEnabled === false) {
                    console.log("[LeetCode GitHub Sync] Sync is disabled in popup. Skipping.");
                    setTimeout(() => { isSyncing = false; }, 5000);
                    return;
                  }
                  
                  console.log("[LeetCode GitHub Sync] Accepted submission detected! Scraping...");
                  
                  try {
                    const data = await scrapeSubmissionData();
                    try {
                      chrome.runtime.sendMessage(
                        { action: EXTENSION_MESSAGES.SYNC_START, data },
                        (response) => {
                          if (chrome.runtime.lastError) {
                            console.warn("[LeetCode GitHub Sync] Communication error (Extension updated?). Please refresh the page.");
                            isSyncing = false;
                            return;
                          }
                          if (response && response.success) {
                            console.log("[LeetCode GitHub Sync] Push successful.");
                          } else {
                            console.error("[LeetCode GitHub Sync] Push failed:", response?.error);
                          }
                          setTimeout(() => { isSyncing = false; }, 5000);
                        }
                      );
                    } catch(e) {
                      console.warn("[LeetCode GitHub Sync] Cannot send message. Extension context invalidated. Please refresh the page.");
                      isSyncing = false;
                    }
                  } catch (error) {
                    console.error("[LeetCode GitHub Sync] Scraping failed:", error);
                    isSyncing = false;
                  }
                });
              } catch (storageError) {
                console.warn("[LeetCode GitHub Sync] Storage error (Extension context invalidated). Please refresh the page.");
                isSyncing = false;
              }
            }
          }
        }
      }
    } catch (globalError) {
      console.warn("[LeetCode GitHub Sync] Observer caught an error:", globalError);
    }
  };

  const observer = new MutationObserver(callback);
  observer.observe(targetNode, config);
  console.log("[LeetCode GitHub Sync] Observer started.");
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initObserver);
} else {
  initObserver();
}
