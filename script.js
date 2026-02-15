/* ================================================
   TẾT 2026 – LÌ XÌ GAME VIP
   Dương Thành Đạt ❤️ Lê Nguyên Thảo
   3 Tết Action Games → 3 envelope picks → Giant Reveal
   ================================================ */

// ===== STATE =====
let state = {
  game1Won: false,
  game2Won: false,
  game3Won: false,
  currentGame: 0,
  totalMoney: 0,
  pickedValues: [],
  audioCtx: null,
  confettiRunning: false,
  giantOpened: false,
};

const ENVELOPE_VALUES = [100, 200, 300, 400, 500];

// ===== DOM =====
const DOM = {};
function cacheDom() {
  DOM.confettiCanvas = document.getElementById('confetti-canvas');
  DOM.floatingElements = document.getElementById('floating-elements');
  DOM.btnStart = document.getElementById('btn-start');
  DOM.gamesProgress = document.getElementById('games-progress');
  DOM.walletAmount = document.getElementById('wallet-amount');
  DOM.cardGame1 = document.getElementById('card-game1');
  DOM.cardGame2 = document.getElementById('card-game2');
  DOM.cardGame3 = document.getElementById('card-game3');
  DOM.envelopesContainer = document.getElementById('envelopes-container');
  DOM.envelopeResultText = document.getElementById('envelope-result-text');
  DOM.btnEnvelopeNext = document.getElementById('btn-envelope-next');
  DOM.openedEnvelopes = document.getElementById('opened-envelopes');
  DOM.totalAmount = document.getElementById('total-amount');
  DOM.totalMessage = document.getElementById('total-message');
  DOM.btnStartOver = document.getElementById('btn-start-over');
  DOM.giantEnvelope = document.getElementById('giant-envelope');
  DOM.giantCountdown = document.getElementById('giant-countdown');
  DOM.finalPhase1 = document.getElementById('final-phase1');
  DOM.finalPhase3 = document.getElementById('final-phase3');
  DOM.totalStars = document.getElementById('total-stars');
  DOM.totalBreakdown = document.getElementById('total-breakdown');
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  cacheDom();
  initNavigation();
  initGame1();
  initGame2();
  initGame3();
  initEnvelopePick();
  initGiantEnvelope();
  DOM.btnStart.addEventListener('click', () => {
    showSection('game-hub');
    spawnFloating(5);
    playTone(523.25, 0.15, 'sine');
  });
  DOM.btnStartOver.addEventListener('click', resetAll);
});

// ================================================
// NAVIGATION
// ================================================
function initNavigation() {
  document.querySelectorAll('.btn-play').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = btn.closest('.game-card');
      if (card && card.classList.contains('locked')) return;
      const target = btn.dataset.target;
      if (target) showSection(target);
    });
  });
  document.querySelectorAll('.btn-back').forEach(btn => {
    btn.addEventListener('click', () => { showSection('game-hub'); updateHub(); });
  });
}

