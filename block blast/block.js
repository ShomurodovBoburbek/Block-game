// Game Constants
const GRID_SIZE = 10;
const CELL_SIZE = 40; // Base cell size for calculations (will be relative but useful for shape drawing)

// Theme colors linked to CSS Variables
const COLORS = [
    'var(--color-0)',
    'var(--color-1)',
    'var(--color-2)',
    'var(--color-3)',
    'var(--color-4)',
    'var(--color-5)',
    'var(--color-6)'
];

// Helper to generate shapes
function createShape(blocks, colorIndex) {
    return { blocks, color: COLORS[colorIndex % COLORS.length] };
}

// Block shapes relative (x, y) starting from (0,0)
const SHAPES = [
    createShape([{x:0, y:0}], 0), // 1x1
    createShape([{x:0, y:0}, {x:1, y:0}], 1), // 2x1 H
    createShape([{x:0, y:0}, {x:0, y:1}], 2), // 1x2 V
    createShape([{x:0, y:0}, {x:1, y:0}, {x:2, y:0}], 3), // 3x1 H
    createShape([{x:0, y:0}, {x:0, y:1}, {x:0, y:2}], 4), // 1x3 V
    createShape([{x:0, y:0}, {x:1, y:0}, {x:2, y:0}, {x:3, y:0}], 5), // 4x1 H
    createShape([{x:0, y:0}, {x:0, y:1}, {x:0, y:2}, {x:0, y:3}], 6), // 1x4 V
    createShape([{x:0, y:0}, {x:1, y:0}, {x:0, y:1}, {x:1, y:1}], 0), // 2x2
    createShape([{x:0, y:0}, {x:1, y:0}, {x:2, y:0}, {x:0, y:1}, {x:0, y:2}], 1), // Large L (TL)
    createShape([{x:0, y:0}, {x:1, y:0}, {x:2, y:0}, {x:2, y:1}, {x:2, y:2}], 2), // Large L (TR)
    createShape([{x:0, y:0}, {x:1, y:0}, {x:1, y:1}], 3), // Small L 
    createShape([{x:0, y:0}, {x:1, y:0}, {x:2, y:0}, {x:1, y:1}, {x:1, y:2}], 4), // Large T
    createShape([{x:1, y:0}, {x:0, y:1}, {x:1, y:1}, {x:2, y:1}], 5), // Small T
    createShape([{x:0, y:0}, {x:1, y:0}, {x:1, y:1}, {x:2, y:1}], 6), // ZigZag
];

// Audio System (Synthesized sounds)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let soundEnabled = true;

function playSound(type) {
    if (!soundEnabled) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    const now = audioCtx.currentTime;
    
    if (type === 'place') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
        gainNode.gain.setValueAtTime(0.3, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
    } else if (type === 'clear') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.2);
        gainNode.gain.setValueAtTime(0.2, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
    } else if (type === 'combo') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.3);
        gainNode.gain.setValueAtTime(0.3, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
    } else if (type === 'gameover') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.8);
        gainNode.gain.setValueAtTime(0.3, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
        osc.start(now);
        osc.stop(now + 0.8);
    }
}

// Game State
let grid = Array(GRID_SIZE).fill().map(() => Array(GRID_SIZE).fill(null));
let score = 0;
let highScore = localStorage.getItem('blockBlastHighScore') || 0;
let activeDockShapes = 0;
let draggingShape = null;
let currentCombo = 0;

