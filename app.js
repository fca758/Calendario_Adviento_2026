const STORAGE_KEY = 'rapunzel_adviento_abiertos';
const params = new URLSearchParams(window.location.search);
const DEBUG_MODE = params.get('debug') === 'true';

const gridEl = document.getElementById('calendar-grid');
const statusBannerEl = document.getElementById('status-banner');
const modalEl = document.getElementById('modal');
const modalTitleEl = document.getElementById('modal-title');
const modalBadgeEl = document.getElementById('modal-day-badge');
const modalBodyEl = document.getElementById('modal-body');
const modalCloseEl = document.getElementById('modal-close');

let activeCleanup = null;

function getOpenedDays() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function markDayOpened(day) {
  const opened = getOpenedDays();
  if (!opened.includes(day)) {
    opened.push(day);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(opened));
  }
}

function getMaxUnlockedDay() {
  if (DEBUG_MODE) return 24;
  const now = new Date();
  if (now.getMonth() === 11) {
    return Math.min(now.getDate(), 24);
  }
  // shortcut: fuera de diciembre devuelve 0; usar ?debug=true para probar antes
  return 0;
}

function initSkyEffects() {
  const snowLayer = document.getElementById('snow-layer');
  const lanternLayer = document.getElementById('lantern-layer');

  for (let i = 0; i < 28; i++) {
    const flake = document.createElement('span');
    flake.className = 'snowflake';
    flake.textContent = '❄';
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.animationDuration = `${6 + Math.random() * 8}s`;
    flake.style.animationDelay = `${Math.random() * 6}s`;
    flake.style.fontSize = `${10 + Math.random() * 10}px`;
    snowLayer.appendChild(flake);
  }

  for (let i = 0; i < 10; i++) {
    const lantern = document.createElement('div');
    lantern.className = 'floating-lantern';
    lantern.style.left = `${Math.random() * 100}%`;
    lantern.style.animationDuration = `${10 + Math.random() * 10}s`;
    lantern.style.animationDelay = `${Math.random() * 8}s`;
    lanternLayer.appendChild(lantern);
  }
}

function getSvgIllustration(name) {
  const svgs = {
    lantern: `<svg viewBox="0 0 120 120" width="140" height="140"><rect x="35" y="25" width="50" height="68" rx="12" fill="#ff9f1c" stroke="#ffe8a3" stroke-width="3"/><ellipse cx="60" cy="60" rx="14" ry="20" fill="#fff3b0"/><path d="M40 25 Q60 10 80 25" fill="none" stroke="#ffd166" stroke-width="3"/><line x1="60" y1="93" x2="60" y2="108" stroke="#ffd166" stroke-width="3"/></svg>`,
    crown: `<svg viewBox="0 0 120 120" width="140" height="140"><path d="M20 85 L30 40 L50 62 L60 30 L70 62 L90 40 L100 85 Z" fill="#ffd166" stroke="#fff3b0" stroke-width="3"/><circle cx="60" cy="30" r="5" fill="#c1121f"/><circle cx="30" cy="40" r="4" fill="#c1121f"/><circle cx="90" cy="40" r="4" fill="#c1121f"/><rect x="20" y="85" width="80" height="10" rx="4" fill="#ffb703"/></svg>`,
    sun: `<svg viewBox="0 0 120 120" width="140" height="140"><circle cx="60" cy="60" r="24" fill="#ffd166" stroke="#fff3b0" stroke-width="4"/><g stroke="#ffd166" stroke-width="4" stroke-linecap="round"><line x1="60" y1="15" x2="60" y2="28"/><line x1="60" y1="92" x2="60" y2="105"/><line x1="15" y1="60" x2="28" y2="60"/><line x1="92" y1="60" x2="105" y2="60"/><line x1="28" y1="28" x2="37" y2="37"/><line x1="83" y1="83" x2="92" y2="92"/><line x1="92" y1="28" x2="83" y2="37"/><line x1="37" y1="83" x2="28" y2="92"/></g></svg>`,
    pascal: `<svg viewBox="0 0 120 120" width="140" height="140"><ellipse cx="62" cy="70" rx="28" ry="20" fill="#52b788"/><circle cx="44" cy="62" r="7" fill="#fff"/><circle cx="44" cy="62" r="3" fill="#1b4332"/><path d="M44 48 L60 22 L76 48 Z" fill="#c1121f"/><circle cx="60" cy="20" r="5" fill="#fff"/><rect x="42" y="46" width="36" height="6" rx="3" fill="#fff"/></svg>`
  };
  return svgs[name] || svgs.lantern;
}

function closeModal() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
  modalEl.classList.add('hidden');
}

function renderMessageDay(item) {
  modalBodyEl.innerHTML = `
    <div class="illustration-box">${getSvgIllustration(item.illustration)}</div>
    <div class="surprise-message"><p>${item.message}</p></div>
  `;
}