function showSection(sectionId) {
  document.querySelectorAll('.section').forEach(s => {
    s.classList.remove('visible');
    s.classList.add('hidden-section');
  });
  const target = document.getElementById(sectionId);
  if (target) {
    target.classList.remove('hidden-section');
    target.classList.add('visible');
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function updateHub() {
  DOM.walletAmount.textContent = state.totalMoney;
  const dots = DOM.gamesProgress.querySelectorAll('.progress-dot');
  dots[0].className = 'progress-dot ' + (state.game1Won ? 'completed' : 'active');
  dots[0].textContent = state.game1Won ? '✅' : '1';
  dots[1].className = 'progress-dot ' + (state.game2Won ? 'completed' : (state.game1Won ? 'active' : ''));
  dots[1].textContent = state.game2Won ? '✅' : '2';
  dots[2].className = 'progress-dot ' + (state.game3Won ? 'completed' : (state.game2Won ? 'active' : ''));
  dots[2].textContent = state.game3Won ? '✅' : '3';

  if (state.game1Won) {
    DOM.cardGame1.classList.add('completed');
    DOM.cardGame1.querySelector('.btn-play').textContent = '✅ Đã thắng';
    DOM.cardGame1.querySelector('.btn-play').style.pointerEvents = 'none';
    document.getElementById('status-game1').textContent = '✅ Đã thắng!';
  }
  if (state.game1Won && !state.game2Won) {
    DOM.cardGame2.classList.remove('locked');
    DOM.cardGame2.querySelector('.btn-play').textContent = 'Chơi ngay';
    document.getElementById('status-game2').textContent = 'Sẵn sàng!';
  }
  if (state.game2Won) {
    DOM.cardGame2.classList.add('completed');
    DOM.cardGame2.querySelector('.btn-play').textContent = '✅ Đã thắng';
    DOM.cardGame2.querySelector('.btn-play').style.pointerEvents = 'none';
    document.getElementById('status-game2').textContent = '✅ Đã thắng!';
  }
  if (state.game2Won && !state.game3Won) {
    DOM.cardGame3.classList.remove('locked');
    DOM.cardGame3.querySelector('.btn-play').textContent = 'Chơi ngay';
    document.getElementById('status-game3').textContent = 'Sẵn sàng!';
  }
  if (state.game3Won) {
    DOM.cardGame3.classList.add('completed');
    DOM.cardGame3.querySelector('.btn-play').textContent = '✅ Đã thắng';
    DOM.cardGame3.querySelector('.btn-play').style.pointerEvents = 'none';
    document.getElementById('status-game3').textContent = '✅ Đã thắng!';
  }
}

function onGameWin(gameNumber) {
  state.currentGame = gameNumber;
  setTimeout(() => showEnvelopePick(), 1200);
}

// ================================================
// GAME 1: ĐỐT PHÁO HOA (Firework Tap)
// ================================================
let fw = { count: 0, timer: 12, interval: null, timerInterval: null, running: false };

function initGame1() {
  document.getElementById('fw-start-btn').addEventListener('click', startFireworkGame);
  document.getElementById('btn-retry1').addEventListener('click', () => {
    resetFireworkGame();
    playTone(400, 0.1, 'sine');
  });
}

function resetFireworkGame() {
  fw.count = 0; fw.timer = 12; fw.running = false;
  clearInterval(fw.interval);
  clearInterval(fw.timerInterval);
  document.getElementById('fw-count').textContent = '0';
  document.getElementById('fw-timer').textContent = '12';
  document.getElementById('game1-result-text').textContent = '';
  document.getElementById('btn-retry1').classList.add('hidden');
  document.getElementById('btn-next1').classList.add('hidden');
  document.getElementById('fw-overlay').style.display = 'flex';
  document.getElementById('fw-arena').querySelectorAll('.fw-target').forEach(el => el.remove());
}

function startFireworkGame() {
  document.getElementById('fw-overlay').style.display = 'none';
  fw.count = 0; fw.timer = 12; fw.running = true;
  document.getElementById('fw-count').textContent = '0';
  document.getElementById('fw-timer').textContent = '12';
  const arena = document.getElementById('fw-arena');

  fw.interval = setInterval(() => {
    if (!fw.running) return;
    spawnFirework(arena);
  }, 400);

  fw.timerInterval = setInterval(() => {
    fw.timer--;
    document.getElementById('fw-timer').textContent = fw.timer;
    if (fw.timer <= 0) {
      fw.running = false;
      clearInterval(fw.interval);
      clearInterval(fw.timerInterval);
      endFireworkGame(false);
    }
  }, 1000);
}

function spawnFirework(arena) {
  const el = document.createElement('div');
  el.classList.add('fw-target');
  const emojis = ['🧨', '🎆', '🎇', '✨', '🔥'];
  el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
  const arenaW = arena.clientWidth;
  const arenaH = arena.clientHeight;
  el.style.left = Math.random() * (arenaW - 50) + 'px';
  el.style.top = Math.random() * (arenaH - 50) + 'px';
  el.style.fontSize = (1.5 + Math.random() * 1.5) + 'rem';

  el.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!fw.running) return;
    fw.count++;
    document.getElementById('fw-count').textContent = fw.count;
    el.classList.add('fw-explode');
    playTone(600 + Math.random() * 400, 0.1, 'sine');
    spawnFloatingAt(e.clientX, e.clientY, 2);
    setTimeout(() => el.remove(), 300);
    if (fw.count >= 15) {
      fw.running = false;
      clearInterval(fw.interval);
      clearInterval(fw.timerInterval);
      endFireworkGame(true);
    }
  });

  arena.appendChild(el);
  setTimeout(() => { if (el.parentNode) el.remove(); }, 2000);
}

