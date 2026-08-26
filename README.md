# Signal Match — Memory Matching Game

A card-matching memory game built with plain HTML5, CSS3, and JavaScript. Flip cards to reveal space-themed icons, find every pair, and clear the grid in as few moves (and as little time) as possible.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure: header/stats bar, game board, win overlay |
| `styles.css` | Visual design, card flip animation, layout, responsiveness |
| `script.js` | Game logic: shuffling, state, timer, move counter, win detection |
| `README.md` | This file |

## Deliverables checklist

- ✅ **Shuffled grid of paired icons** — 8 icons × 2 = 16 cards, shuffled with Fisher–Yates on every new game.
- ✅ **Flip animation** — 3D CSS `rotateY` flip on `.card-inner`, plus a shake animation on mismatches and a glow/pulse animation on matches.
- ✅ **Move counter and timer** — move counter increments once per pair attempt (two cards flipped = one move); timer starts on the first flip and counts up in `mm:ss` until the game is won.
- ✅ **Win message when all pairs are matched** — a modal overlay appears once all 8 pairs are found, showing final moves and time, with a "Play again" button.

## How it works

### Shuffling
`fisherYatesShuffle()` shuffles the doubled icon array in place, then each icon is assigned a stable `id` (0–15) when the deck is built in `createDeck()`.

### State tracking
The game keeps a `deck` array of card objects (`{ id, icon, isFlipped, isMatched }`) as the single source of truth. The UI is fully re-rendered from this state after every change, so the DOM never gets out of sync with the game logic.

`flippedCards` holds the ids of the (at most two) cards currently face-up and unresolved. It's cleared every time a match is confirmed or a mismatch is flipped back down.

### Preventing a third card mid-check
`handleCardClick()` has three guard clauses that run before anything else:
1. If `isBoardLocked` is `true` (a pair is currently being checked), the click is ignored.
2. If the clicked card is already flipped or already matched, the click is ignored.
3. If two cards are already flipped, the click is ignored.

As soon as a second card is flipped, `isBoardLocked` is set to `true` until the match/mismatch resolution finishes, so a third click physically can't register mid-check.

### Win detection
Every time a match is confirmed, `matchedPairs` increments. When `matchedPairs === totalPairs` (8), `handleWin()` stops the timer and shows the win overlay with the final stats.

## Running it

Just open `index.html` in a browser — no build step or server required.

---

## Interview questions

**How does the Fisher–Yates shuffle algorithm work?**

It produces a uniformly random permutation of an array in-place, in O(n) time. Starting from the last index and walking backwards, at each position `i` you pick a random index `j` between `0` and `i` (inclusive) and swap the elements at `i` and `j`. Because each element is only ever swapped with something at or before its current position, and every position is visited exactly once, every possible ordering of the array is equally likely. This is what's used here to shuffle the 16-card deck before each game.

**How would you prevent a third card from being flipped mid-check?**

By locking the board with a boolean flag (`isBoardLocked`) the moment a second card is flipped, and checking that flag — along with "is this card already flipped/matched" and "are two cards already up" — at the very top of the click handler, before any state changes happen. The lock is only released once the match/mismatch resolution (including its `setTimeout` delay) completes. This turns "wait for two cards, then check" into a strict state machine rather than something that can be raced by fast clicking.

**How would you detect that the game is won?**

Keep a running count of matched pairs (incremented each time a comparison confirms a match) and compare it against the total number of pairs on the board. When they're equal, every card is matched and the game is over — trigger the win state (stop the timer, show the final stats, display the win message) right at that point rather than re-scanning the whole board.