// DOM Elements
const gridEl = document.getElementById('grid');
const dockEl = document.getElementById('dock');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreEl = document.getElementById('final-score');
const soundBtn = document.getElementById('sound-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const restartBtn = document.getElementById('restart-btn');
const comboContainer = document.getElementById('combo-container');

// Theme DOM Elements
const themeBtn = document.getElementById('theme-btn');
const themeModal = document.getElementById('theme-modal');
const closeThemeBtn = document.getElementById('close-theme-btn');
const themeList = document.getElementById('theme-list');

// Themes logic
let currentThemeIndex = localStorage.getItem('blockBlastTheme') || 0;

function initThemes() {
    if (typeof THEMES === 'undefined') return;
    
    const categories = {};
    THEMES.forEach((theme, index) => {
        if (!categories[theme.category]) categories[theme.category] = [];
        categories[theme.category].push({ theme, index });
    });
    
    themeList.innerHTML = '';
    
    for (const [category, items] of Object.entries(categories)) {
        const catHeader = document.createElement('h3');
        catHeader.innerText = category;
        catHeader.style.width = '100%';
        catHeader.style.gridColumn = '1 / -1'; // Span full grid
        catHeader.style.marginTop = '15px';
        catHeader.style.marginBottom = '5px';
        catHeader.style.borderBottom = '1px solid rgba(255,255,255,0.2)';
        catHeader.style.textAlign = 'left';
        themeList.appendChild(catHeader);
        
        items.forEach((item) => {
            const btn = document.createElement('div');
            btn.className = 'theme-item';
            btn.innerText = item.theme.name;
            btn.style.background = item.theme.bgGradient;
            if (item.theme.cssClass === 'theme-light' || item.theme.category === 'Pastel') btn.style.color = '#333';
            
            btn.addEventListener('click', () => {
                applyTheme(item.index);
                themeModal.classList.add('hidden');
            });
            themeList.appendChild(btn);
        });
    }

    applyTheme(currentThemeIndex);
    
    themeBtn.addEventListener('click', () => themeModal.classList.remove('hidden'));
    closeThemeBtn.addEventListener('click', () => themeModal.classList.add('hidden'));
}

function applyTheme(index) {
    if (typeof THEMES === 'undefined') return;
    const theme = THEMES[index] || THEMES[0];
    currentThemeIndex = index;
    localStorage.setItem('blockBlastTheme', index);
    
    // reset classes
    document.body.className = '';
    if (theme.cssClass) {
        document.body.classList.add(theme.cssClass);
    }
    
    // Set custom props
    document.body.style.background = theme.bgGradient;
    const root = document.documentElement;
    if (theme.glassBg) root.style.setProperty('--glass-bg', theme.glassBg);
    if (theme.gridBg) root.style.setProperty('--grid-bg', theme.gridBg);
    if (theme.cellBg) root.style.setProperty('--cell-bg', theme.cellBg);
    
    theme.colors.forEach((c, i) => {
        root.style.setProperty(`--color-${i}`, c);
    });
}


// Sound toggle
soundBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundBtn.innerText = soundEnabled ? '🔊' : '🔇';
    if (soundEnabled && audioCtx.state === 'suspended') audioCtx.resume();
});

// Init Game
function init() {
    highScoreEl.innerText = highScore;
    initThemes(); // Initialize themes
    createGrid();
    spawnDockShapes();
    updateScore(0);
    gameOverScreen.classList.add('hidden');
    
    playAgainBtn.addEventListener('click', resetGame);
    restartBtn.addEventListener('click', resetGame);
}

function resetGame() {
    grid = Array(GRID_SIZE).fill().map(() => Array(GRID_SIZE).fill(null));
    currentCombo = 0;
    updateScore(-score); // reset to 0
    gameOverScreen.classList.add('hidden');
    drawGrid();
    spawnDockShapes();
}

function updateScore(points) {
    score += points;
    scoreEl.innerText = score;
    if (score > highScore) {
        highScore = score;
        highScoreEl.innerText = highScore;
        localStorage.setItem('blockBlastHighScore', highScore);
    }
}

// Grid functions
function createGrid() {
    gridEl.innerHTML = '';
    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = r;
            cell.dataset.col = c;
            gridEl.appendChild(cell);
        }
    }
}

