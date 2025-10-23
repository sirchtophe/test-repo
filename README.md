# Hangman Game

A modern, responsive Hangman game playable in the browser. Includes on-screen keyboard, keyboard input, SVG gallows animation, difficulty modes, hints, and persistent stats.

## Features
- Difficulty: easy, normal, hard (lives 8/6/5)
- On-screen keyboard with visual feedback
- Keyboard support (A–Z, Enter to play again)
- SVG gallows that reveals parts on wrong guesses
- Hint button reveals a correct letter at the cost of a life
- Categories displayed per word (Animal, Food, Place, Tech, Misc)
- Persistent stats (games played, wins, current streak) via localStorage
- Responsive layout and accessible ARIA attributes

## Run locally
No build required. Open `index.html` directly, or serve with a simple static server.

### Option 1: Open the file
- Double-click `index.html` (may be restricted by some browsers for localStorage; if so, use Option 2).

### Option 2: Serve with Python
```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

### Option 3: Serve with Node
```bash
npx serve -l 8000
# then open http://localhost:8000
```

## How to play
- Guess the secret word by selecting letters.
- Wrong guesses add parts to the hangman. Run out of lives and you lose.
- Use the Hint button to reveal one correct letter (costs one life).
- Change difficulty to alter allowed mistakes.
- Press Enter after a win/loss to start a new round.

## Files
- `index.html`: Markup structure and modal
- `styles.css`: Styling, layout, and animations
- `script.js`: Game logic, keyboard, stats, and interactions

## License
MIT