function endFireworkGame(won) {
  document.getElementById('fw-arena').querySelectorAll('.fw-target').forEach(el => el.remove());
  const resultText = document.getElementById('game1-result-text');
  if (won) {
    resultText.textContent = '🎆 TUYỆT VỜI! Em đốt đủ 15 quả pháo hoa! 🎉';
    resultText.style.color = '#4caf50';
    document.getElementById('btn-next1').classList.remove('hidden');
    state.game1Won = true;
    document.getElementById('btn-next1').onclick = () => onGameWin(1);
    spawnFloating(12);
    startConfetti();
    playMelody([523.25, 659.25, 783.99, 1046.5], 0.15);
  } else {
    resultText.textContent = `⏱️ Hết giờ! Đốt được ${fw.count}/15. Thử lại nhé!`;
    resultText.style.color = '#ff6b6b';
    document.getElementById('btn-retry1').classList.remove('hidden');
    playTone(200, 0.2, 'square');
  }
}

// ================================================
// GAME 2: BẮT LÌ XÌ BAY (Catch Lucky Money)
// ================================================
let cg = { count: 0, bombs: 0, timer: 15, interval: null, timerInterval: null, running: false };

function initGame2() {
  document.getElementById('catch-start-btn').addEventListener('click', startCatchGame);
  document.getElementById('btn-retry2').addEventListener('click', () => {
    resetCatchGame();
    playTone(400, 0.1, 'sine');
  });
}

function resetCatchGame() {
  cg.count = 0; cg.bombs = 0; cg.timer = 15; cg.running = false;
  clearInterval(cg.interval);
  clearInterval(cg.timerInterval);
  document.getElementById('catch-count').textContent = '0';
  document.getElementById('catch-timer').textContent = '15';
  document.getElementById('catch-bombs').textContent = '0';
  document.getElementById('game2-result-text').textContent = '';
  document.getElementById('btn-retry2').classList.add('hidden');
  document.getElementById('btn-next2').classList.add('hidden');
  document.getElementById('catch-overlay').style.display = 'flex';
  document.getElementById('catch-arena').querySelectorAll('.catch-item').forEach(el => el.remove());
}

function startCatchGame() {
  document.getElementById('catch-overlay').style.display = 'none';
  cg.count = 0; cg.bombs = 0; cg.timer = 15; cg.running = true;
  document.getElementById('catch-count').textContent = '0';
  document.getElementById('catch-timer').textContent = '15';
  document.getElementById('catch-bombs').textContent = '0';
  const arena = document.getElementById('catch-arena');

  cg.interval = setInterval(() => {
    if (!cg.running) return;
    spawnCatchItem(arena);
  }, 500);

  cg.timerInterval = setInterval(() => {
    cg.timer--;
    document.getElementById('catch-timer').textContent = cg.timer;
    if (cg.timer <= 0) {
      cg.running = false;
      clearInterval(cg.interval);
      clearInterval(cg.timerInterval);
      endCatchGame(false);
    }
  }, 1000);
}