function drawGrid() {
    Array.from(gridEl.children).forEach(cell => {
        const r = parseInt(cell.dataset.row);
        const c = parseInt(cell.dataset.col);
        const color = grid[r][c];
        if (color) {
            cell.classList.add('filled');
            cell.style.color = color;
            cell.style.backgroundColor = 'currentColor';
        } else {
            cell.className = 'cell';
            cell.style.color = '';
            cell.style.backgroundColor = '';
        }
    });
}

// Spawning blocks
function spawnDockShapes() {
    dockEl.innerHTML = '';
    activeDockShapes = 3;
    for (let i = 0; i < 3; i++) {
        const slot = document.createElement('div');
        slot.className = 'dock-slot';
        
        const shapeData = SHAPES[Math.floor(Math.random() * SHAPES.length)];
        const shapeEl = createShapeElement(shapeData);
        slot.appendChild(shapeEl);
        dockEl.appendChild(slot);
    }
    checkGameOver();
}

function createShapeElement(shapeData) {
    const el = document.createElement('div');
    el.className = 'shape';
    el.style.color = shapeData.color;
    
    // Calculate dimensions
    const maxC = Math.max(...shapeData.blocks.map(b => b.x));
    const maxR = Math.max(...shapeData.blocks.map(b => b.y));
    
    el.style.gridTemplateColumns = `repeat(${maxC + 1}, 25px)`;
    el.style.gridTemplateRows = `repeat(${maxR + 1}, 25px)`;
    
    // Fill blocks
    for (let r = 0; r <= maxR; r++) {
        for (let c = 0; c <= maxC; c++) {
            const cell = document.createElement('div');
            if (shapeData.blocks.some(b => b.x === c && b.y === r)) {
                cell.className = 'shape-cell';
            }
            el.appendChild(cell);
        }
    }
    el.dataset.shape = JSON.stringify(shapeData);
    
    // Drag events
    el.addEventListener('pointerdown', handleDragStart);
    return el;
}

// Drag & Drop
let dragOffsetX = 0;
let dragOffsetY = 0;
let initialTransform = '';
let initialSlot = null;

function handleDragStart(e) {
    if (e.target.classList.contains('shape-cell') || e.target.classList.contains('shape')) {
        draggingShape = e.target.closest('.shape');
        
        // Setup initial position relative to viewport
        const rect = draggingShape.getBoundingClientRect();
        initialTransform = draggingShape.style.transform;
        initialSlot = draggingShape.parentElement;
        
        dragOffsetX = e.clientX - rect.left;
        dragOffsetY = e.clientY - rect.top;
        
        // Move to body for absolute dragging
        draggingShape.classList.add('dragging');
        document.body.appendChild(draggingShape);
        
        moveShape(e.clientX, e.clientY);
        
        document.addEventListener('pointermove', handleDragMove);
        document.addEventListener('pointerup', handleDragEnd);
    }
}

function moveShape(clientX, clientY) {
    if (!draggingShape) return;
    const x = clientX - dragOffsetX;
    // Offset Y a bit so finger doesn't block view on mobile
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const yOffset = isTouch ? -50 : 0; 
    const y = clientY - dragOffsetY + yOffset;
    
    draggingShape.style.left = `${x}px`;
    draggingShape.style.top = `${y}px`;
}

function handleDragMove(e) {
    requestAnimationFrame(() => {
        moveShape(e.clientX, e.clientY);
        updateGhostPreview(e.clientX, e.clientY);
    });
}

