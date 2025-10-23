'use strict';

(function () {
  const MAX_WRONG_BY_DIFF = { easy: 8, normal: 6, hard: 5 };
  const STORAGE_KEY = 'hangman.stats.v1';

  const WORD_BANK = [
    // Animals
    'elephant','giraffe','alligator','kangaroo','dolphin','penguin','hamster','rhinoceros','butterfly','octopus','cheetah','flamingo','hedgehog','jellyfish','chameleon','salamander','porcupine','woodpecker','hummingbird','chimpanzee',
    // Foods
    'pancakes','spaghetti','blueberry','avocado','pineapple','watermelon','strawberry','croissant','chocolate','cinnamon','lasagna','tortilla','cheddar','cupcake','gingerbread',
    // Countries & cities
    'argentina','singapore','portugal','ireland','romania','slovenia','pakistan','ethiopia','vancouver','barcelona','amsterdam','istanbul','helsinki','kyoto','jakarta',
    // Tech & misc
    'algorithm','variable','function','keyboard','computer','database','internet','software','hardware','compiler','terminal','protocol','encryption','container','microservice',
    // Other
    'sunflower','mountain','galaxy','nebula','rainstorm','hurricane','asteroid','volcano','rainbow','eclipse','triangle','whisper','harmony','journey','puzzle'
  ];

  // DOM refs
  const elWord = document.getElementById('word');
  const elWrong = document.getElementById('wrong-letters');
  const elKeyboard = document.getElementById('keyboard');
  const elModal = document.getElementById('modal');
  const elModalTitle = document.getElementById('modal-title');
  const elModalMsg = document.getElementById('modal-message');
  const elBtnPlayAgain = document.getElementById('btn-play-again');
  const elBtnReveal = document.getElementById('btn-reveal');
  const elBtnNew = document.getElementById('btn-new');
  const elBtnShuffle = document.getElementById('btn-shuffle');
  const elBtnHint = document.getElementById('btn-hint');
  const elSelectDifficulty = document.getElementById('select-difficulty');
  const elCategory = document.getElementById('category');

  const elPartHead = document.getElementById('part-head');
  const elPartBody = document.getElementById('part-body');
  const elPartArmLeft = document.getElementById('part-arm-left');
  const elPartArmRight = document.getElementById('part-arm-right');
  const elPartLegLeft = document.getElementById('part-leg-left');
  const elPartLegRight = document.getElementById('part-leg-right');

  const partOrder = [
    elPartHead,
    elPartBody,
    elPartArmLeft,
    elPartArmRight,
    elPartLegLeft,
    elPartLegRight,
  ];

  const elStatWins = document.getElementById('stat-wins');
  const elStatPlayed = document.getElementById('stat-played');
  const elStatStreak = document.getElementById('stat-streak');

  const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

  /** @typedef {{gamesPlayed:number,gamesWon:number,currentStreak:number,bestStreak:number}} Stats */
  /** @type {Stats} */
  let stats = loadStats();

  let difficulty = (localStorage.getItem('hangman.diff') || 'normal');
  if (!MAX_WRONG_BY_DIFF[difficulty]) difficulty = 'normal';
  elSelectDifficulty.value = difficulty;

  let secretWord = '';
  let category = '';
  const correct = new Set();
  const wrong = new Set();
  let status = /** @type {'playing'|'won'|'lost'} */('playing');

  function pickWord() {
    const word = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
    category = categorize(word);
    return word.toUpperCase();
  }

  function categorize(word) {
    const animals = ['elephant','giraffe','alligator','kangaroo','dolphin','penguin','hamster','rhinoceros','butterfly','octopus','cheetah','flamingo','hedgehog','jellyfish','chameleon','salamander','porcupine','woodpecker','hummingbird','chimpanzee'];
    const foods = ['pancakes','spaghetti','blueberry','avocado','pineapple','watermelon','strawberry','croissant','chocolate','cinnamon','lasagna','tortilla','cheddar','cupcake','gingerbread'];
    const places = ['argentina','singapore','portugal','ireland','romania','slovenia','pakistan','ethiopia','vancouver','barcelona','amsterdam','istanbul','helsinki','kyoto','jakarta'];
    const tech = ['algorithm','variable','function','keyboard','computer','database','internet','software','hardware','compiler','terminal','protocol','encryption','container','microservice'];
    if (animals.includes(word)) return 'Animal';
    if (foods.includes(word)) return 'Food';
    if (places.includes(word)) return 'Place';
    if (tech.includes(word)) return 'Tech';
    return 'Misc';
  }

  function newGame() {
    correct.clear();
    wrong.clear();
    status = 'playing';
    secretWord = pickWord();
    elCategory.textContent = `Category: ${category}`;
    updateWord();
    updateWrong();
    updateKeyboard();
    updateStage();
    hideModal();
  }

  function updateWord() {
    elWord.innerHTML = '';
    for (const ch of secretWord) {
      const isLetter = /[A-Z]/.test(ch);
      const revealed = isLetter ? correct.has(ch) || status === 'lost' : true;
      const span = document.createElement('span');
      span.className = 'letter' + (revealed ? ' revealed' : '') + (!isLetter ? ' space' : '');
      span.textContent = revealed ? (isLetter ? ch : (ch === ' ' ? '\u00A0' : ch)) : '';
      elWord.appendChild(span);
    }
  }

  function updateWrong() {
    elWrong.innerHTML = '';
    for (const ch of Array.from(wrong).sort()) {
      const div = document.createElement('div');
      div.className = 'wrong-letter';
      div.textContent = ch;
      elWrong.appendChild(div);
    }
  }

  function updateKeyboard() {
    const allKeys = elKeyboard.querySelectorAll('.key');
    allKeys.forEach(k => {
      const letter = k.dataset.key;
      k.classList.toggle('used', correct.has(letter) || wrong.has(letter));
      k.classList.toggle('correct', correct.has(letter));
      k.classList.toggle('wrong', wrong.has(letter));
      k.setAttribute('aria-pressed', (correct.has(letter) || wrong.has(letter)) ? 'true' : 'false');
    });
  }

  function updateStage() {
    const mistakes = wrong.size;
    const maxWrong = MAX_WRONG_BY_DIFF[difficulty];
    partOrder.forEach((el, idx) => {
      const shouldShow = mistakes > idx || status === 'lost';
      el.classList.toggle('hidden', !shouldShow);
    });

    // Colorize on win/lose
    const svg = document.getElementById('gallows');
    if (status === 'won') {
      svg.style.setProperty('--stroke', 'var(--success)');
    } else if (status === 'lost') {
      svg.style.setProperty('--stroke', 'var(--danger)');
    } else {
      svg.style.removeProperty('--stroke');
    }
  }

  function handleGuess(letter) {
    if (status !== 'playing') return;
    if (!/^[A-Z]$/.test(letter)) return;
    if (correct.has(letter) || wrong.has(letter)) return;

    if (secretWord.includes(letter)) {
      correct.add(letter);
      updateWord();
      updateKeyboard();
      if (isWin()) endGame(true);
    } else {
      wrong.add(letter);
      updateWrong();
      updateKeyboard();
      updateStage();
      if (wrong.size >= MAX_WRONG_BY_DIFF[difficulty]) endGame(false);
    }
  }

  function isWin() {
    for (const ch of secretWord) {
      if (/[A-Z]/.test(ch) && !correct.has(ch)) return false;
    }
    return true;
  }

  function endGame(win) {
    status = win ? 'won' : 'lost';
    updateStage();
    updateWord();
    const title = win ? 'You Win! 🎉' : 'You Lost 😢';
    const msg = win ? 'Nice job guessing the word.' : `The word was: ${secretWord}`;
    showModal(title, msg, !win);
    updateStats(win);
  }

  function showModal(title, message, canReveal) {
    elModalTitle.textContent = title;
    elModalMsg.textContent = message;
    elBtnReveal.style.display = canReveal ? 'inline-block' : 'none';
    elModal.classList.remove('hidden');
  }
  function hideModal() { elModal.classList.add('hidden'); }

  function updateStats(win) {
    stats.gamesPlayed += 1;
    if (win) {
      stats.gamesWon += 1;
      stats.currentStreak += 1;
      if (stats.currentStreak > stats.bestStreak) stats.bestStreak = stats.currentStreak;
    } else {
      stats.currentStreak = 0;
    }
    saveStats(stats);
    renderStats();
  }

  function renderStats() {
    elStatWins.textContent = String(stats.gamesWon);
    elStatPlayed.textContent = String(stats.gamesPlayed);
    elStatStreak.textContent = String(stats.currentStreak);
  }

  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { gamesPlayed: 0, gamesWon: 0, currentStreak: 0, bestStreak: 0 };
      const obj = JSON.parse(raw);
      return {
        gamesPlayed: Number(obj.gamesPlayed || 0),
        gamesWon: Number(obj.gamesWon || 0),
        currentStreak: Number(obj.currentStreak || 0),
        bestStreak: Number(obj.bestStreak || 0),
      };
    } catch {
      return { gamesPlayed: 0, gamesWon: 0, currentStreak: 0, bestStreak: 0 };
    }
  }

  function saveStats(s) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  }

  function buildKeyboard() {
    elKeyboard.innerHTML = '';
    KEY_ROWS.forEach((row, idx) => {
      const rowEl = document.createElement('div');
      rowEl.className = `kb-row row-${idx + 1}`;
      for (const ch of row) {
        const key = document.createElement('button');
        key.className = 'key';
        key.type = 'button';
        key.dataset.key = ch;
        key.textContent = ch;
        key.setAttribute('aria-label', `Letter ${ch}`);
        key.addEventListener('click', () => handleGuess(ch));
        rowEl.appendChild(key);
      }
      elKeyboard.appendChild(rowEl);
    });
  }

  function revealOneLetter() {
    const remaining = new Set();
    for (const ch of secretWord) if (/[A-Z]/.test(ch) && !correct.has(ch)) remaining.add(ch);
    if (remaining.size === 0) return; // nothing to reveal
    const letters = Array.from(remaining);
    const choice = letters[Math.floor(Math.random() * letters.length)];
    // Hint costs a mistake
    correct.add(choice);
    wrong.add(pickUnusedWrongLetter(choice));
    updateWord();
    updateWrong();
    updateKeyboard();
    updateStage();
    if (isWin()) endGame(true);
    if (wrong.size >= MAX_WRONG_BY_DIFF[difficulty]) endGame(false);
  }

  function pickUnusedWrongLetter(exclude) {
    for (let i = 0; i < 26; i++) {
      const ch = String.fromCharCode(65 + i);
      if (ch !== exclude && !secretWord.includes(ch) && !wrong.has(ch)) return ch;
    }
    return '×';
  }

  // Events
  document.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const key = e.key.toUpperCase();
    if (/^[A-Z]$/.test(key)) {
      handleGuess(key);
    } else if (key === 'ENTER' && (status === 'won' || status === 'lost')) {
      newGame();
    }
  });

  elBtnPlayAgain.addEventListener('click', () => { hideModal(); newGame(); });
  elBtnReveal.addEventListener('click', () => {
    updateWord(); // already reveals when status is lost
    hideModal();
  });
  elBtnNew.addEventListener('click', () => newGame());
  elBtnShuffle.addEventListener('click', () => newGame());
  elBtnHint.addEventListener('click', () => revealOneLetter());
  elSelectDifficulty.addEventListener('change', (e) => {
    const value = e.target.value;
    difficulty = ['easy','normal','hard'].includes(value) ? value : 'normal';
    localStorage.setItem('hangman.diff', difficulty);
    // restart to apply mistakes cap
    newGame();
  });

  // Init
  buildKeyboard();
  renderStats();
  newGame();
})();