function spawnCatchItem(arena) {
  const isBomb = Math.random() < 0.2;
  const el = document.createElement('div');
  el.classList.add('catch-item');
  if (isBomb) {
    el.textContent = '💣';
    el.classList.add('catch-bomb');
  } else {
    const emojis = ['🧧', '🧧', '🧧', '💰', '🏮'];
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
  }
  const arenaW = arena.clientWidth;
  el.style.left = Math.random() * (arenaW - 50) + 'px';
  el.style.top = '-50px';
  el.style.fontSize = (1.8 + Math.random() * 1) + 'rem';
  const fallDuration = 2 + Math.random() * 1.5;
  el.style.animation = `itemFall ${fallDuration}s linear forwards`;

  el.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!cg.running) return;
    if (isBomb) {
      cg.bombs++;
      cg.count = Math.max(0, cg.count - 2);
      document.getElementById('catch-count').textContent = cg.count;
      document.getElementById('catch-bombs').textContent = cg.bombs;
      el.classList.add('catch-explode-bomb');
      playTone(150, 0.3, 'sawtooth');
      if (cg.bombs >= 3) {
        cg.running = false;
        clearInterval(cg.interval);
        clearInterval(cg.timerInterval);
        endCatchGame(false);
      }
    } else {
      cg.count++;
      document.getElementById('catch-count').textContent = cg.count;
      el.classList.add('catch-explode');
      playTone(600 + Math.random() * 300, 0.08, 'sine');
      spawnFloatingAt(e.clientX, e.clientY, 1);
      if (cg.count >= 10) {
        cg.running = false;
        clearInterval(cg.interval);
        clearInterval(cg.timerInterval);
        endCatchGame(true);
      }
    }
    setTimeout(() => el.remove(), 400);
  });

  arena.appendChild(el);
  setTimeout(() => { if (el.parentNode) el.remove(); }, (fallDuration + 0.5) * 1000);
}

function endCatchGame(won) {
  document.getElementById('catch-arena').querySelectorAll('.catch-item').forEach(el => el.remove());
  const resultText = document.getElementById('game2-result-text');
  if (won) {
    resultText.textContent = '🧧 TUYỆT VỜI! Em bắt đủ 10 bao lì xì! 🎉';
    resultText.style.color = '#4caf50';
    document.getElementById('btn-next2').classList.remove('hidden');
    state.game2Won = true;
    document.getElementById('btn-next2').onclick = () => onGameWin(2);
    spawnFloating(12);
    startConfetti();
    playMelody([523.25, 659.25, 783.99, 1046.5], 0.15);
  } else {
    const reason = cg.bombs >= 3 ? 'Trúng 3 quả bom!' : `Hết giờ! Bắt được ${cg.count}/10.`;
    resultText.textContent = `💥 ${reason} Thử lại nhé!`;
    resultText.style.color = '#ff6b6b';
    document.getElementById('btn-retry2').classList.remove('hidden');
    playTone(200, 0.2, 'square');
  }
}

// ================================================
// GAME 3: BẮT RẮN VÀNG (Lucky Snake Chase)
// ================================================
let snake = { count: 0, timer: 15, moveInterval: null, timerInterval: null, running: false, speed: 1200 };

function initGame3() {
  document.getElementById('snake-start-btn').addEventListener('click', startSnakeGame);
  document.getElementById('btn-retry3').addEventListener('click', () => {
    resetSnakeGame();
    playTone(400, 0.1, 'sine');
  });
}

function resetSnakeGame() {
  snake.count = 0; snake.timer = 15; snake.speed = 1200; snake.running = false;
  clearInterval(snake.moveInterval);
  clearInterval(snake.timerInterval);
  document.getElementById('snake-count').textContent = '0';
  document.getElementById('snake-timer').textContent = '15';
  document.getElementById('game3-result-text').textContent = '';
  document.getElementById('btn-retry3').classList.add('hidden');
  document.getElementById('btn-next3').classList.add('hidden');
  document.getElementById('snake-overlay').style.display = 'flex';
  document.getElementById('snake-arena').querySelectorAll('.snake-target').forEach(el => el.remove());
}

function startSnakeGame() {
  document.getElementById('snake-overlay').style.display = 'none';
  snake.count = 0; snake.timer = 15; snake.speed = 1200; snake.running = true;
  document.getElementById('snake-count').textContent = '0';
  document.getElementById('snake-timer').textContent = '15';
  const arena = document.getElementById('snake-arena');

  const snakeEl = document.createElement('div');
  snakeEl.classList.add('snake-target');
  snakeEl.textContent = '🐍';
  snakeEl.id = 'the-snake';
  arena.appendChild(snakeEl);
  moveSnake(arena, snakeEl);

  snakeEl.addEventListener('click', (e) => {
    if (!snake.running) return;
    snake.count++;
    document.getElementById('snake-count').textContent = snake.count;
    playTone(700 + snake.count * 100, 0.1, 'sine');
    spawnFloatingAt(e.clientX, e.clientY, 2);
    snake.speed = Math.max(400, snake.speed - 150);
    clearInterval(snake.moveInterval);
    snake.moveInterval = setInterval(() => moveSnake(arena, snakeEl), snake.speed);
    snakeEl.classList.add('snake-hit');
    setTimeout(() => snakeEl.classList.remove('snake-hit'), 200);
    if (snake.count >= 5) {
      snake.running = false;
      clearInterval(snake.moveInterval);
      clearInterval(snake.timerInterval);
      endSnakeGame(true);
    }
  });

  snake.moveInterval = setInterval(() => moveSnake(arena, snakeEl), snake.speed);

  snake.timerInterval = setInterval(() => {
    snake.timer--;
    document.getElementById('snake-timer').textContent = snake.timer;
    if (snake.timer <= 0) {
      snake.running = false;
      clearInterval(snake.moveInterval);
      clearInterval(snake.timerInterval);
      endSnakeGame(false);
    }
  }, 1000);
}

