/* eslint-disable indent */
/* eslint-disable function-paren-newline */
"use strict";

class Game {
  constructor(initialState) {
    this.tileCounter = 0;

    this.initialState = initialState
      ? initialState.map((row) =>
          row.map((v) =>
            v !== 0 ? { value: v, id: this.tileCounter++, merged: false } : 0,
          ),
        )
      : Game.createEmptyState();

    this.state = this.initialState.map((row) => row.slice());
    this.score = 0;
    this.status = "idle";
  }

  getState() {
    return this.state.map((row) => row.slice());
  }

  getScore() {
    return this.score;
  }

  getStatus() {
    return this.status;
  }

  start() {
    if (this.status !== "idle") {
      return;
    }

    this.status = "playing";

    if (this.isBoardEmpty()) {
      this.addRandomTile();
      this.addRandomTile();
    }
  }

  restart() {
    this.tileCounter = 0;
    this.state = Game.createEmptyState();
    this.score = 0;
    this.status = "idle";
  }

  moveLeft() {
    return this.makeMove("left");
  }

  moveRight() {
    return this.makeMove("right");
  }

  moveUp() {
    return this.makeMove("up");
  }

  moveDown() {
    return this.makeMove("down");
  }

  makeMove(direction) {
    if (this.status !== "playing") {
      return false;
    }

    this.clearMergeFlags();

    let result;

    if (direction === "left") {
      result = this.moveLeftOnState(this.state);
    } else if (direction === "right") {
      result = this.moveRightOnState(this.state);
    } else if (direction === "up") {
      const t = Game.transpose(this.state);
      const moved = this.moveLeftOnState(t);

      result = {
        state: Game.transpose(moved.state),
        scoreDelta: moved.scoreDelta,
        changed: moved.changed,
      };
    } else if (direction === "down") {
      const t = Game.transpose(this.state);
      const moved = this.moveRightOnState(t);

      result = {
        state: Game.transpose(moved.state),
        scoreDelta: moved.scoreDelta,
        changed: moved.changed,
      };
    } else {
      return false;
    }

    if (!result.changed) {
      return false;
    }

    this.state = result.state;
    this.score += result.scoreDelta;

    if (this.has2048()) {
      this.status = "win";

      return true;
    }

    this.addRandomTile();

    if (!this.hasAnyMoves()) {
      this.status = "lose";
    }

    return true;
  }

  clearMergeFlags() {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (this.state[r][c] !== 0) {
          this.state[r][c].merged = false;
        }
      }
    }
  }

  moveLeftOnState(state) {
    let scoreDelta = 0;
    let changed = false;

    const newState = state.map((row) => {
      const res = this.slideRowLeft(row);

      scoreDelta += res.score;

      if (res.changed) {
        changed = true;
      }

      return res.row;
    });

    return { state: newState, scoreDelta, changed };
  }

  moveRightOnState(state) {
    let scoreDelta = 0;
    let changed = false;

    const newState = state.map((row) => {
      const reversed = row.slice().reverse();
      const res = this.slideRowLeft(reversed);

      scoreDelta += res.score;

      const finalRow = res.row.slice().reverse();
      const rowChanged = !row.every((v, i) => {
        if (v === 0 && finalRow[i] === 0) {
          return true;
        }

        if (v === 0 || finalRow[i] === 0) {
          return false;
        }

        return v.id === finalRow[i].id && v.value === finalRow[i].value;
      });

      if (rowChanged) {
        changed = true;
      }

      return finalRow;
    });

    return { state: newState, scoreDelta, changed };
  }

  addRandomTile() {
    const emptyCells = this.getEmptyCells();

    if (emptyCells.length === 0) {
      return;
    }

    const randomIndex = Math.floor(Math.random() * emptyCells.length);
    const cell = emptyCells[randomIndex];

    const value = Math.random() < 0.9 ? 2 : 4;

    this.state[cell.row][cell.col] = {
      value,
      id: this.tileCounter++,
      merged: false,
    };
  }

  getEmptyCells() {
    const empty = [];

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (this.state[row][col] === 0) {
          empty.push({ row, col });
        }
      }
    }

    return empty;
  }

  has2048() {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (this.state[r][c] !== 0 && this.state[r][c].value === 2048) {
          return true;
        }
      }
    }

    return false;
  }

  isBoardEmpty() {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (this.state[r][c] !== 0) {
          return false;
        }
      }
    }

    return true;
  }

  hasAnyMoves() {
    if (this.getEmptyCells().length > 0) {
      return true;
    }

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const v = this.state[r][c].value;

        if (c + 1 < 4 && this.state[r][c + 1].value === v) {
          return true;
        }

        if (r + 1 < 4 && this.state[r + 1][c].value === v) {
          return true;
        }
      }
    }

    return false;
  }

  static createEmptyState() {
    return Array.from({ length: 4 }, () => Array(4).fill(0));
  }

  static transpose(matrix) {
    const res = Game.createEmptyState();

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        res[c][r] = matrix[r][c];
      }
    }

    return res;
  }

  slideRowLeft(row) {
    let score = 0;

    let nums = row.filter((v) => v !== 0);

    for (let i = 0; i < nums.length - 1; i++) {
      if (nums[i].value === nums[i + 1].value) {
        nums[i].value *= 2;
        nums[i].merged = true;
        score += nums[i].value;
        nums[i + 1] = 0;
        i++;
      }
    }

    nums = nums.filter((v) => v !== 0);

    while (nums.length < 4) {
      nums.push(0);
    }

    const changed = !row.every((v, idx) => {
      if (v === 0 && nums[idx] === 0) {
        return true;
      }

      if (v === 0 || nums[idx] === 0) {
        return false;
      }

      return v.id === nums[idx].id && v.value === nums[idx].value;
    });

    return { row: nums, score, changed };
  }
}

export default Game;