function renderLanternGame(item) {
  let score = 0;
  modalBodyEl.innerHTML = `
    <p>¡Haz clic en <strong>${item.target}</strong> farolillos antes de que desaparezcan!</p>
    <p id="lantern-score">Farolillos: 0 / ${item.target}</p>
    <div id="lantern-arena" class="lantern-arena"></div>
    <div id="lantern-reward" class="surprise-message hidden"></div>
  `;

  const arena = document.getElementById('lantern-arena');
  const scoreEl = document.getElementById('lantern-score');
  const rewardEl = document.getElementById('lantern-reward');

  const interval = setInterval(() => {
    if (score >= item.target) return;
    const btn = document.createElement('button');
    btn.className = 'game-lantern';
    btn.style.left = `${10 + Math.random() * 80}%`;
    btn.style.top = `${15 + Math.random() * 65}%`;
    btn.onclick = () => {
      btn.remove();
      score++;
      scoreEl.textContent = `Farolillos: ${score} / ${item.target}`;
      if (score >= item.target) {
        clearInterval(interval);
        arena.innerHTML = '';
        rewardEl.textContent = item.reward;
        rewardEl.classList.remove('hidden');
      }
    };
    arena.appendChild(btn);
    setTimeout(() => btn.remove(), 1600);
  }, 650);

  activeCleanup = () => clearInterval(interval);
}

function renderMemoryGame(item) {
  const icons = ['☀️', '🏮', '👑', '🦎', '🎄', '❄️'];
  const deck = [...icons, ...icons].sort(() => Math.random() - 0.5);
  let flipped = [];
  let matched = 0;

  modalBodyEl.innerHTML = `
    <p>Encuentra todas las parejas mágicas:</p>
    <div id="memory-grid" class="memory-grid"></div>
    <div id="memory-reward" class="surprise-message hidden"></div>
  `;

  const grid = document.getElementById('memory-grid');
  const rewardEl = document.getElementById('memory-reward');

  deck.forEach((symbol) => {
    const card = document.createElement('button');
    card.className = 'memory-card';
    card.textContent = '✨';
    card.onclick = () => {
      if (card.classList.contains('flipped') || card.classList.contains('matched') || flipped.length === 2) return;
      card.classList.add('flipped');
      card.textContent = symbol;
      flipped.push({ card, symbol });

      if (flipped.length === 2) {
        const [a, b] = flipped;
        if (a.symbol === b.symbol) {
          a.card.classList.add('matched');
          b.card.classList.add('matched');
          matched += 2;
          flipped = [];
          if (matched === deck.length) {
            rewardEl.textContent = item.reward;
            rewardEl.classList.remove('hidden');
          }
        } else {
          setTimeout(() => {
            a.card.classList.remove('flipped');
            b.card.classList.remove('flipped');
            a.card.textContent = '✨';
            b.card.textContent = '✨';
            flipped = [];
          }, 700);
        }
      }
    };
    grid.appendChild(card);
  });
}

function renderScratchCard(item) {
  modalBodyEl.innerHTML = `
    <p>Rasca la tarjeta dorada para descubrir tu sorpresa:</p>
    <div class="scratch-wrap">
      <div class="scratch-secret">${item.secret}</div>
      <canvas id="scratch-canvas" class="scratch-canvas" width="280" height="140"></canvas>
    </div>
  `;

  const canvas = document.getElementById('scratch-canvas');
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#2d184d';
  ctx.font = 'bold 16px Quicksand, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✨ Rasca aquí ✨', 140, 75);

  let drawing = false;
  ctx.globalCompositeOperation = 'destination-out';

  const scratchAt = (e) => {
    if (!drawing) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    ctx.beginPath();
    ctx.arc(clientX - rect.left, clientY - rect.top, 16, 0, Math.PI * 2);
    ctx.fill();
  };

  canvas.addEventListener('mousedown', () => (drawing = true));
  canvas.addEventListener('mouseup', () => (drawing = false));
  canvas.addEventListener('mousemove', scratchAt);
  canvas.addEventListener('touchstart', (e) => { drawing = true; scratchAt(e); });
  canvas.addEventListener('touchend', () => (drawing = false));
  canvas.addEventListener('touchmove', (e) => { e.preventDefault(); scratchAt(e); });
}

function openDay(item, cardEl) {
  markDayOpened(item.day);
  cardEl.classList.add('opened');

  modalBadgeEl.textContent = `Día ${item.day} de diciembre`;
  modalTitleEl.textContent = item.title;

  if (item.type === 'game_lanterns') renderLanternGame(item);
  else if (item.type === 'memory') renderMemoryGame(item);
  else if (item.type === 'scratch') renderScratchCard(item);
  else renderMessageDay(item);

  modalEl.classList.remove('hidden');
}

async function init() {
  initSkyEffects();
  modalCloseEl.addEventListener('click', closeModal);
  modalEl.querySelector('.modal-backdrop').addEventListener('click', closeModal);

  const maxDay = getMaxUnlockedDay();
  statusBannerEl.textContent = DEBUG_MODE
    ? 'Modo prueba activo: todos los días desbloqueados'
    : maxDay > 0
      ? `Hoy puedes abrir hasta el día ${maxDay} de diciembre`
      : 'El calendario se desbloquea a partir del 1 de diciembre';

  const res = await fetch('data/days.json');
  const days = await res.json();
  const opened = getOpenedDays();

  days.forEach((item) => {
    const unlocked = item.day <= maxDay;
    const card = document.createElement('button');
    card.className = `day-card ${unlocked ? '' : 'locked'} ${opened.includes(item.day) ? 'opened' : ''}`;
    card.disabled = !unlocked;
    card.innerHTML = `
      <span class="day-number">${item.day}</span>
      <span class="day-icon">${unlocked ? item.icon : '🔒'}</span>
      <span class="day-label">${unlocked ? item.title : 'Espera a su día'}</span>
    `;
    if (unlocked) {
      card.addEventListener('click', () => openDay(item, card));
    }
    gridEl.appendChild(card);
  });
}

init();
