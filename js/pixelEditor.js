
// pixelEditor.js - Pixel Editor Module
// Pixel Editor: 16x16 grid, scalable, palette, tools, undo/redo, export, save/load

const PIXEL_SIZE = 24;
const GRID_SIZE = 16;
const CANVAS_SIZE = PIXEL_SIZE * GRID_SIZE;
const PALETTE = [
  '#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff',
  '#7f7f7f', '#b5651d', '#e67e22', '#f1c40f', '#2ecc40', '#3498db', '#9b59b6', '#e84393',
];

let pixelData = [];
let undoStack = [];
let redoStack = [];
let currentColor = PALETTE[0];
let currentTool = 'brush';
let isDrawing = false;
let lastPos = null;

function initPixelEditor() {
  const container = document.getElementById('pixel-editor-container');
  container.innerHTML = `
    <div class="pixel-editor-ui">
      <canvas id="pixel-canvas" width="${CANVAS_SIZE}" height="${CANVAS_SIZE}" aria-label="Pixel Art Canvas" tabindex="0"></canvas>
      <div class="palette" id="palette"></div>
      <input type="color" id="color-picker" aria-label="Custom color picker">
      <div class="tools">
        <button id="tool-brush" aria-label="Brush tool">🖌️</button>
        <button id="tool-eraser" aria-label="Eraser tool">🧽</button>
        <button id="tool-fill" aria-label="Fill bucket tool">🪣</button>
        <button id="undo-btn" aria-label="Undo">↩️</button>
        <button id="redo-btn" aria-label="Redo">↪️</button>
        <button id="clear-btn" aria-label="Clear canvas">🗑️</button>
        <button id="export-btn" aria-label="Export art">💾</button>
        <button id="save-draft-btn" aria-label="Save draft">💡</button>
        <button id="load-draft-btn" aria-label="Load draft">📂</button>
      </div>
    </div>
    <div id="pixel-editor-status" aria-live="polite"></div>
  `;
  pixelData = createEmptyGrid();
  drawCanvas();
  renderPalette();
  bindEditorEvents();
}

function createEmptyGrid() {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill('#ffffff'));
}

function drawCanvas() {
  const canvas = document.getElementById('pixel-canvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      ctx.fillStyle = pixelData[y][x];
      ctx.fillRect(x * PIXEL_SIZE, y * PIXEL_SIZE, PIXEL_SIZE, PIXEL_SIZE);
      ctx.strokeStyle = '#222';
      ctx.strokeRect(x * PIXEL_SIZE, y * PIXEL_SIZE, PIXEL_SIZE, PIXEL_SIZE);
    }
  }
}

function renderPalette() {
  const paletteDiv = document.getElementById('palette');
  paletteDiv.innerHTML = '';
  PALETTE.forEach(color => {
    const swatch = document.createElement('button');
    swatch.className = 'palette-swatch';
    swatch.style.background = color;
    swatch.setAttribute('aria-label', `Color ${color}`);
    swatch.onclick = () => {
      currentColor = color;
      document.getElementById('color-picker').value = color;
    };
    paletteDiv.appendChild(swatch);
  });
  document.getElementById('color-picker').oninput = e => {
    currentColor = e.target.value;
  };
}

function bindEditorEvents() {
  const canvas = document.getElementById('pixel-canvas');
  canvas.addEventListener('mousedown', onCanvasDown);
  canvas.addEventListener('mousemove', onCanvasMove);
  canvas.addEventListener('mouseup', onCanvasUp);
  canvas.addEventListener('mouseleave', onCanvasUp);
  canvas.addEventListener('touchstart', onCanvasTouch, { passive: false });
  canvas.addEventListener('touchmove', onCanvasTouch, { passive: false });
  canvas.addEventListener('touchend', onCanvasUp);
  document.getElementById('tool-brush').onclick = () => currentTool = 'brush';
  document.getElementById('tool-eraser').onclick = () => currentTool = 'eraser';
  document.getElementById('tool-fill').onclick = () => currentTool = 'fill';
  document.getElementById('undo-btn').onclick = undo;
  document.getElementById('redo-btn').onclick = redo;
  document.getElementById('clear-btn').onclick = clearCanvas;
  document.getElementById('export-btn').onclick = exportArt;
  document.getElementById('save-draft-btn').onclick = saveDraft;
  document.getElementById('load-draft-btn').onclick = loadDraft;
}