function moveSnake(arena, snakeEl) {
  if (!snake.running) return;
  const arenaW = arena.clientWidth;
  const arenaH = arena.clientHeight;
  snakeEl.style.left = Math.random() * (arenaW - 60) + 'px';
  snakeEl.style.top = Math.random() * (arenaH - 60) + 'px';
  snakeEl.style.fontSize = (2 + Math.random() * 1.5) + 'rem';
  snakeEl.style.transform = `scaleX(${Math.random() > 0.5 ? 1 : -1})`;
  playTone(300, 0.03, 'sine');
}

function endSnakeGame(won) {
  document.getElementById('snake-arena').querySelectorAll('.snake-target').forEach(el => el.remove());
  const resultText = document.getElementById('game3-result-text');
  if (won) {
    resultText.textContent = '🐍 TUYỆT VỜI! Em bắt được rắn vàng! 🎉';
    resultText.style.color = '#4caf50';
    document.getElementById('btn-next3').classList.remove('hidden');
    state.game3Won = true;
    document.getElementById('btn-next3').onclick = () => onGameWin(3);
    spawnFloating(15);
    startConfetti();
    launchFireworks();
    playMelody([523.25, 659.25, 783.99, 880, 1046.5], 0.12);
  } else {
    resultText.textContent = `⏱️ Hết giờ! Bắt được ${snake.count}/5. Thử lại nhé!`;
    resultText.style.color = '#ff6b6b';
    document.getElementById('btn-retry3').classList.remove('hidden');
    playTone(200, 0.2, 'square');
  }
}

// ================================================
// ENVELOPE PICK — Fresh 5 envelopes each round
// ================================================
function initEnvelopePick() {
  DOM.btnEnvelopeNext.addEventListener('click', () => {
    updateHub();
    if (state.pickedValues.length >= 3) {
      showFinalResult();
    } else {
      showSection('game-hub');
    }
  });
}

function showEnvelopePick() {
  showSection('envelope-pick');
  DOM.envelopesContainer.innerHTML = '';
  DOM.envelopeResultText.textContent = '';
  DOM.btnEnvelopeNext.classList.add('hidden');

  const roundNum = state.pickedValues.length + 1;
  document.getElementById('envelope-pick-desc').textContent =
    `Trò ${state.currentGame} thắng! 🎉 Chọn 1 trong 5 bao lì xì! (Lần ${roundNum}/3)`;

  const values = [...ENVELOPE_VALUES];
  shuffle(values);

  values.forEach((value, i) => {
    const env = document.createElement('div');
    env.classList.add('li-xi-envelope');
    env.innerHTML = `
      <span class="envelope-emoji">🧧</span>
      <span class="envelope-label">Bao ${i + 1}</span>
      <span class="envelope-amount">${value}K</span>
    `;
    env.addEventListener('click', () => {
      if (env.classList.contains('opened')) return;
      env.classList.add('opened');
      state.pickedValues.push(value);
      state.totalMoney += value;
      DOM.walletAmount.textContent = state.totalMoney;

      DOM.envelopeResultText.textContent = `🧧 Em nhận được ${value}K! Tổng: ${state.totalMoney}K`;
      DOM.envelopeResultText.style.color = '#4caf50';
      DOM.btnEnvelopeNext.classList.remove('hidden');

      if (state.pickedValues.length >= 3) {
        DOM.btnEnvelopeNext.textContent = '🎊 Xem tổng thưởng!';
      } else {
        DOM.btnEnvelopeNext.textContent = `→ Chơi Game ${state.currentGame + 1}`;
      }

      // Disable other envelopes
      document.querySelectorAll('.li-xi-envelope:not(.opened)').forEach(e => e.classList.add('disabled-envelope'));
      setTimeout(() => {
        document.querySelectorAll('.li-xi-envelope:not(.opened)').forEach(e => e.classList.add('revealed'));
      }, 600);

      spawnFloatingAt(env.getBoundingClientRect().left + env.offsetWidth / 2, env.getBoundingClientRect().top, 5);
      playMelody([523.25, 659.25, 783.99], 0.15);
    });
    DOM.envelopesContainer.appendChild(env);
  });
  spawnFloating(5);
}

