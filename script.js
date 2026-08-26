// ---------------------------------------------
// Signal Match — Memory Matching Game
// ---------------------------------------------

const ICONS = ['🛰️', '🪐', '🔭', '👾', '💾', '📡', '🌌', '⚡'];

// ---- Game state ----
let deck = [];              // array of { id, icon, isFlipped, isMatched }
let flippedCards = [];      // the currently flipped (unresolved) card ids — max 2
let isBoardLocked = false;  // disables clicks while a mismatch/match is being resolved
let moveCount = 0;
let matchedPairs = 0;
let totalPairs = ICONS.length;
let timerInterval = null;
let secondsElapsed = 0;
let hasStartedTimer = false;

// ---- DOM references ----
const boardEl = document.getElementById('board');
const movesEl = document.getElementById('moves');
const timerEl = document.getElementById('timer');
const pairsFoundEl = document.getElementById('pairs-found');
const pairsTotalEl = document.getElementById('pairs-total');
const resetBtn = document.getElementById('reset-btn');
const winOverlay = document.getElementById('win-overlay');
const finalMovesEl = document.getElementById('final-moves');
const finalTimeEl = document.getElementById('final-time');
const playAgainBtn = document.getElementById('play-again-btn');

pairsTotalEl.textContent = totalPairs;

// ---- Fisher-Yates shuffle ----
// Standard in-place shuffle: walk the array backwards, and for each
// position pick a random earlier (or equal) index to swap with.
// This guarantees a uniformly random permutation of the deck.
function fisherYatesShuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// ---- Build a fresh, shuffled deck of paired cards ----
function createDeck() {
  const pairedIcons = [...ICONS, ...ICONS]; // two of every icon
  const shuffled = fisherYatesShuffle(pairedIcons);
  return shuffled.map((icon, index) => ({
    id: index,
    icon,
    isFlipped: false,
    isMatched: false,
  }));
}

// ---- Render the board from current state ----
function renderBoard() {
  boardEl.innerHTML = '';
  deck.forEach((card) => {
    const cardEl = document.createElement('button');
    cardEl.className = 'card';
    cardEl.dataset.id = card.id;
    cardEl.setAttribute('aria-label', card.isMatched ? `Matched card, ${card.icon}` : 'Hidden card');

    if (card.isFlipped) cardEl.classList.add('is-flipped');
    if (card.isMatched) cardEl.classList.add('is-matched');

    cardEl.innerHTML = `
      <div class="card-inner">
        <div class="card-face card-face--back"></div>
        <div class="card-face card-face--front">${card.icon}</div>
      </div>
    `;

    cardEl.addEventListener('click', () => handleCardClick(card.id));
    boardEl.appendChild(cardEl);
  });
}

// ---- Handle a card being clicked ----
function handleCardClick(id) {
  const card = deck.find((c) => c.id === id);

  // Guard clauses: ignore clicks that shouldn't do anything.
  // This is what prevents a third card from being flipped mid-check,
  // and stops already-flipped/matched cards from being clicked again.
  if (isBoardLocked) return;
  if (!card || card.isFlipped || card.isMatched) return;
  if (flippedCards.length >= 2) return;

  if (!hasStartedTimer) startTimer();

  card.isFlipped = true;
  flippedCards.push(card.id);
  renderBoard();

  if (flippedCards.length === 2) {
    moveCount++;
    updateMoveCounter();
    isBoardLocked = true; // lock the board while we check the pair
    checkForMatch();
  }
}

// ---- Compare the two currently flipped cards ----
function checkForMatch() {
  const [firstId, secondId] = flippedCards;
  const first = deck.find((c) => c.id === firstId);
  const second = deck.find((c) => c.id === secondId);

  const isMatch = first.icon === second.icon;

  if (isMatch) {
    setTimeout(() => {
      first.isMatched = true;
      second.isMatched = true;
      matchedPairs++;
      pairsFoundEl.textContent = matchedPairs;
      resetFlippedState();
      renderBoard();
      if (matchedPairs === totalPairs) {
        handleWin();
      }
    }, 450); // let the flip animation land before locking in the match glow
  } else {
    // Briefly show the mismatch, then flip both back down.
    setTimeout(() => {
      flashMismatch(firstId, secondId);
    }, 550);
  }
}

function flashMismatch(firstId, secondId) {
  const firstEl = boardEl.querySelector(`[data-id="${firstId}"]`);
  const secondEl = boardEl.querySelector(`[data-id="${secondId}"]`);
  if (firstEl) firstEl.classList.add('is-mismatch');
  if (secondEl) secondEl.classList.add('is-mismatch');

  setTimeout(() => {
    const first = deck.find((c) => c.id === firstId);
    const second = deck.find((c) => c.id === secondId);
    first.isFlipped = false;
    second.isFlipped = false;
    resetFlippedState();
    renderBoard();
  }, 400);
}

function resetFlippedState() {
  flippedCards = [];
  isBoardLocked = false;
}

// ---- Move counter ----
function updateMoveCounter() {
  movesEl.textContent = String(moveCount).padStart(3, '0');
}

// ---- Timer ----
function startTimer() {
  hasStartedTimer = true;
  secondsElapsed = 0;
  updateTimerDisplay();
  timerInterval = setInterval(() => {
    secondsElapsed++;
    updateTimerDisplay();
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function updateTimerDisplay() {
  const mins = String(Math.floor(secondsElapsed / 60)).padStart(2, '0');
  const secs = String(secondsElapsed % 60).padStart(2, '0');
  timerEl.textContent = `${mins}:${secs}`;
}

// ---- Win detection ----
function handleWin() {
  stopTimer();
  finalMovesEl.textContent = moveCount;
  finalTimeEl.textContent = timerEl.textContent;
  winOverlay.classList.add('is-visible');
}

// ---- Game reset / init ----
function startNewGame() {
  deck = createDeck();
  flippedCards = [];
  isBoardLocked = false;
  moveCount = 0;
  matchedPairs = 0;
  hasStartedTimer = false;
  secondsElapsed = 0;

  stopTimer();
  updateMoveCounter();
  updateTimerDisplay();
  pairsFoundEl.textContent = '0';
  winOverlay.classList.remove('is-visible');

  renderBoard();
}

resetBtn.addEventListener('click', startNewGame);
playAgainBtn.addEventListener('click', startNewGame);

startNewGame();