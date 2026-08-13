const game = document.getElementById("game");

const rocket = document.getElementById("rocket");
const rocketEmoji = document.getElementById("rocketEmoji");

const scoreText = document.getElementById("score");
const highScoreText = document.getElementById("highScore");
const livesText = document.getElementById("lives");
const levelText = document.getElementById("level");

const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const pauseScreen = document.getElementById("pauseScreen");

const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const menuButton = document.getElementById("menuButton");

const pauseButton = document.getElementById("pauseButton");
const resumeButton = document.getElementById("resumeButton");

const finalScore = document.getElementById("finalScore");
const finalHighScore = document.getElementById("finalHighScore");

const levelMessage = document.getElementById("levelMessage");

const rocketChoices =
  document.querySelectorAll(".rocket-choice");


/* ==========================================
   EXTRA HUD
========================================== */

const comboBox = document.createElement("div");

comboBox.className = "hud-box";

comboBox.innerHTML =
  "🔥 Combo: <span id='combo'>0</span>";

document.getElementById("hud").appendChild(comboBox);

const comboText =
  document.getElementById("combo");

let bestCombo =
  Number(
    localStorage.getItem("meteorEscapeBestCombo")
  ) || 0;


/* ==========================================
   WARNING SYSTEM
========================================== */

const warning = document.createElement("div");

warning.id = "meteorWarning";

warning.textContent =
  "⚠️ METEOR INCOMING!";

warning.style.position = "absolute";
warning.style.left = "50%";
warning.style.top = "18%";
warning.style.transform = "translateX(-50%)";
warning.style.zIndex = "60";
warning.style.padding = "12px 22px";
warning.style.borderRadius = "15px";
warning.style.background = "rgba(127, 29, 29, 0.85)";
warning.style.border = "2px solid #ef4444";
warning.style.color = "white";
warning.style.fontSize = "22px";
warning.style.fontWeight = "bold";
warning.style.textShadow = "0 0 12px red";
warning.style.boxShadow = "0 0 25px rgba(239,68,68,0.8)";
warning.style.opacity = "0";
warning.style.pointerEvents = "none";
warning.style.transition = "opacity 0.15s";

game.appendChild(warning);


/* ==========================================
   GAME VARIABLES
========================================== */

let rocketY =
  window.innerHeight / 2;

let movingUp = false;
let movingDown = false;

let score = 0;
let lives = 3;
let level = 1;

let combo = 0;

let highScore =
  Number(
    localStorage.getItem(
      "meteorEscapeHighScore"
    )
  ) || 0;

let gameRunning = false;
let gamePaused = false;

let selectedRocket = "🚀";

let meteorites = [];
let powerups = [];

let lastTime = 0;

let meteorTimer = 0;
let powerupTimer = 0;
let scoreTimer = 0;

let meteorInterval = 1200;

let meteorSpeed = 5;

let shieldActive = false;

let nextSpeedScore = 200;

let animationId;


/* ==========================================
   HUD
========================================== */

highScoreText.textContent =
  highScore;

function updateCombo() {

  comboText.textContent =
    combo;

  if (combo > bestCombo) {

    bestCombo =
      combo;

    localStorage.setItem(
      "meteorEscapeBestCombo",
      bestCombo
    );
  }
}


/* ==========================================
   ROCKET SELECTION
========================================== */

rocketChoices.forEach(
  function(button) {

    button.addEventListener(
      "click",
      function() {

        rocketChoices.forEach(
          function(item) {

            item.classList.remove(
              "selected"
            );

          }
        );

        button.classList.add(
          "selected"
        );

        selectedRocket =
          button.dataset.rocket;

        rocketEmoji.textContent =
          selectedRocket;
      }
    );

  }
);


/* ==========================================
   START
========================================== */

startButton.addEventListener(
  "click",
  startGame
);


