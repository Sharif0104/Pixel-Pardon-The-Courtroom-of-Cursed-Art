
// app.js - Main integration and event wiring for Pixel Pardon
document.addEventListener('DOMContentLoaded', () => {
  if (window.PixelEditor && typeof window.PixelEditor.init === 'function') {
    window.PixelEditor.init();
  }
  if (window.TrialSystem && typeof window.TrialSystem.init === 'function') {
    window.TrialSystem.init();
  }
  // VotingSystem and DefenseGenerator will be initialized by trialSystem
});