// ================================================
// FINAL RESULT — GIANT ENVELOPE REVEAL
// ================================================
function initGiantEnvelope() {
  DOM.giantEnvelope.addEventListener('click', () => {
    if (state.giantOpened) return;
    state.giantOpened = true;
    openGiantEnvelope();
  });
}

function showFinalResult() {
  showSection('final-result');
  state.giantOpened = false;

  // Reset phases
  DOM.finalPhase1.style.display = 'block';
  DOM.finalPhase3.classList.add('hidden');
  document.getElementById('giant-envelope-wrap').style.display = 'flex';
  DOM.giantEnvelope.classList.remove('giant-opened');
  DOM.giantCountdown.textContent = '';
  DOM.giantCountdown.classList.remove('countdown-active');

  // Show the 3 mini envelopes
  DOM.openedEnvelopes.innerHTML = '';
  state.pickedValues.forEach((val, i) => {
    const div = document.createElement('div');
    div.classList.add('final-envelope');
    div.innerHTML = `
      <div class="final-env-icon">🧧</div>
      <div class="final-env-label">Trò ${i + 1}</div>
      <div class="final-env-amount">${val}K</div>
    `;
    div.style.animationDelay = `${i * 0.3}s`;
    DOM.openedEnvelopes.appendChild(div);
  });

  // Start fireworks immediately
  setTimeout(() => {
    launchFireworks();
    spawnFloating(10);
    playMelody([392, 440, 523.25, 587.33], 0.12);
  }, 500);

  // Start countdown after 2s
  setTimeout(() => startGiantCountdown(), 2000);
}

function startGiantCountdown() {
  DOM.giantCountdown.classList.add('countdown-active');
  let count = 3;
  DOM.giantCountdown.textContent = count;
  playTone(400, 0.3, 'sine');

  const countInterval = setInterval(() => {
    count--;
    if (count > 0) {
      DOM.giantCountdown.textContent = count;
      playTone(400 + (3 - count) * 100, 0.3, 'sine');
    } else {
      clearInterval(countInterval);
      DOM.giantCountdown.textContent = '🧧';
      DOM.giantEnvelope.classList.add('giant-ready');
      playMelody([523.25, 659.25, 783.99], 0.2);
      // Shake the envelope to attract attention
      DOM.giantEnvelope.classList.add('shake-attract');
    }
  }, 1000);
}

function openGiantEnvelope() {
  DOM.giantEnvelope.classList.remove('shake-attract');
  DOM.giantEnvelope.classList.add('giant-opened');
  DOM.giantCountdown.textContent = '';

  // MASSIVE fireworks
  launchFireworks();
  launchFireworks();
  startConfetti();
  spawnFloating(25);
  screenShake();

  // Dramatic drum roll sound
  playDrumRoll();

  // After animation, reveal total
  setTimeout(() => {
    document.getElementById('giant-envelope-wrap').style.display = 'none';
    DOM.finalPhase3.classList.remove('hidden');

    // Animate the total amount counting up
    animateCounter(DOM.totalAmount, state.totalMoney);

    // Show breakdown
    DOM.totalBreakdown.innerHTML = state.pickedValues.map((v, i) =>
      `<span class="breakdown-item">Trò ${i + 1}: <strong>${v}K</strong></span>`
    ).join(' + ') + ` = <strong class="breakdown-total">${state.totalMoney}K</strong>`;

    // Stars rating
    const stars = getStarRating(state.totalMoney);
    DOM.totalStars.innerHTML = stars;

    // Message
    DOM.totalMessage.textContent = getTotalMessage(state.totalMoney);

    // More celebrations
    setTimeout(() => {
      launchFireworks();
      startConfetti();
      spawnFloating(20);
      playMelody([392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5], 0.12);
    }, 800);
  }, 1500);
}

