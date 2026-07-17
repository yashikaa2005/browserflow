const API_BASE_URL = 'http://localhost:5000/api';

// Cache active tracking state in memory
let activeJourney = null;
let currentVisit = null;
let timerInterval = null;

// Initialize context menu on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'save-highlight',
    title: 'Save Highlight to BrowserFlow',
    contexts: ['selection']
  });
  console.log('BrowserFlow background initialized.');
});

// Load active tracking state from storage
chrome.storage.local.get(['activeJourney', 'currentVisit'], (result) => {
  if (result.activeJourney) {
    activeJourney = result.activeJourney;
    console.log('Loaded active journey:', activeJourney.name);
  }
  if (result.currentVisit) {
    currentVisit = result.currentVisit;
    startTimer();
  }
});

// Listen for messages from popup/content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'startTracking') {
    activeJourney = request.journey;
    chrome.storage.local.set({ activeJourney }, () => {
      // Start tracking current tab if valid
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) handleTabChange(tabs[0].id, tabs[0].url, tabs[0].title, tabs[0].favIconUrl);
      });
      sendResponse({ success: true });
    });
    return true;
  }

  if (request.action === 'stopTracking') {
    stopTrackingCurrent(() => {
      activeJourney = null;
      chrome.storage.local.remove(['activeJourney', 'currentVisit'], () => {
        sendResponse({ success: true });
      });
    });
    return true;
  }

  if (request.action === 'addQuickNote') {
    addNoteToCurrentPage(request.content, (res) => {
      sendResponse(res);
    });
    return true;
  }

  if (request.action === 'getActiveState') {
    sendResponse({ activeJourney, currentVisit });
    return true;
  }
});

// Listen to tab activation & updates
chrome.tabs.onActivated.addListener((activeInfo) => {
  chrome.tabs.get(activeInfo.tabId, (tab) => {
    if (tab && activeJourney) {
      handleTabChange(tab.id, tab.url, tab.title, tab.favIconUrl);
    }
  });
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.active && activeJourney) {
    handleTabChange(tabId, tab.url, tab.title, tab.favIconUrl);
  }
});

// Context Menu Highlight listener
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'save-highlight' && info.selectionText) {
    saveHighlight(info.selectionText, tab);
  }
});

// Main tab change logic
function handleTabChange(tabId, url, title, favicon) {
  if (!url || url.startsWith('chrome://') || url.startsWith('chrome-extension://')) {
    stopTrackingCurrent();
    return;
  }

  // If we are already tracking this exact URL, don't restart
  if (currentVisit && currentVisit.url === url) {
    return;
  }

  // Stop tracking the previous page visit first
  stopTrackingCurrent(() => {
    const domain = new URL(url).hostname;
    currentVisit = {
      url,
      title: title || 'Untitled Page',
      domain,
      favicon: favicon || '',
      visitedAt: new Date().toISOString(),
      timeSpentSeconds: 0
    };
    
    chrome.storage.local.set({ currentVisit }, () => {
      startTimer();
    });
  });
}

function startTimer() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    if (currentVisit) {
      currentVisit.timeSpentSeconds += 1;
      chrome.storage.local.set({ currentVisit });
    }
  }, 1000);
}

function stopTrackingCurrent(callback) {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }

  if (currentVisit && currentVisit.timeSpentSeconds > 0) {
    const visitToQueue = { ...currentVisit };
    currentVisit = null;
    chrome.storage.local.remove('currentVisit', () => {
      queueAndSync(visitToQueue, callback);
    });
  } else {
    currentVisit = null;
    chrome.storage.local.remove('currentVisit', () => {
      if (callback) callback();
    });
  }
}

// Push to sync queue and sync with backend
function queueAndSync(visitEvent, callback) {
  chrome.storage.local.get(['syncQueue', 'token'], (result) => {
    const queue = result.syncQueue || [];
    queue.push(visitEvent);
    
    chrome.storage.local.set({ syncQueue: queue }, () => {
      if (callback) callback();
      
      // Perform batch sync if token exists
      if (result.token && activeJourney) {
        performSync(result.token, activeJourney._id, queue);
      }
    });
  });
}

