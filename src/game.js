import {
  DEFAULTS,
  createInitialState,
  setDirection,
  startGame,
  stepState,
  togglePause,
} from "./gameLogic.js";

const gridEl = document.getElementById("grid");
const scoreEl = document.getElementById("score");
const statusEl = document.getElementById("status");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");

const cells = [];
for (let i = 0; i < DEFAULTS.width * DEFAULTS.height; i += 1) {
  const cell = document.createElement("div");
  cell.className = "cell";
  cell.setAttribute("role", "gridcell");
  cells.push(cell);
  gridEl.appendChild(cell);
}

let state = createInitialState(DEFAULTS);
let timer = null;

function cellIndex(x, y) {
  return y * state.width + x;
}

function render() {
  for (const cell of cells) {
    cell.className = "cell";
  }

  if (state.food) {
    cells[cellIndex(state.food.x, state.food.y)].classList.add("food");
  }

  for (const part of state.snake) {
    cells[cellIndex(part.x, part.y)].classList.add("snake");
  }

  scoreEl.textContent = String(state.score);
  statusEl.textContent = statusText(state.status);
  pauseBtn.textContent = state.status === "paused" ? "Resume" : "Pause";
}

function statusText(status) {
  if (status === "idle") return "Press Start";
  if (status === "running") return "Running";
  if (status === "paused") return "Paused";
  if (status === "won") return "You won";
  return "Game Over";
}

function tick() {
  state = stepState(state);
  render();
  if (state.status === "over" || state.status === "won") {
    stopLoop();
  }
}

function startLoop() {
  stopLoop();
  timer = setInterval(tick, DEFAULTS.tickMs);
}

function stopLoop() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

function beginGame() {
  state = startGame(state);
  if (state.status === "running") startLoop();
  render();
}

function restartGame() {
  state = createInitialState(DEFAULTS);
  stopLoop();
  render();
}

function setDir(direction) {
  state = setDirection(state, direction);
}

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "w", "a", "s", "d", "p"].includes(key)) {
    event.preventDefault();
  }

  if (key === "arrowup" || key === "w") setDir("up");
  if (key === "arrowdown" || key === "s") setDir("down");
  if (key === "arrowleft" || key === "a") setDir("left");
  if (key === "arrowright" || key === "d") setDir("right");

  if (key === " ") {
    state = togglePause(state);
    if (state.status === "running") startLoop();
    else stopLoop();
    render();
  }

  if (key === "p") {
    state = togglePause(state);
    if (state.status === "running") startLoop();
    else stopLoop();
    render();
  }
});

for (const btn of document.querySelectorAll("[data-dir]")) {
  btn.addEventListener("click", () => setDir(btn.dataset.dir));
}

startBtn.addEventListener("click", beginGame);
pauseBtn.addEventListener("click", () => {
  state = togglePause(state);
  if (state.status === "running") startLoop();
  else stopLoop();
  render();
});
restartBtn.addEventListener("click", restartGame);

render();