function handleDragEnd(e) {
    document.removeEventListener('pointermove', handleDragMove);
    document.removeEventListener('pointerup', handleDragEnd);
    
    if (!draggingShape) return;
    
    const { r, c, valid } = getGridPositionFromEvent(e.clientX, e.clientY);
    const shapeData = JSON.parse(draggingShape.dataset.shape);
    
    if (valid && canPlace(shapeData, r, c)) {
        placeShape(shapeData, r, c);
        playSound('place');
        draggingShape.remove();
        activeDockShapes--;
        
        // trigger effects and clears
        triggerPlaceEffect(r, c, shapeData);
        processClears();
        
        if (activeDockShapes === 0) {
            spawnDockShapes();
        } else {
            checkGameOver();
        }
    } else {
        // Return to dock
        draggingShape.classList.remove('dragging');
        draggingShape.style.left = '';
        draggingShape.style.top = '';
        initialSlot.appendChild(draggingShape);
    }
    
    clearGhostPreview();
    draggingShape = null;
}

// Grid Mapping and Previews
function getGridPositionFromEvent(clientX, clientY) {
    if (!draggingShape) return { valid: false };
    
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const yOffset = isTouch ? -50 : 0;
    
    // Use the top-left of the dragging shape to find intersection with grid
    const shapeRect = draggingShape.getBoundingClientRect();
    const probeX = shapeRect.left + 12.5; // half of 25px shape-cell
    const probeY = shapeRect.top + 12.5;

    const gridRect = gridEl.getBoundingClientRect();
    
    if (probeX >= gridRect.left && probeX <= gridRect.right &&
        probeY >= gridRect.top && probeY <= gridRect.bottom) {
        
        const cellWidth = gridRect.width / GRID_SIZE;
        const cellHeight = gridRect.height / GRID_SIZE;
        
        const c = Math.floor((probeX - gridRect.left) / cellWidth);
        const r = Math.floor((probeY - gridRect.top) / cellHeight);
        
        return { r, c, valid: true };
    }
    return { valid: false };
}

function canPlace(shapeData, startR, startC) {
    for (let block of shapeData.blocks) {
        const r = startR + block.y;
        const c = startC + block.x;
        if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE || grid[r][c] !== null) {
            return false;
        }
    }
    return true;
}

function updateGhostPreview(clientX, clientY) {
    clearGhostPreview();
    const { r, c, valid } = getGridPositionFromEvent(clientX, clientY);
    
    if (valid) {
        const shapeData = JSON.parse(draggingShape.dataset.shape);
        const validPlacement = canPlace(shapeData, r, c);
        
        for (let block of shapeData.blocks) {
            const row = r + block.y;
            const col = c + block.x;
            if (row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE) {
                const cellIndex = row * GRID_SIZE + col;
                const cellEl = gridEl.children[cellIndex];
                if (validPlacement) {
                    cellEl.classList.add('ghost-cell');
                } else {
                    cellEl.classList.add('ghost-invalid');
                }
            }
        }
    }
}

function clearGhostPreview() {
    Array.from(gridEl.children).forEach(cell => {
        cell.classList.remove('ghost-cell');
        cell.classList.remove('ghost-invalid');
    });
}

function placeShape(shapeData, startR, startC) {
    for (let block of shapeData.blocks) {
        const r = startR + block.y;
        const c = startC + block.x;
        grid[r][c] = shapeData.color;
    }
    drawGrid();
    updateScore(shapeData.blocks.length);
}

function triggerPlaceEffect(startR, startC, shapeData) {
    for (let block of shapeData.blocks) {
        const r = startR + block.y;
        const c = startC + block.x;
        const cellIndex = r * GRID_SIZE + c;
        const cellEl = gridEl.children[cellIndex];
        cellEl.classList.add('placed-anim');
        setTimeout(() => cellEl.classList.remove('placed-anim'), 200);
    }
}