function animateCounter(element, target) {
  let current = 0;
  const step = Math.ceil(target / 30);
  const interval = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(interval);
      // Final celebration sound
      playTone(1046.5, 0.3, 'sine');
      element.classList.add('total-pop');
    }
    element.textContent = current + 'K';
  }, 50);
}

function getStarRating(total) {
  let starCount;
  if (total >= 1200) starCount = 5;
  else if (total >= 1000) starCount = 4;
  else if (total >= 800) starCount = 3;
  else if (total >= 600) starCount = 2;
  else starCount = 1;

  let html = '';
  for (let i = 0; i < 5; i++) {
    if (i < starCount) {
      html += `<span class="star filled" style="animation-delay:${i * 0.15}s">⭐</span>`;
    } else {
      html += `<span class="star empty" style="animation-delay:${i * 0.15}s">☆</span>`;
    }
  }
  const labels = ['', 'May Mắn!', 'Tuyệt Vời!', 'Siêu Phẩm!', 'Huyền Thoại!', 'JACKPOT!!!'];
  html += `<div class="star-label">${labels[starCount]}</div>`;
  return html;
}

function getTotalMessage(total) {
  if (total >= 1200) return 'Em quá may mắn! JACKPOT! Anh yêu em nhiều lắm! 🤗💕';
  if (total >= 900) return 'Số lì xì đẹp quá! Chúc em năm mới vạn sự như ý! 🧧💖';
  if (total >= 600) return 'Em giỏi lắm! Anh tặng em thêm cái ôm thật chặt! ❤️';
  return 'Dù bao nhiêu, tình yêu anh dành cho em là vô giá! 💝';
}

function screenShake() {
  document.body.classList.add('screen-shake');
  setTimeout(() => document.body.classList.remove('screen-shake'), 600);
}

function playDrumRoll() {
  for (let i = 0; i < 10; i++) {
    setTimeout(() => {
      playTone(200 + i * 20, 0.08, 'square');
    }, i * 60);
  }
  setTimeout(() => {
    playTone(523.25, 0.4, 'sine');
    playTone(659.25, 0.4, 'sine');
  }, 650);
}

// ================================================
// HELPERS
// ================================================
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function spawnFloating(count) {
  const emojis = ['🧧', '💰', '🏮', '🎆', '✨', '🎊', '💖', '🐍', '🧨', '⭐', '🎉'];
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.classList.add('float-item');
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.left = Math.random() * window.innerWidth + 'px';
      el.style.top = window.innerHeight + 20 + 'px';
      el.style.fontSize = 1 + Math.random() * 1.5 + 'rem';
      DOM.floatingElements.appendChild(el);
      setTimeout(() => el.remove(), 5500);
    }, i * 150);
  }
}

function spawnFloatingAt(x, y, count) {
  const emojis = ['🧧', '💰', '✨', '💖', '🎊'];
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.classList.add('float-item');
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.left = x + (Math.random() - 0.5) * 60 + 'px';
      el.style.top = y + 'px';
      el.style.fontSize = 0.8 + Math.random() * 0.8 + 'rem';
      DOM.floatingElements.appendChild(el);
      setTimeout(() => el.remove(), 5000);
    }, i * 100);
  }
}

