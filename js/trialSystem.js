
// trialSystem.js - Trial System Module
// Handles trial creation, 7-day timer, status, evidence, and history

const TRIAL_KEY = 'pixelPardonCurrentTrial';
const HISTORY_KEY = 'pixelPardonTrialHistory';
const TRIAL_LENGTH_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function initTrialSystem() {
  renderTrialUI();
  renderTrialHistory();
}

function renderTrialUI() {
  const container = document.getElementById('trial-system-container');
  const trial = StorageManager.get(TRIAL_KEY);
  if (!trial || trial.status === 'Completed') {
    container.innerHTML = `
      <form id="trial-submit-form" autocomplete="off">
        <label>Title: <input type="text" id="trial-title-input" maxlength="40" required aria-label="Case title"></label><br>
        <label>Description:<br><textarea id="trial-desc-input" maxlength="200" required aria-label="Case description"></textarea></label><br>
        <button type="submit">Submit Cursed Art for Trial</button>
      </form>
      <div id="trial-submit-status"></div>
    `;
    document.getElementById('trial-submit-form').onsubmit = onTrialSubmit;
  } else {
    renderActiveTrial(trial);
  }
}

function onTrialSubmit(e) {
  e.preventDefault();
  const title = document.getElementById('trial-title-input').value.trim();
  const desc = document.getElementById('trial-desc-input').value.trim();
  if (!title || !desc) return;
  const art = window.PixelEditor ? window.PixelEditor.exportBase64() : null;
  if (!art) {
    setTrialStatus('Please create pixel art before submitting.');
    return;
  }
  const caseNum = generateCaseNumber();
  const now = Date.now();
  const trial = {
    caseNum,
    title: sanitize(title),
    desc: sanitize(desc),
    art,
    start: now,
    end: now + TRIAL_LENGTH_MS,
    status: 'Active',
    votes: { innocent: 0, guilty: 0 },
    voters: [],
    verdict: null
  };
  StorageManager.set(TRIAL_KEY, trial);
  setTrialStatus('Case submitted! The trial has begun.');
  renderActiveTrial(trial);
}

function renderActiveTrial(trial) {
  const container = document.getElementById('trial-system-container');
  const msLeft = trial.end - Date.now();
  const days = Math.max(0, Math.floor(msLeft / (24 * 60 * 60 * 1000)));
  const hours = Math.max(0, Math.floor((msLeft % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000)));
  const minutes = Math.max(0, Math.floor((msLeft % (60 * 60 * 1000)) / (60 * 1000)));
  container.innerHTML = `
    <div class="trial-case">
      <div class="trial-art"><img src="data:image/png;base64,${trial.art}" alt="Submitted pixel art evidence" width="${PIXEL_SIZE*GRID_SIZE}" height="${PIXEL_SIZE*GRID_SIZE}"></div>
      <div class="trial-info">
        <strong>Case #${trial.caseNum}</strong><br>
        <span><b>Title:</b> ${trial.title}</span><br>
        <span><b>Description:</b> ${trial.desc}</span><br>
        <span><b>Status:</b> ${trial.status}</span><br>
        <span><b>Time Left:</b> <span id="trial-timer">${days}d ${hours}h ${minutes}m</span></span>
      </div>
    </div>
    <div id="trial-voting-container"></div>
    <div id="trial-defender-container"></div>
  `;
  window.VotingSystem && window.VotingSystem.renderVoting(trial);
  window.DefenseGenerator && window.DefenseGenerator.renderDefense(trial);
  startTrialTimer(trial);
}

function startTrialTimer(trial) {
  const timer = document.getElementById('trial-timer');
  if (!timer) return;
  function update() {
    const msLeft = trial.end - Date.now();
    if (msLeft <= 0) {
      completeTrial(trial);
      return;
    }
    const days = Math.max(0, Math.floor(msLeft / (24 * 60 * 60 * 1000)));
    const hours = Math.max(0, Math.floor((msLeft % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000)));
    const minutes = Math.max(0, Math.floor((msLeft % (60 * 60 * 1000)) / (60 * 1000)));
    timer.textContent = `${days}d ${hours}h ${minutes}m`;
    setTimeout(update, 60000);
  }
  update();
}

function completeTrial(trial) {
  trial.status = 'Completed';
  trial.verdict = (trial.votes.innocent >= trial.votes.guilty) ? 'Innocent' : 'Guilty';
  StorageManager.set(TRIAL_KEY, trial);
  // Archive to history
  let history = StorageManager.get(HISTORY_KEY, []);
  history.unshift(trial);
  if (history.length > 50) history = history.slice(0, 50);
  StorageManager.set(HISTORY_KEY, history);
  StorageManager.remove(TRIAL_KEY);
  renderTrialUI();
  renderTrialHistory();
}

function renderTrialHistory() {
  const container = document.getElementById('trial-history-container');
  const history = StorageManager.get(HISTORY_KEY, []);
  if (!history.length) {
    container.innerHTML = '<em>No past cases yet.</em>';
    return;
  }
  container.innerHTML = history.map(trial => `
    <div class="trial-history-case">
      <img src="data:image/png;base64,${trial.art}" alt="Pixel art evidence" width="48" height="48">
      <span><b>Case #${trial.caseNum}</b> - ${trial.title} (${trial.verdict})</span>
      <span>Votes: Innocent ${trial.votes.innocent} / Guilty ${trial.votes.guilty}</span>
    </div>
  `).join('');
}

function generateCaseNumber() {
  const history = StorageManager.get(HISTORY_KEY, []);
  return (history.length ? history[0].caseNum + 1 : 1);
}

function setTrialStatus(msg) {
  const el = document.getElementById('trial-submit-status');
  if (el) el.textContent = msg;
}

function sanitize(str) {
  return str.replace(/[<>]/g, '');
}

window.TrialSystem = {
  init: initTrialSystem,
  renderTrialUI,
  renderTrialHistory
};