function startGame() {

  startScreen.classList.add(
    "hidden"
  );

  gameOverScreen.classList.add(
    "hidden"
  );

  pauseScreen.classList.add(
    "hidden"
  );

  gameRunning = true;

  gamePaused = false;

  score = 0;

  lives = 3;

  level = 1;

  combo = 0;

  meteorSpeed = 5;

  meteorInterval = 1200;

  nextSpeedScore = 200;

  meteorTimer = 0;

  powerupTimer = 0;

  scoreTimer = 0;

  shieldActive = false;

  rocketY =
    window.innerHeight / 2;

  rocket.style.top =
    rocketY + "px";

  rocketEmoji.textContent =
    selectedRocket;

  scoreText.textContent =
    "0";

  levelText.textContent =
    "1";

  updateLives();

  updateCombo();

  removeAllObjects();

  showLevelMessage();

  lastTime =
    performance.now();

  cancelAnimationFrame(
    animationId
  );

  animationId =
    requestAnimationFrame(
      gameLoop
    );
}


/* ==========================================
   ROCKET MOVEMENT
========================================== */

function moveRocket(deltaTime) {

  const movementSpeed =
    420 * deltaTime;

  if (movingUp) {

    rocketY -=
      movementSpeed;

  }

  if (movingDown) {

    rocketY +=
      movementSpeed;

  }

  const topLimit = 95;

  const bottomLimit =
    window.innerHeight - 95;

  if (rocketY < topLimit) {

    rocketY =
      topLimit;

  }

  if (rocketY > bottomLimit) {

    rocketY =
      bottomLimit;

  }

  rocket.style.top =
    rocketY + "px";
}


/* ==========================================
   KEYBOARD
========================================== */

document.addEventListener(
  "keydown",
  function(event) {

    if (
      event.key === "ArrowUp" ||
      event.key === "w" ||
      event.key === "W"
    ) {

      movingUp = true;

      event.preventDefault();
    }

    if (
      event.key === "ArrowDown" ||
      event.key === "s" ||
      event.key === "S"
    ) {

      movingDown = true;

      event.preventDefault();
    }

    if (
      event.key === " " ||
      event.key === "p" ||
      event.key === "P"
    ) {

      if (gameRunning) {

        togglePause();

      }

    }

  }
);


document.addEventListener(
  "keyup",
  function(event) {

    if (
      event.key === "ArrowUp" ||
      event.key === "w" ||
      event.key === "W"
    ) {

      movingUp = false;

    }

    if (
      event.key === "ArrowDown" ||
      event.key === "s" ||
      event.key === "S"
    ) {

      movingDown = false;

    }

  }
);


/* ==========================================
   TOUCH CONTROLS
========================================== */

game.addEventListener(
  "touchstart",
  function(event) {

    if (
      !gameRunning ||
      gamePaused
    ) {

      return;

    }

    const touch =
      event.touches[0];

    handleTouch(
      touch.clientY
    );

    event.preventDefault();

  },
  { passive: false }
);


game.addEventListener(
  "touchmove",
  function(event) {

    if (
      !gameRunning ||
      gamePaused
    ) {

      return;

    }

    const touch =
      event.touches[0];

    handleTouch(
      touch.clientY
    );

    event.preventDefault();

  },
  { passive: false }
);


game.addEventListener(
  "touchend",
  function(event) {

    movingUp = false;

    movingDown = false;

    event.preventDefault();

  },
  { passive: false }
);


function handleTouch(y) {

  const middle =
    window.innerHeight / 2;

  if (y < middle) {

    movingUp = true;

    movingDown = false;

  } else {

    movingDown = true;

    movingUp = false;

  }
}


/* ==========================================
   METEOR WARNING
========================================== */

function showMeteorWarning() {

  warning.style.opacity = "1";

  setTimeout(
    function() {

      warning.style.opacity = "0";

    },
    550
  );
}


/* ==========================================
   CREATE METEOR
========================================== */

function createMeteor() {

  showMeteorWarning();

  const meteor =
    document.createElement("div");

  meteor.className =
    "meteor";

  const meteorTypes = [
    "☄️",
    "🌑",
    "🪨",
    "🔥"
  ];

  meteor.textContent =
    meteorTypes[
      Math.floor(
        Math.random() *
        meteorTypes.length
      )
    ];

  const randomSize =
    Math.random();

  let meteorSize =
    "normal";

  if (randomSize < 0.25) {

    meteor.classList.add(
      "small"
    );

    meteorSize =
      "small";

  }

  if (randomSize > 0.8) {

    meteor.classList.add(
      "large"
    );

    meteorSize =
      "large";

  }

  const minY = 100;

  const maxY =
    window.innerHeight - 100;

  const randomY =
    Math.random() *
      (maxY - minY) +
    minY;

  const object = {

    element: meteor,

    x:
      window.innerWidth + 90,

    y:
      randomY,

    speed:
      meteorSpeed *
      (
        0.8 +
        Math.random() *
        0.5
      ),

    size:
      meteorSize

  };

  meteor.style.left =
    object.x + "px";

  meteor.style.top =
    object.y + "px";

  game.appendChild(
    meteor
  );

  meteorites.push(
    object
  );

  createMeteorTrail(
    object
  );
}