// ================================================
// CONFETTI
// ================================================
function startConfetti() {
  if (state.confettiRunning) return;
  state.confettiRunning = true;
  const canvas = DOM.confettiCanvas;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const particles = [];
  const colors = ['#d4af37', '#f0d77b', '#c0392b', '#e74c3c', '#ffd700', '#ff69b4', '#fff', '#8b0000'];
  for (let i = 0; i < 200; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      w: 4 + Math.random() * 6, h: 8 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      speed: 2 + Math.random() * 4,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.2,
      drift: (Math.random() - 0.5) * 2,
      opacity: 0.8 + Math.random() * 0.2,
    });
  }
  let frame = 0;
  const maxFrames = 400;
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle);
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
      p.y += p.speed; p.x += p.drift; p.angle += p.spin;
      if (frame > maxFrames - 60) p.opacity -= 0.015;
      if (p.y > canvas.height + 20) { p.y = -20; p.x = Math.random() * canvas.width; }
    });
    frame++;
    if (frame < maxFrames) requestAnimationFrame(animate);
    else { ctx.clearRect(0, 0, canvas.width, canvas.height); state.confettiRunning = false; }
  }
  animate();
}

// ================================================
// FIREWORKS
// ================================================
function launchFireworks() {
  const container = document.getElementById('fireworks-container');
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9996;';
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  const fireworks = [];
  const colors = ['#d4af37', '#f0d77b', '#c0392b', '#ffd700', '#ff69b4', '#fff', '#ff4444', '#44ff44'];
  for (let i = 0; i < 12; i++) {
    setTimeout(() => {
      const cx = Math.random() * canvas.width;
      const cy = Math.random() * canvas.height * 0.5 + canvas.height * 0.1;
      const color = colors[Math.floor(Math.random() * colors.length)];
      for (let j = 0; j < 40; j++) {
        const angle = (Math.PI * 2 * j) / 40;
        const speed = 2 + Math.random() * 5;
        fireworks.push({ x: cx, y: cy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, color, life: 1, decay: 0.008 + Math.random() * 0.015, size: 2 + Math.random() * 3 });
      }
      playTone(200 + Math.random() * 300, 0.15, 'sawtooth');
    }, i * 400);
  }
  let frame = 0;
  function animate() {
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    fireworks.forEach(f => {
      if (f.life <= 0) return;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
      ctx.fillStyle = f.color; ctx.globalAlpha = f.life; ctx.fill(); ctx.globalAlpha = 1;
      f.x += f.vx; f.y += f.vy; f.vy += 0.04; f.vx *= 0.98; f.life -= f.decay;
    });
    frame++;
    if (frame < 400) requestAnimationFrame(animate);
    else canvas.remove();
  }
  animate();
}

// ================================================
// AUDIO
// ================================================
function getAudioContext() {
  if (!state.audioCtx) state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return state.audioCtx;
}
function playTone(freq, dur, type) {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + dur);
  } catch (e) {}
}
function playMelody(notes, noteDur) {
  notes.forEach((note, i) => {
    setTimeout(() => playTone(note, noteDur, 'sine'), i * (noteDur * 1000 * 0.8));
  });
}

// ================================================
// RESET ALL
// ================================================
function resetAll() {
  state.game1Won = false;
  state.game2Won = false;
  state.game3Won = false;
  state.currentGame = 0;
  state.totalMoney = 0;
  state.pickedValues = [];
  state.giantOpened = false;

  resetFireworkGame();
  resetCatchGame();
  resetSnakeGame();

  DOM.cardGame1.classList.remove('completed');
  DOM.cardGame1.querySelector('.btn-play').textContent = 'Chơi ngay';
  DOM.cardGame1.querySelector('.btn-play').style.pointerEvents = '';
  document.getElementById('status-game1').textContent = 'Chưa chơi';

  DOM.cardGame2.classList.remove('completed');
  DOM.cardGame2.classList.add('locked');
  DOM.cardGame2.querySelector('.btn-play').textContent = '🔒 Chơi Game 1 trước';
  DOM.cardGame2.querySelector('.btn-play').style.pointerEvents = '';
  document.getElementById('status-game2').textContent = '🔒 Chơi Game 1 trước';

  DOM.cardGame3.classList.remove('completed');
  DOM.cardGame3.classList.add('locked');
  DOM.cardGame3.querySelector('.btn-play').textContent = '🔒 Chơi Game 2 trước';
  DOM.cardGame3.querySelector('.btn-play').style.pointerEvents = '';
  document.getElementById('status-game3').textContent = '🔒 Chơi Game 2 trước';

  DOM.walletAmount.textContent = '0';
  updateHub();
  showSection('game-hub');
}

document.addEventListener('contextmenu', e => e.preventDefault());