function getCellFromEvent(e) {
  const rect = e.target.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  const x = Math.floor((clientX - rect.left) / PIXEL_SIZE);
  const y = Math.floor((clientY - rect.top) / PIXEL_SIZE);
  return { x, y };
}

function onCanvasDown(e) {
  e.preventDefault();
  isDrawing = true;
  lastPos = getCellFromEvent(e);
  pushUndo();
  handleDraw(lastPos.x, lastPos.y);
}

function onCanvasMove(e) {
  if (!isDrawing) return;
  const pos = getCellFromEvent(e);
  if (pos.x !== lastPos.x || pos.y !== lastPos.y) {
    handleDraw(pos.x, pos.y);
    lastPos = pos;
  }
}

function onCanvasUp(e) {
  isDrawing = false;
  lastPos = null;
}

function onCanvasTouch(e) {
  e.preventDefault();
  const type = e.type;
  if (type === 'touchstart') {
    isDrawing = true;
    lastPos = getCellFromEvent(e);
    pushUndo();
    handleDraw(lastPos.x, lastPos.y);
  } else if (type === 'touchmove' && isDrawing) {
    const pos = getCellFromEvent(e);
    if (pos.x !== lastPos.x || pos.y !== lastPos.y) {
      handleDraw(pos.x, pos.y);
      lastPos = pos;
    }
  } else if (type === 'touchend') {
    isDrawing = false;
    lastPos = null;
  }
}

function handleDraw(x, y) {
  if (x < 0 || y < 0 || x >= GRID_SIZE || y >= GRID_SIZE) return;
  if (currentTool === 'brush') {
    pixelData[y][x] = currentColor;
  } else if (currentTool === 'eraser') {
    pixelData[y][x] = '#ffffff';
  } else if (currentTool === 'fill') {
    fillBucket(x, y, pixelData[y][x], currentColor);
  }
  drawCanvas();
}

function fillBucket(x, y, targetColor, fillColor) {
  if (targetColor === fillColor) return;
  const stack = [[x, y]];
  while (stack.length) {
    const [cx, cy] = stack.pop();
    if (
      cx >= 0 && cy >= 0 && cx < GRID_SIZE && cy < GRID_SIZE &&
      pixelData[cy][cx] === targetColor
    ) {
      pixelData[cy][cx] = fillColor;
      stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
    }
  }
}

function pushUndo() {
  undoStack.push(JSON.stringify(pixelData));
  if (undoStack.length > 50) undoStack.shift();
  redoStack = [];
}

function undo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(pixelData));
  pixelData = JSON.parse(undoStack.pop());
  drawCanvas();
}

function redo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(pixelData));
  pixelData = JSON.parse(redoStack.pop());
  drawCanvas();
}

function clearCanvas() {
  pushUndo();
  pixelData = createEmptyGrid();
  drawCanvas();
}

function exportArt() {
  const canvas = document.getElementById('pixel-canvas');
  const dataUrl = canvas.toDataURL('image/png');
  const base64 = dataUrl.split(',')[1];
  navigator.clipboard.writeText(base64).then(() => {
    setStatus('Pixel art exported as Base64 and copied to clipboard!');
  }, () => {
    setStatus('Export failed.');
  });
}

function saveDraft() {
  try {
    localStorage.setItem('pixelPardonDraft', JSON.stringify(pixelData));
    setStatus('Draft saved!');
  } catch (e) {
    setStatus('Failed to save draft.');
  }
}

function loadDraft() {
  try {
    const draft = localStorage.getItem('pixelPardonDraft');
    if (draft) {
      pixelData = JSON.parse(draft);
      drawCanvas();
      setStatus('Draft loaded!');
    } else {
      setStatus('No draft found.');
    }
  } catch (e) {
    setStatus('Failed to load draft.');
  }
}

function setStatus(msg) {
  const status = document.getElementById('pixel-editor-status');
  status.textContent = msg;
  setTimeout(() => { status.textContent = ''; }, 3000);
}

// Expose for integration
window.PixelEditor = {
  init: initPixelEditor,
  getPixelData: () => pixelData,
  setPixelData: (data) => { pixelData = data; drawCanvas(); },
  exportBase64: () => {
    const canvas = document.getElementById('pixel-canvas');
    return canvas.toDataURL('image/png').split(',')[1];
  }
};
