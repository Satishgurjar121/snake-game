export const DEFAULTS = {
  width: 20,
  height: 20,
  tickMs: 140,
};

const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

export function createInitialState(config = {}, rng = Math.random) {
  const width = config.width ?? DEFAULTS.width;
  const height = config.height ?? DEFAULTS.height;
  const startX = Math.floor(width / 2);
  const startY = Math.floor(height / 2);

  const snake = [
    { x: startX, y: startY },
    { x: startX - 1, y: startY },
    { x: startX - 2, y: startY },
  ];

  const food = spawnFood(width, height, snake, rng);

  return {
    width,
    height,
    snake,
    direction: "right",
    nextDirection: "right",
    food,
    score: 0,
    status: "idle", // idle | running | paused | over | won
  };
}

export function setDirection(state, direction) {
  if (!(direction in DIRECTIONS)) return state;
  if (OPPOSITE[state.direction] === direction) return state;
  return { ...state, nextDirection: direction };
}

export function startGame(state) {
  if (state.status === "idle" || state.status === "paused") {
    return { ...state, status: "running" };
  }
  return state;
}

export function togglePause(state) {
  if (state.status === "running") return { ...state, status: "paused" };
  if (state.status === "paused") return { ...state, status: "running" };
  return state;
}

export function stepState(state, rng = Math.random) {
  if (state.status !== "running") return state;

  const direction = state.nextDirection;
  const move = DIRECTIONS[direction];
  const head = state.snake[0];
  const nextHead = { x: head.x + move.x, y: head.y + move.y };

  if (
    nextHead.x < 0 ||
    nextHead.x >= state.width ||
    nextHead.y < 0 ||
    nextHead.y >= state.height
  ) {
    return { ...state, direction, status: "over" };
  }

  const willGrow = pointEqual(nextHead, state.food);
  const bodyToCheck = willGrow ? state.snake : state.snake.slice(0, -1);

  if (bodyToCheck.some((part) => pointEqual(part, nextHead))) {
    return { ...state, direction, status: "over" };
  }

  const snake = [nextHead, ...state.snake];
  if (!willGrow) {
    snake.pop();
  }

  let score = state.score;
  let food = state.food;
  let status = "running";

  if (willGrow) {
    score += 1;
    food = spawnFood(state.width, state.height, snake, rng);
    if (!food) {
      status = "won";
    }
  }

  return {
    ...state,
    snake,
    direction,
    nextDirection: direction,
    food,
    score,
    status,
  };
}

export function spawnFood(width, height, snake, rng = Math.random) {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  const available = [];

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        available.push({ x, y });
      }
    }
  }

  if (available.length === 0) return null;

  const idx = Math.floor(rng() * available.length);
  return available[idx];
}

function pointEqual(a, b) {
  return !!a && !!b && a.x === b.x && a.y === b.y;
}
