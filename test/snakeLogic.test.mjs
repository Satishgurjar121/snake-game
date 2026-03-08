import test from "node:test";
import assert from "node:assert/strict";
import { createInitialState, setDirection, spawnFood, startGame, stepState } from "../src/gameLogic.js";

test("moves forward one cell when running", () => {
  let state = createInitialState({ width: 10, height: 10 }, () => 0);
  state = startGame(state);
  const next = stepState(state, () => 0);

  assert.deepEqual(next.snake[0], { x: state.snake[0].x + 1, y: state.snake[0].y });
  assert.equal(next.score, 0);
});

test("cannot reverse direction into itself", () => {
  const state = createInitialState({ width: 10, height: 10 }, () => 0);
  const next = setDirection(state, "left");

  assert.equal(next.nextDirection, "right");
});

test("grows and scores when eating food", () => {
  const state = {
    width: 8,
    height: 8,
    snake: [{ x: 3, y: 3 }, { x: 2, y: 3 }, { x: 1, y: 3 }],
    direction: "right",
    nextDirection: "right",
    food: { x: 4, y: 3 },
    score: 0,
    status: "running",
  };

  const next = stepState(state, () => 0);

  assert.equal(next.snake.length, 4);
  assert.equal(next.score, 1);
});

test("wall collision ends the game", () => {
  const state = {
    width: 5,
    height: 5,
    snake: [{ x: 4, y: 2 }, { x: 3, y: 2 }, { x: 2, y: 2 }],
    direction: "right",
    nextDirection: "right",
    food: { x: 0, y: 0 },
    score: 0,
    status: "running",
  };

  const next = stepState(state, () => 0);
  assert.equal(next.status, "over");
});

test("food placement avoids snake cells", () => {
  const snake = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }];
  const food = spawnFood(3, 3, snake, () => 0);

  assert.notDeepEqual(food, { x: 0, y: 0 });
  assert.notDeepEqual(food, { x: 1, y: 0 });
  assert.notDeepEqual(food, { x: 2, y: 0 });
});
