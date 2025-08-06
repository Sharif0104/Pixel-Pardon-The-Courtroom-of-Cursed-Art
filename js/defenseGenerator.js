
// defenseGenerator.js - Public Defender Bot Module
// Absurd legal defense generator using Chance.js

// Minimal Chance.js random for demo (replace with CDN in production)
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function randomPick(arr) {
  return arr[randomInt(0, arr.length - 1)];
}

const LEGAL_JARGON = [
  'habeas pixelus', 'artistic mens rea', 'pixel corpus', 'colorus interruptus',
  'retroactive doodle defense', 'palette of innocence', 'juris doodle', 'exhibit A(rt)'
];
const WITNESSES = [
  'Pixel Pete', 'Judge JPEG', 'Ms. Bitmap', 'The Honorable GIF', 'Counselor Canvas', 'Bailiff Bitmap', 'Sketchy Steve'
];
const DEFENSE_TEMPLATES = [
  'My client pleads not guilty by reason of {jargon}.',
  'Clearly, this art is protected under the {jargon} clause.',
  'The evidence is circumstantial and pixelated at best.',
  'As testified by {witness}, this is a masterpiece, not a misdemeanor.',
  'No jury could convict after seeing such {jargon}.',
  'Objection! The prosecution is colorblind to {jargon}.',
  'In the name of {witness}, we demand a retrial!'
];

function renderDefense(trial) {
  const container = document.getElementById('trial-defender-container');
  if (!container) return;
  const defense = generateDefense(trial);
  container.innerHTML = `<div class="defense-bot"><b>Public Defender Bot:</b> <span>${defense}</span></div>`;
}

function generateDefense(trial) {
  const jargon = randomPick(LEGAL_JARGON);
  const witness = randomPick(WITNESSES);
  let template = randomPick(DEFENSE_TEMPLATES);
  template = template.replace('{jargon}', jargon).replace('{witness}', witness);
  // Context-aware: if art is mostly red, add a red joke
  if (trial && trial.art && trial.art.length > 1000 && trial.art.match(/A{10,}/i)) {
    template += ' (Clearly, the use of red is a cry for help, not a crime.)';
  }
  return template;
}

window.DefenseGenerator = {
  renderDefense
};
