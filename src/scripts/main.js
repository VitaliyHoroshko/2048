"use strict";

import Game from "../modules/Game.class.js";

const game = new Game();

const scoreEl = document.querySelector(".game-score");
const buttonEl = document.querySelector(".button");
const tilesContainer = document.querySelector(".board__tiles");

const messageStart = document.querySelector(".message-start");
const messageWin = document.querySelector(".message-win");
const messageLose = document.querySelector(".message-lose");

const CELL_SIZE = 75;
const GAP = 10;
const STEP = CELL_SIZE + GAP;

function hideAllMessages() {
  messageStart.classList.add("hidden");
  messageWin.classList.add("hidden");
  messageLose.classList.add("hidden");
}

function showMessageByStatus() {
  hideAllMessages();

  switch (game.getStatus()) {
    case "idle":
      messageStart.classList.remove("hidden");
      break;

    case "win":
      messageWin.classList.remove("hidden");
      break;

    case "lose":
      messageLose.classList.remove("hidden");
      break;
  }
}

function render() {
  const state = game.getState();

  scoreEl.textContent = game.getScore();

  const currentTileElements = Array.from(tilesContainer.children);
  const activeIds = new Set();

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const tileData = state[row][col];

      if (tileData === 0) {
        continue;
      }

      const tileId = `tile-${tileData.id}`;

      activeIds.add(tileId);

      let tile = document.getElementById(tileId);

      if (!tile) {
        tile = document.createElement("div");
        tile.id = tileId;
        tile.className = `tile tile--${tileData.value} tile--spawn`;
        tile.textContent = tileData.value;
        tile.style.transform = `translate(${col * STEP}px, ${row * STEP}px)`;

        tilesContainer.append(tile);

        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            tile.classList.remove("tile--spawn");
          });
        });
      } else {
        tile.className = `tile tile--${tileData.value}`;
        tile.textContent = tileData.value;
        tile.style.transform = `translate(${col * STEP}px, ${row * STEP}px)`;

        if (tileData.merged) {
          tile.classList.add("tile--merged");

          setTimeout(() => {
            tile.classList.remove("tile--merged");
          }, 200);
        }
      }
    }
  }

  currentTileElements.forEach((element) => {
    if (!activeIds.has(element.id)) {
      element.remove();
    }
  });

  showMessageByStatus();

  if (game.getStatus() === "idle") {
    buttonEl.textContent = "Start";
    buttonEl.classList.add("start");
    buttonEl.classList.remove("restart");
  } else {
    buttonEl.textContent = "Restart";
    buttonEl.classList.add("restart");
    buttonEl.classList.remove("start");
  }
}

buttonEl.addEventListener("click", () => {
  if (game.getStatus() === "idle") {
    game.start();
  } else {
    game.restart();
  }

  render();
});

document.addEventListener("keydown", (e) => {
  if (game.getStatus() !== "playing") {
    return;
  }

  let moved = false;

  switch (e.key) {
    case "ArrowLeft":
      moved = game.moveLeft();
      break;

    case "ArrowRight":
      moved = game.moveRight();
      break;

    case "ArrowUp":
      moved = game.moveUp();
      break;

    case "ArrowDown":
      moved = game.moveDown();
      break;
  }

  if (moved) {
    render();
  }
});

render();