async function performSync(token, journeyId, queue) {
  if (queue.length === 0) return;

  try {
    const response = await fetch(`${API_BASE_URL}/extension/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ journeyId, events: queue })
    });

    const body = await response.json();
    if (body.success) {
      return new Promise((resolve) => {
        chrome.storage.local.set({ syncQueue: [] }, () => {
          chrome.storage.local.get(['visitMappings'], (res) => {
            const mappings = res.visitMappings || {};
            body.data.visits.forEach(v => {
              mappings[v.url] = v._id;
            });
            chrome.storage.local.set({ visitMappings: mappings }, () => {
              console.log(`Synced ${body.data.syncedCount} page visits.`);
              resolve(body);
            });
          });
        });
      });
    }
  } catch (err) {
    console.error('Failed to sync page visits:', err);
  }
}

// Add Note directly to current page
function addNoteToCurrentPage(content, callback) {
  chrome.storage.local.get(['token', 'activeJourney', 'currentVisit', 'visitMappings', 'syncQueue'], async (res) => {
    const { token, activeJourney, currentVisit, visitMappings, syncQueue } = res;
    if (!token || !activeJourney || !currentVisit) {
      return callback({ success: false, message: 'No active journey or page tracking' });
    }

    try {
      let pageVisitId = (visitMappings || {})[currentVisit.url];

      // If page isn't synced yet, trigger an immediate sync first
      if (!pageVisitId) {
        const tempQueue = [...(syncQueue || []), currentVisit];
        await performSync(token, activeJourney._id, tempQueue);
        
        // Retrieve the newly created ID
        const freshMappings = await new Promise(resolve => {
          chrome.storage.local.get('visitMappings', (r) => resolve(r.visitMappings || {}));
        });
        pageVisitId = freshMappings[currentVisit.url];
      }

      if (!pageVisitId) {
        return callback({ success: false, message: 'Could not resolve Page Visit ID. Please wait for page sync.' });
      }

      const noteRes = await fetch(`${API_BASE_URL}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          journeyId: activeJourney._id,
          pageVisitId,
          content
        })
      });

      const noteBody = await noteRes.json();
      callback(noteBody);
    } catch (err) {
      callback({ success: false, message: err.message });
    }
  });
}

// Save highlight from Context Menu click
async function saveHighlight(text, tab) {
  chrome.storage.local.get(['token', 'activeJourney', 'visitMappings', 'syncQueue', 'currentVisit'], async (res) => {
    const { token, activeJourney, visitMappings, syncQueue, currentVisit } = res;
    if (!token || !activeJourney) {
      console.warn('Cannot save highlight: User not authenticated or no active journey.');
      return;
    }

    const targetUrl = tab.url;
    let pageVisitId = (visitMappings || {})[targetUrl];

    try {
      // If the page visit is not synced yet, force a sync of the current visit queue
      if (!pageVisitId && currentVisit && currentVisit.url === targetUrl) {
        const tempQueue = [...(syncQueue || []), currentVisit];
        await performSync(token, activeJourney._id, tempQueue);
        
        const freshMappings = await new Promise(resolve => {
          chrome.storage.local.get('visitMappings', (r) => resolve(r.visitMappings || {}));
        });
        pageVisitId = freshMappings[targetUrl];
      }

      if (!pageVisitId) {
        console.error('Could not sync page to backend to attach highlight.');
        return;
      }

      // Save Highlight
      await fetch(`${API_BASE_URL}/highlights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          journeyId: activeJourney._id,
          pageVisitId,
          text,
          color: 'yellow'
        })
      });
      console.log('Highlight saved successfully:', text);
    } catch (err) {
      console.error('Failed to save highlight:', err);
    }
  });
}
