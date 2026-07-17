const API_BASE_URL = 'http://localhost:5000/api';

// UI elements
const views = {
  login: document.getElementById('login-view'),
  select: document.getElementById('select-view'),
  active: document.getElementById('active-view')
};

const loginForm = document.getElementById('login-form');
const emailInput = document.getElementById('login-email');
const passwordInput = document.getElementById('login-pw');
const logoutBtn = document.getElementById('logout-button');
const globalError = document.getElementById('global-error');

const journeySelect = document.getElementById('journey-select');
const startTrackingBtn = document.getElementById('start-tracking-btn');
const openDashboardBtn1 = document.getElementById('open-dashboard-btn1');

const activeJourneyName = document.getElementById('active-journey-name');
const currentUrlDisplay = document.getElementById('current-url-display');
const quickNoteContent = document.getElementById('quick-note-content');
const submitNoteBtn = document.getElementById('submit-note-btn');
const noteError = document.getElementById('note-error');
const noteSuccess = document.getElementById('note-success');
const stopTrackingBtn = document.getElementById('stop-tracking-btn');
const openDashboardBtn2 = document.getElementById('open-dashboard-btn2');

// Initialize popup
document.addEventListener('DOMContentLoaded', () => {
  init();
});

// Setup click listeners for opening dashboard
const openDashboard = () => {
  chrome.tabs.create({ url: 'http://localhost:5173/app' });
};
openDashboardBtn1.addEventListener('click', openDashboard);
openDashboardBtn2.addEventListener('click', openDashboard);

function init() {
  chrome.storage.local.get(['token', 'activeJourney'], async (result) => {
    const { token, activeJourney } = result;

    if (!token) {
      showView('login');
      logoutBtn.style.display = 'none';
      return;
    }

    logoutBtn.style.display = 'block';

    if (activeJourney) {
      showView('active');
      setupActiveView(activeJourney);
    } else {
      showView('select');
      loadJourneys(token);
    }
  });
}

function showView(viewName) {
  Object.keys(views).forEach(name => {
    views[name].style.display = name === viewName ? 'block' : 'none';
  });
  globalError.style.display = 'none';
}

// ─── LOGIN FLOW ───────────────────────────────────────────────────────────────

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  globalError.style.display = 'none';
  
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const body = await response.json();
    if (!body.success) {
      throw new Error(body.message || 'Login failed');
    }

    // Save token and user details
    chrome.storage.local.set({
      token: body.data.token,
      user: body.data.user
    }, () => {
      init();
    });
  } catch (err) {
    globalError.textContent = err.message;
    globalError.style.display = 'block';
  }
});

logoutBtn.addEventListener('click', () => {
  // If we are tracking, stop first
  chrome.runtime.sendMessage({ action: 'stopTracking' }, () => {
    chrome.storage.local.remove(['token', 'user', 'activeJourney', 'currentVisit', 'visitMappings', 'syncQueue'], () => {
      init();
    });
  });
});

// ─── SELECT ACTIVE JOURNEY FLOW ────────────────────────────────────────────────

async function loadJourneys(token) {
  try {
    const response = await fetch(`${API_BASE_URL}/journeys`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    const body = await response.json();
    if (!body.success) throw new Error(body.message);

    const journeys = body.data.journeys || [];
    // Only display active statuses
    const activeStatuses = ['Researching', 'Comparing', 'Shortlisted'];
    const activeList = journeys.filter(j => activeStatuses.includes(j.status));

    journeySelect.innerHTML = '';

    if (activeList.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = '-- Create a journey in dashboard first --';
      journeySelect.appendChild(opt);
      startTrackingBtn.disabled = true;
      return;
    }

    activeList.forEach(journey => {
      const opt = document.createElement('option');
      opt.value = JSON.stringify(journey);
      opt.textContent = journey.name;
      journeySelect.appendChild(opt);
    });

    startTrackingBtn.disabled = false;
  } catch (err) {
    globalError.textContent = 'Error loading journeys: ' + err.message;
    globalError.style.display = 'block';
  }
}

startTrackingBtn.addEventListener('click', () => {
  const selectedVal = journeySelect.value;
  if (!selectedVal) return;

  const journey = JSON.parse(selectedVal);
  chrome.runtime.sendMessage({ action: 'startTracking', journey }, (response) => {
    if (response && response.success) {
      init();
    }
  });
});

// ─── ACTIVE TRACKING FLOW ──────────────────────────────────────────────────────

function setupActiveView(journey) {
  activeJourneyName.textContent = journey.name;
  
  // Get active tab URL to show user what page is being tracked
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      currentUrlDisplay.textContent = tabs[0].url;
    } else {
      currentUrlDisplay.textContent = 'No active tab';
    }
  });
}

submitNoteBtn.addEventListener('click', () => {
  const content = quickNoteContent.value.trim();
  if (!content) return;

  noteError.style.display = 'none';
  noteSuccess.style.display = 'none';
  submitNoteBtn.disabled = true;

  chrome.runtime.sendMessage({ action: 'addQuickNote', content }, (response) => {
    submitNoteBtn.disabled = false;
    if (response && response.success) {
      quickNoteContent.value = '';
      noteSuccess.style.display = 'block';
      setTimeout(() => { noteSuccess.style.display = 'none'; }, 2000);
    } else {
      noteError.textContent = response?.message || 'Failed to save note.';
      noteError.style.display = 'block';
    }
  });
});

stopTrackingBtn.addEventListener('click', () => {
  chrome.runtime.sendMessage({ action: 'stopTracking' }, (response) => {
    if (response && response.success) {
      init();
    }
  });
});