/* ==========================================
   METEOR TRAIL
========================================== */

function createMeteorTrail(
  meteor
) {

  const trail =
    document.createElement(
      "div"
    );

  trail.textContent =
    "🔥";

  trail.style.position =
    "absolute";

  trail.style.fontSize =
    meteor.size === "large"
      ? "25px"
      : "18px";

  trail.style.pointerEvents =
    "none";

  trail.style.zIndex =
    "11";

  trail.style.opacity =
    "0.7";

  game.appendChild(
    trail
  );

  meteor.trail =
    trail;
}


/* ==========================================
   POWERUPS
========================================== */

function createPowerup() {

  const powerup =
    document.createElement(
      "div"
    );

  powerup.className =
    "powerup";

  const types = [
    "❤️",
    "🛡️",
    "⭐"
  ];

  const type =
    types[
      Math.floor(
        Math.random() *
        types.length
      )
    ];

  powerup.textContent =
    type;

  const minY = 120;

  const maxY =
    window.innerHeight - 120;

  const randomY =
    Math.random() *
      (maxY - minY) +
    minY;

  const object = {

    element:
      powerup,

    x:
      window.innerWidth + 80,

    y:
      randomY,

    type:
      type,

    speed:
      meteorSpeed * 0.8

  };

  powerup.style.left =
    object.x + "px";

  powerup.style.top =
    object.y + "px";

  game.appendChild(
    powerup
  );

  powerups.push(
    object
  );
}


/* ==========================================
   COLLISION
========================================== */

function isColliding(
  element1,
  element2
) {

  const rect1 =
    element1.getBoundingClientRect();

  const rect2 =
    element2.getBoundingClientRect();

  const padding =
    12;

  return !(
    rect1.right - padding <
      rect2.left ||

    rect1.left + padding >
      rect2.right ||

    rect1.bottom - padding <
      rect2.top ||

    rect1.top + padding >
      rect2.bottom
  );
}


/* ==========================================
   METEOR HIT
========================================== */

function hitMeteor(
  meteor
) {

  if (shieldActive) {

    createExplosion(
      meteor.x,
      meteor.y
    );

    removeMeteor(
      meteor
    );

    combo++;

    updateCombo();

    return;
  }

  lives--;

  combo = 0;

  updateCombo();

  updateLives();

  createExplosion(
    rocket.offsetLeft,
    rocketY
  );

  removeMeteor(
    meteor
  );

  if (lives <= 0) {

    endGame();

  }
}


/* ==========================================
   REMOVE METEOR
========================================== */

function removeMeteor(
  meteor
) {

  if (meteor.trail) {

    meteor.trail.remove();

  }

  meteor.element.remove();

}


/* ==========================================
   POWERUP COLLECTION
========================================== */

function collectPowerup(
  powerup
) {

  if (
    powerup.type === "❤️"
  ) {

    if (lives < 3) {

      lives++;

    }

    updateLives();
  }


  if (
    powerup.type === "🛡️"
  ) {

    activateShield();

  }


  if (
    powerup.type === "⭐"
  ) {

    score += 100;

    scoreText.textContent =
      score;

  }

  powerup.element.remove();
}


/* ==========================================
   SHIELD
========================================== */

function activateShield() {

  if (shieldActive) {

    return;

  }

  shieldActive = true;

  const shield =
    document.createElement(
      "div"
    );

  shield.className =
    "shield";

  game.appendChild(
    shield
  );

  const shieldTimer =
    setInterval(
      function() {

        if (!gameRunning) {

          clearInterval(
            shieldTimer
          );

          shield.remove();

          return;
        }

        const rocketRect =
          rocket.getBoundingClientRect();

        shield.style.left =
          rocketRect.left - 13 + "px";

        shield.style.top =
          rocketRect.top - 13 + "px";

      },
      16
    );

  setTimeout(
    function() {

      shieldActive =
        false;

      clearInterval(
        shieldTimer
      );

      shield.remove();

    },
    6000
  );
}


