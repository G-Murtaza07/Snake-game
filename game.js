const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const finalScoreEl = document.getElementById('finalScore');
const finalBestEl = document.getElementById('finalBest');

const overlay = document.getElementById('overlay');
const gameOver = document.getElementById('gameOver');
const startBtn = document.getElementById('startBtn');
const playAgainBtn = document.getElementById('playAgainBtn');
const reviveBtn = document.getElementById('reviveBtn');

// Grid settings
const GRID_SIZE = 20; // 20x20 grid
let cellSize = 20;    // dynamically set

// Game state
let snake = [];
let food = {};
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let score = 0;
let best = parseInt(localStorage.getItem('snakeBest') || '0');
let gameLoop = null;
let gameActive = false;
let speed = 150; // ms per frame

bestEl.textContent = best;

// Canvas resize
function resizeCanvas() {
  const maxWidth = Math.min(window.innerWidth * 0.9, 400);
  canvas.width = maxWidth;
  canvas.height = maxWidth;
  cellSize = canvas.width / GRID_SIZE;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Start Game
function startGame() {
  snake = [{x: 10, y: 10}, {x: 9, y: 10}, {x: 8, y: 10}];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  speed = 150;
  gameActive = true;
  scoreEl.textContent = 0;
  overlay.classList.add('hidden');
  gameOver.classList.add('hidden');
  spawnFood();
  clearInterval(gameLoop);
  gameLoop = setInterval(gameTick, speed);
}

// Spawn Food
function spawnFood() {
  let newFood;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    };
    if (!snake.some(s => s.x === newFood.x && s.y === newFood.y)) break;
  }
  food = newFood;
}

// Game Tick
function gameTick() {
  if (!gameActive) return;

  direction = nextDirection;

  const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

  // Wall collision
  if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
    return endGame();
  }
  // Self collision
  if (snake.some(s => s.x === head.x && s.y === head.y)) {
    return endGame();
  }

  snake.unshift(head);

  // Eat food
  if (head.x === food.x && head.y === food.y) {
    score++;
    scoreEl.textContent = score;
    spawnFood();
    // Speed up
    if (speed > 60) {
      speed -= 5;
      clearInterval(gameLoop);
      gameLoop = setInterval(gameTick, speed);
    }
  } else {
    snake.pop();
  }

  draw();
}

// Draw
function draw() {
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw food
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(
    food.x * cellSize + cellSize / 2,
    food.y * cellSize + cellSize / 2,
    cellSize / 2 - 2,
    0, Math.PI * 2
  );
  ctx.fill();

  // Draw snake
  snake.forEach((seg, i) => {
    ctx.fillStyle = i === 0 ? '#22c55e' : '#16a34a';
    ctx.fillRect(seg.x * cellSize + 1, seg.y * cellSize + 1, cellSize - 2, cellSize - 2);
  });
}

// End Game
function endGame() {
  gameActive = false;
  clearInterval(gameLoop);
  if (score > best) {
    best = score;
    localStorage.setItem('snakeBest', best);
    bestEl.textContent = best;
  }
  finalScoreEl.textContent = score;
  finalBestEl.textContent = best;
  gameOver.classList.remove('hidden');
}

// Controls (Keyboard)
window.addEventListener('keydown', (e) => {
  if (!gameActive) return;
  if (e.key === 'ArrowUp' && direction.y === 0) nextDirection = {x:0, y:-1};
  if (e.key === 'ArrowDown' && direction.y === 0) nextDirection = {x:0, y:1};
  if (e.key === 'ArrowLeft' && direction.x === 0) nextDirection = {x:-1, y:0};
  if (e.key === 'ArrowRight' && direction.x === 0) nextDirection = {x:1, y:0};
});

// Controls (Swipe)
let touchStartX = 0, touchStartY = 0;
canvas.addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
}, {passive: true});

canvas.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
  if (Math.abs(dx) > Math.abs(dy)) {
    if (dx > 0 && direction.x === 0) nextDirection = {x:1, y:0};
    if (dx < 0 && direction.x === 0) nextDirection = {x:-1, y:0};
  } else {
    if (dy > 0 && direction.y === 0) nextDirection = {x:0, y:1};
    if (dy < 0 && direction.y === 0) nextDirection = {x:0, y:-1};
  }
}, {passive: true});

// Mock Ad / Revive
function watchAdForRevive() {
  reviveBtn.disabled = true;
  reviveBtn.textContent = 'Loading Ad...';
  setTimeout(() => {
    reviveBtn.disabled = false;
    reviveBtn.textContent = '📺 Watch Ad → Revive';

    // Revive logic: keep snake, hide overlay, continue
    gameActive = true;
    gameOver.classList.add('hidden');
    // Reverse direction if needed (simple revive: set safe direction)
    nextDirection = direction;
    gameLoop = setInterval(gameTick, speed);
  }, 2500);
}

startBtn.addEventListener('click', startGame);
playAgainBtn.addEventListener('click', startGame);
reviveBtn.addEventListener('click', watchAdForRevive);