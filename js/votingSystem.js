
// votingSystem.js - Voting System Module
// Handles voting, device tracking, real-time counts, verdict

function renderVoting(trial) {
  const container = document.getElementById('trial-voting-container');
  if (!container) return;
  if (trial.status !== 'Active') {
    container.innerHTML = `<b>Voting closed. Verdict: ${trial.verdict}</b>`;
    return;
  }
  const voted = getVoted(trial.caseNum);
  container.innerHTML = `
    <div class="voting-buttons">
      <button id="vote-innocent" ${voted ? 'disabled' : ''} aria-label="Vote Innocent">Innocent (${trial.votes.innocent})</button>
      <button id="vote-guilty" ${voted ? 'disabled' : ''} aria-label="Vote Guilty">Guilty (${trial.votes.guilty})</button>
    </div>
    <div id="vote-status"></div>
  `;
  document.getElementById('vote-innocent').onclick = () => castVote(trial, 'innocent');
  document.getElementById('vote-guilty').onclick = () => castVote(trial, 'guilty');
}

function castVote(trial, type) {
  if (getVoted(trial.caseNum)) return;
  // Simulate device/IP by localStorage
  setVoted(trial.caseNum);
  trial.votes[type]++;
  StorageManager.set('pixelPardonCurrentTrial', trial);
  renderVoting(trial);
  setVoteStatus('Vote cast!');
}

function getVoted(caseNum) {
  return !!StorageManager.get('pixelPardonVoted_' + caseNum);
}

function setVoted(caseNum) {
  StorageManager.set('pixelPardonVoted_' + caseNum, true);
}

function setVoteStatus(msg) {
  const el = document.getElementById('vote-status');
  if (el) el.textContent = msg;
}

window.VotingSystem = {
  renderVoting
};
