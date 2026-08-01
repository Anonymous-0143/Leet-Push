import { scrapeSubmissionData } from './scraper.js';
import { EXTENSION_MESSAGES } from '../utils/constants.js';

let isSyncing = false;

export function initObserver() {
  const targetNode = document.body;
  const config = { childList: true, subtree: true };

  const callback = async function(mutationsList, observer) {
    for (let mutation of mutationsList) {
      if (mutation.type === 'childList') {
        // Look for the "Accepted" text that appears upon successful submission
        // LeetCode changes their DOM often, looking for text content is more robust than strict class names
        const acceptedElements = Array.from(document.querySelectorAll('span, div')).filter(
          el => el.textContent === 'Accepted' && 
                el.classList.contains('text-green-s') || 
                el.getAttribute('data-e2e-locator') === 'submission-result'
        );

        // A naive check: if we see "Accepted" and a runtime/memory UI, it's a success screen.
        if (acceptedElements.length > 0 && !isSyncing) {
          // Double check it's the submission panel by looking for "Runtime" or "Memory" nearby
          const submissionDetails = document.body.innerText.includes('Runtime') && document.body.innerText.includes('Memory');
          if (submissionDetails) {
            isSyncing = true;
            console.log("[LeetCode GitHub Sync] Accepted submission detected! Scraping...");
            
            try {
              const data = await scrapeSubmissionData();
              chrome.runtime.sendMessage(
                { action: EXTENSION_MESSAGES.SYNC_START, data },
                (response) => {
                  if (response && response.success) {
                    console.log("[LeetCode GitHub Sync] Push successful.");
                  } else {
                    console.error("[LeetCode GitHub Sync] Push failed:", response?.error);
                  }
                  // Allow next sync after some delay to prevent spam
                  setTimeout(() => { isSyncing = false; }, 5000);
                }
              );
            } catch (error) {
              console.error("[LeetCode GitHub Sync] Scraping failed:", error);
              isSyncing = false;
            }
          }
        }
      }
    }
  };

  const observer = new MutationObserver(callback);
  observer.observe(targetNode, config);
  console.log("[LeetCode GitHub Sync] Observer started.");
}