/* ==========================================
   EXPLOSION
========================================== */

function createExplosion(
  x,
  y
) {

  const explosion =
    document.createElement(
      "div"
    );

  explosion.className =
    "explosion";

  explosion.textContent =
    "💥";

  explosion.style.left =
    x + "px";

  explosion.style.top =
    y + "px";

  game.appendChild(
    explosion
  );

  setTimeout(
    function() {

      explosion.remove();

    },
    600
  );
}


/* ==========================================
   LIVES
========================================== */

function updateLives() {

  let hearts = "";

  for (
    let i = 0;
    i < lives;
    i++
  ) {

    hearts += "❤️";

  }

  livesText.textContent =
    hearts || "💀";
}


/* ==========================================
   LEVEL
========================================== */

function updateLevel() {

  const newLevel =
    Math.floor(
      score / 500
    ) + 1;

  if (
    newLevel !== level
  ) {

    level =
      newLevel;

    levelText.textContent =
      level;

    meteorSpeed =
      5 +
      (level - 1) *
      0.8;

    meteorInterval =
      Math.max(
        450,
        1200 -
        (level - 1) *
        100
      );

    showLevelMessage();
  }
}


/* ==========================================
   EVERY 200 POINTS = FASTER
========================================== */

function checkSpeedIncrease() {

  if (
    score >=
    nextSpeedScore
  ) {

    meteorSpeed +=
      1.2;

    meteorInterval =
      Math.max(
        350,
        meteorInterval - 80
      );

    nextSpeedScore +=
      200;

    showSpeedMessage();
  }
}


/* ==========================================
   SPEED MESSAGE
========================================== */

function showSpeedMessage() {

  levelMessage.textContent =
    "⚡ SPEED UP!";

  levelMessage.classList.remove(
    "level-show"
  );

  void levelMessage.offsetWidth;

  levelMessage.classList.add(
    "level-show"
  );
}


/* ==========================================
   LEVEL MESSAGE
========================================== */

function showLevelMessage() {

  levelMessage.textContent =
    "LEVEL " + level;

  levelMessage.classList.remove(
    "level-show"
  );

  void levelMessage.offsetWidth;

  levelMessage.classList.add(
    "level-show"
  );
}


/* ==========================================
   GAME LOOP
========================================== */

function gameLoop(
  timestamp
) {

  if (!gameRunning) {

    return;

  }

  if (gamePaused) {

    lastTime =
      timestamp;

    animationId =
      requestAnimationFrame(
        gameLoop
      );

    return;
  }

  const deltaTime =
    Math.min(
      (
        timestamp -
        lastTime
      ) / 1000,
      0.05
    );

  lastTime =
    timestamp;

  moveRocket(
    deltaTime
  );


  /* METEOR TIMER */

  meteorTimer +=
    deltaTime * 1000;

  if (
    meteorTimer >=
    meteorInterval
  ) {

    createMeteor();

    meteorTimer = 0;

  }


  /* POWERUP TIMER */

  powerupTimer +=
    deltaTime * 1000;

  if (
    powerupTimer >=
    7000
  ) {

    createPowerup();

    powerupTimer = 0;

  }


  /* SCORE TIMER */

  scoreTimer +=
    deltaTime * 1000;

  if (
    scoreTimer >=
    100
  ) {

    score++;

    scoreText.textContent =
      score;

    scoreTimer = 0;

    updateLevel();

    checkSpeedIncrease();

  }


  /* ==================================
     MOVE METEORS
  ================================== */

  for (
    let i =
      meteorites.length - 1;
    i >= 0;
    i--
  ) {

    const meteor =
      meteorites[i];

    meteor.x -=
      meteor.speed *
      deltaTime *
      60;

    meteor.element.style.left =
      meteor.x + "px";


    /* TRAIL */

    if (meteor.trail) {

      meteor.trail.style.left =
        meteor.x - 35 + "px";

      meteor.trail.style.top =
        meteor.y + 17 + "px";

    }


    /* COLLISION */

    if (
      isColliding(
        rocket,
        meteor.element
      )
    ) {

      hitMeteor(
        meteor
      );

      meteorites.splice(
        i,
        1
      );

      continue;

    }


    /* METEOR LEFT SCREEN */

    if (
      meteor.x < -120
    ) {

      removeMeteor(
        meteor
      );

      meteorites.splice(
        i,
        1
      );

      /* SUCCESSFUL DODGE */

      combo++;

      updateCombo();

    }

  }


  /* ==================================
     MOVE POWERUPS
  ================================== */

  for (
    let i =
      powerups.length - 1;
    i >= 0;
    i--
  ) {

    const powerup =
      powerups[i];

    powerup.x -=
      powerup.speed *
      deltaTime *
      60;

    powerup.element.style.left =
      powerup.x + "px";


    if (
      isColliding(
        rocket,
        powerup.element
      )
    ) {

      collectPowerup(
        powerup
      );

      powerups.splice(
        i,
        1
      );

      continue;

    }


    if (
      powerup.x < -100
    ) {

      powerup.element.remove();

      powerups.splice(
        i,
        1
      );

    }

  }


  animationId =
    requestAnimationFrame(
      gameLoop
    );
}