// Logic core: Rows and Cols checking
function processClears() {
    let rowsToClear = [];
    let colsToClear = [];

    // Check rows
    for (let r = 0; r < GRID_SIZE; r++) {
        if (grid[r].every(cell => cell !== null)) {
            rowsToClear.push(r);
        }
    }

    // Check cols
    for (let c = 0; c < GRID_SIZE; c++) {
        let colFull = true;
        for (let r = 0; r < GRID_SIZE; r++) {
            if (grid[r][c] === null) {
                colFull = false;
                break;
            }
        }
        if (colFull) colsToClear.push(c);
    }

    const totalLines = rowsToClear.length + colsToClear.length;

    if (totalLines > 0) {
        currentCombo++;
        playSound(totalLines > 1 ? 'combo' : 'clear');
        triggerComboUI(totalLines, currentCombo);
        
        // Points config
        const clearPoints = totalLines * 10 * currentCombo;
        updateScore(clearPoints);

        // Screenshake
        document.getElementById('game-container').classList.add('shake');
        setTimeout(() => document.getElementById('game-container').classList.remove('shake'), 400);

        // Visual clearing animation & spawn particles
        const cellsToClear = new Set();
        rowsToClear.forEach(r => {
            for (let c = 0; c < GRID_SIZE; c++) cellsToClear.add(`${r},${c}`);
        });
        colsToClear.forEach(c => {
            for (let r = 0; r < GRID_SIZE; r++) cellsToClear.add(`${r},${c}`);
        });

        cellsToClear.forEach(id => {
            const [r, c] = id.split(',').map(Number);
            const cellIndex = r * GRID_SIZE + c;
            const cellEl = gridEl.children[cellIndex];
            cellEl.classList.add('clearing');
            spawnParticles(cellEl.getBoundingClientRect(), grid[r][c]);
            
            // clear data
            grid[r][c] = null;
        });

        setTimeout(() => {
            drawGrid();
            Array.from(gridEl.children).forEach(cell => cell.classList.remove('clearing'));
            checkGameOver(); // Recalculate game over after clear
        }, 300);

    } else {
        currentCombo = 0; // Reset combo if no clear
    }
}

function triggerComboUI(lines, combo) {
    if (combo > 1 || lines > 1) {
        const text = document.createElement('div');
        text.className = 'combo-text';
        let msg = lines > 1 ? 'AWESOME!' : 'GREAT!';
        if (combo > 2) msg = 'UNBELIEVABLE!';
        if (combo > 4) msg = 'GODLIKE!';
        text.innerText = `${msg} ${lines}x COMBO`;
        
        comboContainer.appendChild(text);
        setTimeout(() => text.remove(), 1500);
    }
}

function spawnParticles(rect, color) {
    const amount = 5;
    for (let i = 0; i < amount; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        p.style.backgroundColor = color;
        p.style.color = color;
        p.style.left = `${rect.left + rect.width / 2}px`;
        p.style.top = `${rect.top + rect.height / 2}px`;
        document.body.appendChild(p);

        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 50 + 50;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;

        let start = null;
        function animateParticle(timestamp) {
            if (!start) start = timestamp;
            const progress = (timestamp - start) / 500; // 500ms duration
            
            if (progress < 1) {
                p.style.transform = `translate(${vx * progress}px, ${vy * progress}px) scale(${1 - progress})`;
                p.style.opacity = 1 - progress;
                requestAnimationFrame(animateParticle);
            } else {
                p.remove();
            }
        }
        requestAnimationFrame(animateParticle);
    }
}

// State Checks
function checkGameOver() {
    const availableShapes = Array.from(dockEl.children).map(slot => slot.children[0]).filter(Boolean);
    
    if (availableShapes.length === 0) return; // Dock empty, will respawn immediately
    
    let isGameOver = true;
    for (let shapeEl of availableShapes) {
        const shapeData = JSON.parse(shapeEl.dataset.shape);
        
        // try all positions
        for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
                if (canPlace(shapeData, r, c)) {
                    isGameOver = false; // At least one piece can be placed
                    break;
                }
            }
            if (!isGameOver) break;
        }
        if (!isGameOver) break;
    }

    if (isGameOver) {
        playSound('gameover');
        gameOverScreen.classList.remove('hidden');
        finalScoreEl.innerText = score;
    }
}

// Start game
document.addEventListener("DOMContentLoaded", init);