/* ==========================================
   PAUSE
========================================== */

pauseButton.addEventListener(
  "click",
  function() {

    if (!gameRunning) {

      return;

    }

    togglePause();

  }
);


resumeButton.addEventListener(
  "click",
  function() {

    togglePause();

  }
);


function togglePause() {

  gamePaused =
    !gamePaused;

  if (gamePaused) {

    pauseScreen.classList.remove(
      "hidden"
    );

    pauseButton.textContent =
      "▶️";

    movingUp = false;

    movingDown = false;

  } else {

    pauseScreen.classList.add(
      "hidden"
    );

    pauseButton.textContent =
      "⏸️";

    lastTime =
      performance.now();

  }
}


/* ==========================================
   GAME OVER
========================================== */

function endGame() {

  gameRunning =
    false;

  gamePaused =
    false;

  movingUp = false;

  movingDown = false;

  createExplosion(
    rocket.offsetLeft,
    rocketY
  );

  finalScore.textContent =
    score;

  if (
    score >
    highScore
  ) {

    highScore =
      score;

    localStorage.setItem(
      "meteorEscapeHighScore",
      highScore
    );

  }

  highScoreText.textContent =
    highScore;

  finalHighScore.textContent =
    highScore;

  gameOverScreen.classList.remove(
    "hidden"
  );

  pauseScreen.classList.add(
    "hidden"
  );
}


/* ==========================================
   RESTART
========================================== */

restartButton.addEventListener(
  "click",
  function() {

    startGame();

  }
);


/* ==========================================
   MAIN MENU
========================================== */

menuButton.addEventListener(
  "click",
  function() {

    gameRunning =
      false;

    gamePaused =
      false;

    movingUp = false;

    movingDown = false;

    removeAllObjects();

    gameOverScreen.classList.add(
      "hidden"
    );

    pauseScreen.classList.add(
      "hidden"
    );

    startScreen.classList.remove(
      "hidden"
    );

  }
);


/* ==========================================
   REMOVE EVERYTHING
========================================== */

function removeAllObjects() {

  meteorites.forEach(
    function(meteor) {

      removeMeteor(
        meteor
      );

    }
  );

  powerups.forEach(
    function(powerup) {

      powerup.element.remove();

    }
  );

  meteorites = [];

  powerups = [];


  document
    .querySelectorAll(
      ".explosion"
    )
    .forEach(
      function(item) {

        item.remove();

      }
    );


  document
    .querySelectorAll(
      ".shield"
    )
    .forEach(
      function(item) {

        item.remove();

      }
    );
}


/* ==========================================
   WINDOW RESIZE
========================================== */

window.addEventListener(
  "resize",
  function() {

    const topLimit =
      95;

    const bottomLimit =
      window.innerHeight -
      95;

    if (
      rocketY <
      topLimit
    ) {

      rocketY =
        topLimit;

    }

    if (
      rocketY >
      bottomLimit
    ) {

      rocketY =
        bottomLimit;

    }

    rocket.style.top =
      rocketY + "px";

  }
);
