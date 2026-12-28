// ===== SUPABASE CLIENT =====
const cfg = window.APP_CONFIG || {};
const isConfigured =
  cfg.SUPABASE_URL &&
  cfg.SUPABASE_ANON_KEY &&
  !cfg.SUPABASE_URL.includes("DEIN-PROJEKT") &&
  !cfg.SUPABASE_ANON_KEY.includes("DEIN-PUBLISHABLE");

const sb = isConfigured && window.supabase
  ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY)
  : null;

// ===== CONSTANTS =====
const BRACKETS = {
  1: "Exhibition",
  2: "Battlecruiser",
  3: "Clash",
  4: "High-Power",
  5: "Unlimited"
};

const SESSION0_TOPICS = [
  { id: "proxies", label: "Proxies" },
  { id: "twoCard", label: "2-Card Combos" },
  { id: "infinites", label: "Infinite Combos" },
  { id: "extraTurns", label: "Multiple Extra Turns" },
  { id: "fastMana", label: "Fast Mana (GC)" },
  { id: "mld", label: "Mass Land Denial" },
  { id: "stax", label: "Heavy Stax" },
  { id: "tutors", label: "Tutors" }
];

const BRACKET_PRESETS = {
  1: {
    hint: "~9 turns setup · 0 Game Changers · Theme over power, 0–1 extra turn.",
    topics: { proxies: "discuss", twoCard: "no", infinites: "no", extraTurns: "no", fastMana: "no", mld: "no", stax: "no", tutors: "discuss" }
  },
  2: {
    hint: "~8 turns setup · 0 Game Changers · Low early pressure, telegraphed wins.",
    topics: { proxies: "discuss", twoCard: "no", infinites: "no", extraTurns: "no", fastMana: "no", mld: "no", stax: "no", tutors: "discuss" }
  },
  3: {
    hint: "~7 turns setup · 0–3 Game Changers (no Permanent Fast Mana) · 0–1 extra turn.",
    topics: { proxies: "discuss", twoCard: "no", infinites: "discuss", extraTurns: "no", fastMana: "no", mld: "no", stax: "no", tutors: "yes" }
  },
  4: {
    hint: "~5 turns setup · 0–6 Game Changers (up to 3 Permanent Fast Mana) · No MLD.",
    topics: { proxies: "discuss", twoCard: "yes", infinites: "yes", extraTurns: "yes", fastMana: "yes", mld: "no", stax: "discuss", tutors: "yes" }
  },
  5: {
    hint: "Any turn · No deck restrictions (cEDH & unrestricted high power).",
    topics: { proxies: "discuss", twoCard: "yes", infinites: "yes", extraTurns: "yes", fastMana: "yes", mld: "yes", stax: "yes", tutors: "yes" }
  }
};

// ===== LAYOUT DEFINITIONS (CLOCKWISE SEAT ORDER) =====
const LAYOUTS = {
  2: [
    { id: "2-facing", cols: 1, rows: 2, slots: [{ seat: 0, rot: 180 }, { seat: 1, rot: 0 }] },
    { id: "2-sides", cols: 2, rows: 1, slots: [{ seat: 0, rot: 90 }, { seat: 1, rot: -90 }] }
  ],
  3: [
    { id: "3-gap-tl", cols: 2, rows: 2, slots: [{ empty: true }, { seat: 0, rot: -90 }, { seat: 2, rot: 90 }, { seat: 1, rot: -90 }] },
    { id: "3-gap-tr", cols: 2, rows: 2, slots: [{ seat: 0, rot: 90 }, { empty: true }, { seat: 2, rot: 90 }, { seat: 1, rot: -90 }] },
    { id: "3-top-1", cols: 2, rows: 2, slots: [{ seat: 0, span: 2, rot: 180 }, { seat: 2, rot: 90 }, { seat: 1, rot: -90 }] },
    { id: "3-bottom-1", cols: 2, rows: 2, slots: [{ seat: 0, rot: 90 }, { seat: 1, rot: -90 }, { seat: 2, span: 2, rot: 0 }] }
  ],
  4: [
    { id: "4-sides", cols: 2, rows: 2, slots: [{ seat: 0, rot: 90 }, { seat: 1, rot: -90 }, { seat: 3, rot: 90 }, { seat: 2, rot: -90 }] },
    { id: "4-head-sides", cols: 2, rows: 3, slots: [{ seat: 0, span: 2, rot: 180 }, { seat: 3, rot: 90 }, { seat: 1, rot: -90 }, { seat: 2, span: 2, rot: 0 }] },
    { id: "4-grid", cols: 2, rows: 2, slots: [{ seat: 0, rot: 180 }, { seat: 1, rot: 180 }, { seat: 3, rot: 0 }, { seat: 2, rot: 0 }] }
  ],
  5: [
    { id: "5-bottom-1", cols: 2, rows: 3, slots: [{ seat: 0, rot: 90 }, { seat: 1, rot: -90 }, { seat: 4, rot: 90 }, { seat: 2, rot: -90 }, { seat: 3, span: 2, rot: 0 }] },
    { id: "5-top-1", cols: 2, rows: 3, slots: [{ seat: 0, span: 2, rot: 180 }, { seat: 4, rot: 90 }, { seat: 1, rot: -90 }, { seat: 3, rot: 90 }, { seat: 2, rot: -90 }] },
    { id: "5-gap-bl", cols: 2, rows: 3, slots: [{ seat: 0, rot: 90 }, { seat: 1, rot: -90 }, { seat: 4, rot: 90 }, { seat: 2, rot: -90 }, { empty: true }, { seat: 3, rot: -90 }] },
    { id: "5-gap-br", cols: 2, rows: 3, slots: [{ seat: 0, rot: 90 }, { seat: 1, rot: -90 }, { seat: 4, rot: 90 }, { seat: 2, rot: -90 }, { seat: 3, rot: 90 }, { empty: true }] }
  ],
  6: [
    { id: "6-sides", cols: 2, rows: 3, slots: [{ seat: 0, rot: 90 }, { seat: 1, rot: -90 }, { seat: 5, rot: 90 }, { seat: 2, rot: -90 }, { seat: 4, rot: 90 }, { seat: 3, rot: -90 }] },
    { id: "6-head-sides", cols: 2, rows: 4, slots: [{ seat: 0, span: 2, rot: 180 }, { seat: 5, rot: 90 }, { seat: 1, rot: -90 }, { seat: 4, rot: 90 }, { seat: 2, rot: -90 }, { seat: 3, span: 2, rot: 0 }] }
  ]
};

const PLAYER_THEMES = [
  { name: "Player 1", bg: "linear-gradient(135deg, #1e3a5f, #111827)", dot: "#3b82f6" },
  { name: "Player 2", bg: "linear-gradient(135deg, #5c1d24, #1c1014)", dot: "#ef4444" },
  { name: "Player 3", bg: "linear-gradient(135deg, #1b4332, #0d1f18)", dot: "#22c55e" },
  { name: "Player 4", bg: "linear-gradient(135deg, #4c1d6e, #1a1026)", dot: "#a855f7" },
  { name: "Player 5", bg: "linear-gradient(135deg, #6b4c14, #211808)", dot: "#eab308" },
  { name: "Player 6", bg: "linear-gradient(135deg, #164e63, #0b1f29)", dot: "#06b6d4" }
];

// ===== STATE =====
const state = {
  gameStatus: "idle", // "idle" | "running" | "finished"
  startingLife: 40,
  playerCount: 4,
  layoutId: "4-sides",
  players: [],
  activePlayerIndex: 0,
  activeCounterSeatId: null,
  turnNumber: 1,
  turnSeconds: 0,
  matchSeconds: 0,
  timerPaused: false,
  session0: {
    bracket: 3,
    topics: { ...BRACKET_PRESETS[3].topics },
    mulligan: "Free First London",
    notes: ""
  },
  settings: {
    showTurnCounter: false,
    showTurnTimer: false,
    showClock: false,
    linkCmdToLife: true,
    keepAwake: true
  },
  auth: {
    user: null,
    profile: null
  },
  db: {
    profiles: [],
    players: [],
    decks: [],
    matches: [],
    participants: []
  }
};

let wakeLock = null;
const deltaTimers = {};

// ===== DOM ELEMENTS =====
const boardEl = document.getElementById("board");
const menuModal = document.getElementById("menu-modal");
const gameoverModal = document.getElementById("gameover-modal");
const counterModal = document.getElementById("counter-modal");
const session0Modal = document.getElementById("session0-modal");
const rulesModalEl = document.getElementById("rules-modal");
const startGameBtn = document.getElementById("start-game-btn");
const session0Btn = document.getElementById("session0-btn");
const finishGameBtn = document.getElementById("finish-game-btn");
const hudPill = document.getElementById("hud-pill");
const hudTurn = document.getElementById("hud-turn");
const hudTimer = document.getElementById("hud-timer");
const hudPauseBtn = document.getElementById("hud-pause-btn");
const hudClock = document.getElementById("hud-clock");
const toastEl = document.getElementById("toast");

// ===== HELPERS =====
function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function isAdmin() {
  return state.auth.profile?.role === "admin";
}

function getMyPlayer() {
  if (!state.auth.user) return null;
  return state.db.players.find(p => p.user_id === state.auth.user.id) || null;
}

function canEditDeck(deck) {
  if (isAdmin()) return true;
  const myPlayer = getMyPlayer();
  return Boolean(myPlayer && deck.owner_id === myPlayer.id);
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.add("hidden"), 2500);
}

function formatDuration(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function isSeatEliminated(seat) {
  const maxCmd = Math.max(0, ...Object.values(seat.cmdDamage));
  return seat.life <= 0 || seat.poison >= 10 || maxCmd >= 21;
}

function calcWinrate(filterFn) {
  const rows = state.db.participants.filter(filterFn);
  const total = rows.length;
  if (!total) return { total: 0, wins: 0, pct: 0, label: "No games logged" };
  const wins = rows.filter(r => r.is_winner).length;
  const pct = Math.round((wins / total) * 100);
  return { total, wins, pct, label: `${pct}% · ${wins} of ${total} won` };
}

async function fetchScryfallArt(commanderName) {
  if (!commanderName) return null;
  const queryName = commanderName.split(/\/\/|&/)[0].trim();
  try {
    const res = await fetch(`https://api.scryfall.com/cards/named?fuzzy=${encodeURIComponent(queryName)}`);
    if (!res.ok) return null;
    const card = await res.json();
    return card.image_uris?.art_crop || card.card_faces?.[0]?.image_uris?.art_crop || null;
  } catch {
    return null;
  }
}

// ===== SESSION 0 =====
function applyBracketPreset(bracketNum) {
  state.session0.bracket = bracketNum;
  const preset = BRACKET_PRESETS[bracketNum];
  if (preset) {
    state.session0.topics = { ...preset.topics };
  }
}

function openSession0() {
  menuModal.classList.add("hidden");
  renderSession0();
  session0Modal.classList.remove("hidden");
}

function renderSession0() {
  const bracketGrid = document.getElementById("s0-bracket-grid");
  if (bracketGrid) {
    bracketGrid.innerHTML = Object.entries(BRACKETS)
      .map(([num, name]) => {
        const active = Number(num) === state.session0.bracket ? "active" : "";
        return `
          <button class="s0-bracket-btn ${active}" data-s0-bracket="${num}">
            <strong>B${num}</strong>
            <span>${esc(name)}</span>
          </button>
        `;
      })
      .join("");

    bracketGrid.querySelectorAll("[data-s0-bracket]").forEach(btn => {
      btn.addEventListener("click", () => {
        applyBracketPreset(Number(btn.dataset.s0Bracket));
        renderSession0();
      });
    });
  }

  const hintEl = document.getElementById("s0-bracket-hint");
  if (hintEl) {
    hintEl.textContent = BRACKET_PRESETS[state.session0.bracket]?.hint || "";
  }

  const topicsGrid = document.getElementById("s0-topics-grid");
  if (topicsGrid) {
    const statusIcons = { discuss: "💬", yes: "✓", no: "✕" };
    topicsGrid.innerHTML = SESSION0_TOPICS.map(t => {
      const st = state.session0.topics[t.id] || "discuss";
      return `
        <button class="s0-topic-chip ${st}" data-s0-topic="${t.id}">
          <span>${esc(t.label)}</span>
          <span>${statusIcons[st]}</span>
        </button>
      `;
    }).join("");

    topicsGrid.querySelectorAll("[data-s0-topic]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.s0Topic;
        const order = ["discuss", "yes", "no"];
        const current = state.session0.topics[id] || "discuss";
        state.session0.topics[id] = order[(order.indexOf(current) + 1) % order.length];
        renderSession0();
      });
    });
  }

  const mulliganEl = document.getElementById("s0-mulligan-select");
  const notesEl = document.getElementById("s0-notes-input");
  const startEl = document.getElementById("s0-start-btn");
  if (mulliganEl) mulliganEl.value = state.session0.mulligan;
  if (notesEl) notesEl.value = state.session0.notes;
  if (startEl) startEl.classList.toggle("hidden", state.gameStatus !== "idle");
}

document.getElementById("s0-mulligan-select").addEventListener("change", (e) => {
  state.session0.mulligan = e.target.value;
});
document.getElementById("s0-notes-input").addEventListener("input", (e) => {
  state.session0.notes = e.target.value;
});
session0Btn.addEventListener("click", openSession0);
document.getElementById("open-session0-menu-btn").addEventListener("click", openSession0);
document.getElementById("close-session0-btn").addEventListener("click", () => session0Modal.classList.add("hidden"));
document.getElementById("s0-done-btn").addEventListener("click", () => session0Modal.classList.add("hidden"));
document.getElementById("s0-start-btn").addEventListener("click", () => {
  session0Modal.classList.add("hidden");
  startGame();
});

// ===== GAME LIFECYCLE =====
function initSeats(preserveAssignments = false) {
  const prev = state.players;
  state.players = Array.from({ length: state.playerCount }, (_, i) => {
    const old = preserveAssignments ? prev[i] : null;
    return {
      id: i,
      defaultName: PLAYER_THEMES[i].name,
      bg: PLAYER_THEMES[i].bg,
      dot: PLAYER_THEMES[i].dot,
      assignedPlayerId: old?.assignedPlayerId || "",
      assignedDeckId: old?.assignedDeckId || "",
      life: state.startingLife,
      poison: 0,
      cmdDamage: {},
      delta: 0
    };
  });
  state.gameStatus = "idle";
  state.activeCounterSeatId = null;
  state.turnNumber = 1;
  state.turnSeconds = 0;
  state.matchSeconds = 0;
  state.timerPaused = false;
  state.activePlayerIndex = 0;
  gameoverModal.classList.add("hidden");
  counterModal.classList.add("hidden");
  updateGameStatusUI();
}

function startGame() {
  state.gameStatus = "running";
  state.turnNumber = 1;
  state.turnSeconds = 0;
  state.matchSeconds = 0;
  state.timerPaused = false;
  updateGameStatusUI();
  renderBoard();
  showToast("Game started!");
}

function updateGameStatusUI() {
  const isIdle = state.gameStatus === "idle";
  const isRunning = state.gameStatus === "running";
  startGameBtn.classList.toggle("hidden", !isIdle);
  session0Btn.classList.toggle("hidden", !isIdle);
  finishGameBtn.classList.toggle("hidden", !isRunning);
  boardEl.classList.toggle("game-idle", isIdle);
  updateHud();
}

function checkAutoFinish() {
  if (state.gameStatus !== "running" || state.playerCount < 2) return;
  const alive = state.players.filter(s => !isSeatEliminated(s));
  if (alive.length <= 1) {
    openGameOverModal(alive.length === 1 ? alive[0].id : null);
  }
}

function openGameOverModal(suggestedWinnerSeatId) {
  state.gameStatus = "finished";
  state.timerPaused = true;
  updateGameStatusUI();

  const select = document.getElementById("gameover-winner-select");
  select.innerHTML = [
    `<option value="">Draw / No Winner</option>`,
    ...state.players.map(s => {
      const { name, deckSub } = getSeatDisplay(s);
      const label = deckSub ? `${name} (${deckSub})` : name;
      return `<option value="${s.id}" ${s.id === suggestedWinnerSeatId ? "selected" : ""}>${esc(label)}</option>`;
    })
  ].join("");

  updateGameOverBanner();
  menuModal.classList.add("hidden");
  counterModal.classList.add("hidden");
  gameoverModal.classList.remove("hidden");
}

function updateGameOverBanner() {
  const val = document.getElementById("gameover-winner-select").value;
  const winnerNameEl = document.getElementById("gameover-winner-name");
  if (val === "") {
    winnerNameEl.textContent = "Draw";
  } else {
    const seat = state.players[Number(val)];
    const { name, deckSub } = getSeatDisplay(seat);
    winnerNameEl.textContent = deckSub ? `${name} — ${deckSub}` : name;
  }
  document.getElementById("gameover-meta").textContent =
    `Turn ${state.turnNumber} · Duration ${formatDuration(state.matchSeconds)}`;
}

function getSeatDisplay(seat) {
  const dbPlayer = state.db.players.find(p => p.id === seat.assignedPlayerId);
  const dbDeck = state.db.decks.find(d => d.id === seat.assignedDeckId);
  const name = dbPlayer ? dbPlayer.name : seat.defaultName;
  let deckSub = "";
  if (dbDeck) {
    const label = dbDeck.commander || dbDeck.name;
    const bracket = dbDeck.bracket ? ` · B${dbDeck.bracket}` : "";
    deckSub = `${label}${bracket}`;
  }
  return { name, deckSub, artworkUrl: dbDeck?.artwork_url || null };
}

function getCurrentLayout() {
  const options = LAYOUTS[state.playerCount];
  return options.find(l => l.id === state.layoutId) || options[0];
}

// ===== FULLSCREEN SPATIAL COUNTERS OVERLAY =====
const counterDeltaTimers = {};

function openCounterModal(seatId) {
  if (state.gameStatus === "idle") {
    showToast("Tap Start Game to begin");
    return;
  }
  state.activeCounterSeatId = seatId;
  renderCounterModal();
  counterModal.classList.remove("hidden");
}

function closeCounterModal() {
  state.activeCounterSeatId = null;
  counterModal.classList.add("hidden");
  renderBoard();
  checkAutoFinish();
}

function updateCounterHeader() {
  if (state.activeCounterSeatId === null) return;
  const target = state.players[state.activeCounterSeatId];
  if (!target) return;
  const { name } = getSeatDisplay(target);
  document.getElementById("counter-modal-dot").style.background = target.dot;
  document.getElementById("counter-modal-title").textContent = `${name} · ${target.life} ♥`;
}

function renderCounterModal() {
  if (state.activeCounterSeatId === null) return;
  const target = state.players[state.activeCounterSeatId];
  if (!target) return;

  updateCounterHeader();

  const layout = getCurrentLayout();
  const cBoard = document.getElementById("counter-board");
  cBoard.style.gridTemplateColumns = `repeat(${layout.cols}, 1fr)`;
  cBoard.style.gridTemplateRows = `repeat(${layout.rows}, 1fr)`;
  cBoard.innerHTML = "";

  layout.slots.forEach((slot) => {
    if (slot.empty) {
      const emptyEl = document.createElement("div");
      emptyEl.className = "empty-tile";
      if (slot.span) emptyEl.style.gridColumn = `span ${slot.span}`;
      cBoard.appendChild(emptyEl);
      return;
    }

    const idx = slot.seat;
    const seat = state.players[idx];
    if (!seat) return;

    const isSelf = seat.id === target.id;
    const { name, deckSub, artworkUrl } = getSeatDisplay(seat);
    const rot = slot.rot ?? 0;

    const val = isSelf ? target.poison : (target.cmdDamage[seat.id] || 0);
    const isLethal = isSelf ? val >= 10 : val >= 21;
    const key = isSelf ? "poison" : `cmd-${seat.id}`;

    const tile = document.createElement("section");
    tile.id = `ctile-${key}`;
    tile.className = `player-tile${isSelf ? " counter-tile-self" : ""}${isLethal ? " counter-tile-lethal" : ""}`;
    tile.dataset.rot = rot;

    const bgStyle = artworkUrl
      ? `linear-gradient(rgba(11, 13, 18, 0.56), rgba(11, 13, 18, 0.72)), url("${artworkUrl}") center/cover no-repeat`
      : seat.bg;
    tile.style.setProperty("--tile-bg", bgStyle);
    if (slot.span) tile.style.gridColumn = `span ${slot.span}`;

    tile.innerHTML = `
      <div class="tile-inner">
        <div class="tap-zones">
          <div class="tap-zone minus" data-ckey="${key}" data-cself="${isSelf ? "1" : "0"}" data-csource="${seat.id}" data-dir="-1">−</div>
          <div class="tap-zone plus" data-ckey="${key}" data-cself="${isSelf ? "1" : "0"}" data-csource="${seat.id}" data-dir="1">+</div>
        </div>

        <div class="tile-header">
          <div class="player-identity">
            <span class="player-name">${esc(name)}</span>
            ${deckSub ? `<span class="player-deck-sub">${esc(deckSub)}</span>` : ""}
          </div>
        </div>

        <div class="life-display">
          <div class="life-delta" id="cdelta-${key}"></div>
          <div class="life-total" id="cval-${key}">${val}</div>
        </div>

        <div class="tile-footer">
          <span class="counter-role-badge">
            ${isSelf ? "☠ Poison · Lethal at 10" : "⚔ Commander Dmg · 21"}
          </span>
        </div>
      </div>
    `;

    cBoard.appendChild(tile);
  });

  attachCounterTileEvents(cBoard);
}

function attachCounterTileEvents(cBoard) {
  cBoard.querySelectorAll(".tap-zone").forEach(zone => {
    const isSelf = zone.dataset.cself === "1";
    const sourceId = Number(zone.dataset.csource);
    const key = zone.dataset.ckey;
    const dir = Number(zone.dataset.dir);
    let pressTimer = null;
    let longPressed = false;

    const apply = (step) => adjustCounterValue(isSelf, sourceId, key, step);

    const startPress = (e) => {
      e.preventDefault();
      longPressed = false;
      pressTimer = setTimeout(() => {
        longPressed = true;
        apply(dir * 5);
        pressTimer = setInterval(() => apply(dir * 5), 350);
      }, 450);
    };

    const endPress = () => {
      if (pressTimer) {
        clearTimeout(pressTimer);
        clearInterval(pressTimer);
        pressTimer = null;
      }
      if (!longPressed) apply(dir);
    };

    const cancelPress = () => {
      if (pressTimer) {
        clearTimeout(pressTimer);
        clearInterval(pressTimer);
        pressTimer = null;
      }
      longPressed = true;
    };

    zone.addEventListener("pointerdown", startPress);
    zone.addEventListener("pointerup", endPress);
    zone.addEventListener("pointerleave", cancelPress);
    zone.addEventListener("pointercancel", cancelPress);
  });
}

function adjustCounterValue(isSelf, sourceId, key, step) {
  if (state.activeCounterSeatId === null) return;
  const target = state.players[state.activeCounterSeatId];
  if (!target) return;

  let next = 0;
  let diff = 0;

  if (isSelf) {
    const prev = target.poison;
    next = Math.max(0, prev + step);
    diff = next - prev;
    target.poison = next;
  } else {
    const prev = target.cmdDamage[sourceId] || 0;
    next = Math.max(0, prev + step);
    diff = next - prev;
    if (diff !== 0) {
      target.cmdDamage[sourceId] = next;
      if (state.settings.linkCmdToLife) {
        target.life -= diff;
        updateCounterHeader();
      }
    }
  }

  if (diff === 0) return;

  const valEl = document.getElementById(`cval-${key}`);
  const deltaEl = document.getElementById(`cdelta-${key}`);
  const tileEl = document.getElementById(`ctile-${key}`);

  if (valEl) valEl.textContent = next;
  if (tileEl) tileEl.classList.toggle("counter-tile-lethal", isSelf ? next >= 10 : next >= 21);

  if (deltaEl) {
    const prevDelta = Number(deltaEl.dataset.acc || 0) + diff;
    deltaEl.dataset.acc = prevDelta;
    deltaEl.textContent = prevDelta > 0 ? `+${prevDelta}` : `${prevDelta}`;
    deltaEl.className = `life-delta visible ${prevDelta >= 0 ? "neg" : "pos"}`;

    clearTimeout(counterDeltaTimers[key]);
    counterDeltaTimers[key] = setTimeout(() => {
      deltaEl.dataset.acc = "0";
      deltaEl.classList.remove("visible");
    }, 1300);
  }
}

document.getElementById("counter-modal-done-btn").addEventListener("click", closeCounterModal);

// ===== RENDER BOARD =====
function renderBoard() {
  const layout = getCurrentLayout();
  state.layoutId = layout.id;
  boardEl.style.gridTemplateColumns = `repeat(${layout.cols}, 1fr)`;
  boardEl.style.gridTemplateRows = `repeat(${layout.rows}, 1fr)`;
  boardEl.innerHTML = "";

  layout.slots.forEach((slot) => {
    if (slot.empty) {
      const emptyEl = document.createElement("div");
      emptyEl.className = "empty-tile";
      if (slot.span) emptyEl.style.gridColumn = `span ${slot.span}`;
      boardEl.appendChild(emptyEl);
      return;
    }

    const idx = slot.seat;
    const seat = state.players[idx];
    if (!seat) return;

    const { name, deckSub, artworkUrl } = getSeatDisplay(seat);
    const rot = slot.rot ?? 0;
    const maxCmd = Math.max(0, ...Object.values(seat.cmdDamage));
    const eliminated = isSeatEliminated(seat);
    const showTurn = state.gameStatus === "running" && (state.settings.showTurnCounter || state.settings.showTurnTimer);
    const isActive = showTurn && state.activePlayerIndex === idx && !eliminated;

    const tile = document.createElement("section");
    tile.className = `player-tile${isActive ? " active-turn" : ""}${eliminated ? " eliminated" : ""}`;
    tile.dataset.rot = rot;

    const bgStyle = artworkUrl
      ? `linear-gradient(rgba(11, 13, 18, 0.52), rgba(11, 13, 18, 0.68)), url("${artworkUrl}") center/cover no-repeat`
      : seat.bg;
    tile.style.setProperty("--tile-bg", bgStyle);
    if (slot.span) tile.style.gridColumn = `span ${slot.span}`;

    const totalCmdTaken = Object.values(seat.cmdDamage).reduce((a, b) => a + b, 0);
    const isCounterLethal = seat.poison >= 10 || maxCmd >= 21;

    tile.innerHTML = `
      <div class="tile-inner">
        <div class="tap-zones">
          <div class="tap-zone minus" data-id="${seat.id}" data-dir="-1">−</div>
          <div class="tap-zone plus" data-id="${seat.id}" data-dir="1">+</div>
        </div>

        <div class="tile-header">
          <div class="player-identity">
            <span class="player-name">${esc(name)}</span>
            ${deckSub ? `<span class="player-deck-sub">${esc(deckSub)}</span>` : ""}
          </div>
          ${isActive ? `<button class="end-turn-btn" data-action="next-turn">End Turn ➔</button>` : ""}
        </div>

        <div class="life-display">
          <div class="life-delta" id="delta-${seat.id}"></div>
          <div class="life-total" id="life-${seat.id}">${seat.life}</div>
        </div>

        <div class="tile-footer">
          <div class="pill-group">
            <button class="stat-pill ${isCounterLethal ? "lethal" : ""}" data-open-counters="${seat.id}">
              ☠ ${seat.poison} <span class="pill-sep">·</span> ⚔ ${totalCmdTaken}
            </button>
          </div>
        </div>
      </div>
    `;

    boardEl.appendChild(tile);
  });

  attachTileEvents();
  updateHud();
}

// ===== TILE INTERACTIONS =====
function attachTileEvents() {
  boardEl.querySelectorAll(".tap-zone").forEach(zone => {
    const seatId = Number(zone.dataset.id);
    const dir = Number(zone.dataset.dir);
    let pressTimer = null;
    let longPressed = false;

    const startPress = (e) => {
      e.preventDefault();
      if (state.gameStatus === "idle") {
        showToast("Tap Start Game to begin");
        return;
      }
      if (state.gameStatus === "finished") return;

      longPressed = false;
      pressTimer = setTimeout(() => {
        longPressed = true;
        changeLife(seatId, dir * 5);
        pressTimer = setInterval(() => changeLife(seatId, dir * 5), 350);
      }, 450);
    };

    const endPress = () => {
      if (state.gameStatus !== "running") return;
      if (pressTimer) {
        clearTimeout(pressTimer);
        clearInterval(pressTimer);
        pressTimer = null;
      }
      if (!longPressed) changeLife(seatId, dir);
    };

    const cancelPress = () => {
      if (pressTimer) {
        clearTimeout(pressTimer);
        clearInterval(pressTimer);
        pressTimer = null;
      }
      longPressed = true;
    };

    zone.addEventListener("pointerdown", startPress);
    zone.addEventListener("pointerup", endPress);
    zone.addEventListener("pointerleave", cancelPress);
    zone.addEventListener("pointercancel", cancelPress);
  });

  boardEl.querySelectorAll("[data-open-counters]").forEach(btn => {
    btn.addEventListener("click", () => openCounterModal(Number(btn.dataset.openCounters)));
  });

  boardEl.querySelectorAll('[data-action="next-turn"]').forEach(btn => {
    btn.addEventListener("click", () => {
      let nextIdx = state.activePlayerIndex;
      for (let i = 0; i < state.playerCount; i++) {
        nextIdx = (nextIdx + 1) % state.playerCount;
        if (nextIdx === 0) state.turnNumber += 1;
        if (!isSeatEliminated(state.players[nextIdx])) break;
      }
      state.activePlayerIndex = nextIdx;
      state.turnSeconds = 0;
      state.timerPaused = false;
      renderBoard();
    });
  });
}

function changeLife(seatId, amount) {
  const seat = state.players[seatId];
  seat.life += amount;
  seat.delta += amount;

  const lifeEl = document.getElementById(`life-${seatId}`);
  const deltaEl = document.getElementById(`delta-${seatId}`);
  if (lifeEl) lifeEl.textContent = seat.life;

  if (deltaEl) {
    deltaEl.textContent = seat.delta > 0 ? `+${seat.delta}` : `${seat.delta}`;
    deltaEl.className = `life-delta visible ${seat.delta >= 0 ? "pos" : "neg"}`;
  }

  clearTimeout(deltaTimers[seatId]);
  deltaTimers[seatId] = setTimeout(() => {
    seat.delta = 0;
    if (deltaEl) deltaEl.classList.remove("visible");
    const tile = lifeEl?.closest(".player-tile");
    if (tile) tile.classList.toggle("eliminated", isSeatEliminated(seat));
    checkAutoFinish();
  }, 1500);
}

// ===== HUD, TIMERS & PAUSE =====
function updateHud() {
  const { showTurnCounter, showTurnTimer, showClock } = state.settings;
  const isRunning = state.gameStatus === "running";
  const showTurnEl = isRunning && showTurnCounter;
  const showTimerEl = isRunning && showTurnTimer;
  const anyVisible = showTurnEl || showTimerEl || showClock;

  hudPill.classList.toggle("hidden", !anyVisible);
  hudTurn.classList.toggle("hidden", !showTurnEl);
  hudTimer.classList.toggle("hidden", !showTimerEl);
  hudPauseBtn.classList.toggle("hidden", !showTimerEl);
  hudClock.classList.toggle("hidden", !showClock);

  hudTurn.textContent = `T${state.turnNumber}`;
  hudTimer.textContent = formatDuration(state.turnSeconds);
  hudTimer.classList.toggle("paused", state.timerPaused);
  hudPauseBtn.textContent = state.timerPaused ? "▶" : "⏸";
  hudPauseBtn.classList.toggle("paused", state.timerPaused);

  const now = new Date();
  hudClock.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

hudPauseBtn.addEventListener("click", () => {
  state.timerPaused = !state.timerPaused;
  updateHud();
});

setInterval(() => {
  const modalOpen =
    !menuModal.classList.contains("hidden") ||
    !gameoverModal.classList.contains("hidden") ||
    !session0Modal.classList.contains("hidden") ||
    (rulesModalEl && !rulesModalEl.classList.contains("hidden"));
  if (state.gameStatus === "running" && !state.timerPaused && !modalOpen) {
    state.matchSeconds += 1;
    if (state.settings.showTurnTimer) {
      state.turnSeconds += 1;
    }
  }
  updateHud();
}, 1000);

// ===== AUTH & DATABASE SYNC =====
async function refreshSession() {
  if (!sb) {
    renderAuthUI();
    return;
  }
  const { data: { session } } = await sb.auth.getSession();
  state.auth.user = session?.user || null;

  if (state.auth.user) {
    const { data: profile } = await sb
      .from("profiles")
      .select("*")
      .eq("id", state.auth.user.id)
      .single();
    state.auth.profile = profile || null;
    await loadDatabaseData();
  } else {
    state.auth.profile = null;
    state.db = { profiles: [], players: [], decks: [], matches: [], participants: [] };
    state.players.forEach(s => {
      s.assignedPlayerId = "";
      s.assignedDeckId = "";
    });
  }

  renderAuthUI();
  renderBoard();
}

async function loadDatabaseData() {
  if (!sb || !state.auth.user) return;

  const [playersRes, decksRes, matchesRes, partRes] = await Promise.all([
    sb.from("players").select("*").order("name"),
    sb.from("decks").select("*").order("name"),
    sb.from("matches").select("*").order("played_at", { ascending: false }).limit(50),
    sb.from("match_participants").select("*")
  ]);

  state.db.players = playersRes.data || [];
  state.db.decks = decksRes.data || [];
  state.db.matches = matchesRes.data || [];
  state.db.participants = partRes.data || [];

  if (isAdmin()) {
    const profilesRes = await sb.from("profiles").select("*").order("display_name");
    state.db.profiles = profilesRes.data || [];
  } else {
    state.db.profiles = [];
  }

  renderSeatAssignments();
  renderPlayersTab();
  renderDecksTab();
  renderHistoryTab();
}

function renderAuthUI() {
  const loggedIn = Boolean(state.auth.user);
  const admin = isAdmin();

  const badge = document.getElementById("role-badge");
  badge.textContent = !loggedIn ? "Guest" : admin ? "Admin" : "User";
  badge.className = `role-badge ${!loggedIn ? "" : admin ? "admin" : "user"}`;

  document.querySelectorAll(".auth-only").forEach(el => el.classList.toggle("hidden", !loggedIn));
  document.querySelectorAll(".admin-only").forEach(el => el.classList.toggle("hidden", !admin));

  document.getElementById("account-guest-view").classList.toggle("hidden", loggedIn);
  document.getElementById("account-user-view").classList.toggle("hidden", !loggedIn);

  if (loggedIn) {
    document.getElementById("account-email").textContent = state.auth.user.email || "";
    document.getElementById("account-name").textContent = state.auth.profile?.display_name || "—";
    document.getElementById("account-role").textContent = admin ? "Admin" : "User";
    const myPlayer = getMyPlayer();
    document.getElementById("account-linked-player").textContent = myPlayer ? myPlayer.name : "Not linked yet";
  } else {
    switchTab("game");
  }
}

// ===== SEAT ASSIGNMENTS =====
function renderSeatAssignments() {
  const container = document.getElementById("seat-assignment-list");
  if (!state.auth.user) {
    container.innerHTML = "";
    return;
  }

  container.innerHTML = state.players.map((seat, idx) => {
    const playerOptions = [
      `<option value="">Guest (${seat.defaultName})</option>`,
      ...state.db.players.map(p =>
        `<option value="${p.id}" ${seat.assignedPlayerId === p.id ? "selected" : ""}>${esc(p.name)}</option>`
      )
    ].join("");

    const ownDecks = state.db.decks.filter(d => d.owner_id === seat.assignedPlayerId);
    const otherDecks = state.db.decks.filter(d => d.owner_id !== seat.assignedPlayerId);

    const formatDeckOpt = (d) => {
      const owner = state.db.players.find(p => p.id === d.owner_id)?.name || "";
      const b = d.bracket ? ` [B${d.bracket}]` : "";
      const sel = seat.assignedDeckId === d.id ? "selected" : "";
      return `<option value="${d.id}" ${sel}>${esc(d.name)}${b}${owner ? ` (${esc(owner)})` : ""}</option>`;
    };

    let deckOptions = `<option value="">No Deck Selected</option>`;
    if (ownDecks.length) {
      deckOptions += `<optgroup label="Player's Decks">${ownDecks.map(formatDeckOpt).join("")}</optgroup>`;
    }
    if (otherDecks.length) {
      deckOptions += `<optgroup label="Other Decks">${otherDecks.map(formatDeckOpt).join("")}</optgroup>`;
    }

    return `
      <div class="seat-card">
        <div class="seat-card-head">
          <span class="color-dot" style="background: ${seat.dot}"></span>
          <span>Seat ${idx + 1}</span>
        </div>
        <div class="form-row-2">
          <select class="input" data-seat-player="${idx}">${playerOptions}</select>
          <select class="input" data-seat-deck="${idx}">${deckOptions}</select>
        </div>
      </div>
    `;
  }).join("");

  container.querySelectorAll("[data-seat-player]").forEach(sel => {
    sel.addEventListener("change", () => {
      const idx = Number(sel.dataset.seatPlayer);
      state.players[idx].assignedPlayerId = sel.value;
      const currentDeck = state.db.decks.find(d => d.id === state.players[idx].assignedDeckId);
      if (currentDeck && currentDeck.owner_id !== sel.value) {
        state.players[idx].assignedDeckId = "";
      }
      renderSeatAssignments();
      renderBoard();
    });
  });

  container.querySelectorAll("[data-seat-deck]").forEach(sel => {
    sel.addEventListener("change", () => {
      const idx = Number(sel.dataset.seatDeck);
      state.players[idx].assignedDeckId = sel.value;
      renderBoard();
    });
  });
}

// ===== PLAYERS TAB =====
function renderPlayersTab() {
  const userSelect = document.getElementById("player-user-select");
  if (isAdmin()) {
    const linkedIds = new Set(state.db.players.map(p => p.user_id).filter(Boolean));
    userSelect.innerHTML = [
      `<option value="">No linked login account</option>`,
      ...state.db.profiles
        .filter(pr => !linkedIds.has(pr.id))
        .map(pr => `<option value="${pr.id}">${esc(pr.display_name || pr.email)} (${esc(pr.email)})</option>`)
    ].join("");
  }

  const list = document.getElementById("players-list");
  if (!state.db.players.length) {
    list.innerHTML = `<p class="helper-text">No players added yet.</p>`;
    return;
  }

  list.innerHTML = state.db.players.map(p => {
    const deckCount = state.db.decks.filter(d => d.owner_id === p.id).length;
    const stats = calcWinrate(r => r.player_id === p.id);

    return `
      <div class="list-item">
        <div class="item-main">
          <span class="item-title">${esc(p.name)}</span>
          <span class="item-sub">${deckCount} deck${deckCount === 1 ? "" : "s"}</span>
          <span class="winrate-badge ${stats.total ? "" : "empty"}">${stats.label}</span>
        </div>
        ${isAdmin() ? `
          <div class="item-actions">
            <button class="small-btn danger" data-delete-player="${p.id}">Delete</button>
          </div>
        ` : ""}
      </div>
    `;
  }).join("");

  list.querySelectorAll("[data-delete-player]").forEach(btn => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this player and all of their decks?")) return;
      const { error } = await sb.from("players").delete().eq("id", btn.dataset.deletePlayer);
      if (error) return showToast(error.message);
      await loadDatabaseData();
      renderBoard();
      showToast("Player deleted");
    });
  });
}

document.getElementById("player-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("player-name-input").value.trim();
  const userId = document.getElementById("player-user-select").value || null;
  if (!name) return;

  const { error } = await sb.from("players").insert({ name, user_id: userId });
  if (error) return showToast(error.message);

  e.target.reset();
  await loadDatabaseData();
  showToast(`Player "${name}" added`);
});

// ===== DECKS TAB =====
function renderDecksTab() {
  const deckForm = document.getElementById("deck-form");
  const ownerSelect = document.getElementById("deck-owner-select");
  const filterSelect = document.getElementById("deck-filter-owner");
  const myPlayer = getMyPlayer();
  const canCreate = isAdmin() || Boolean(myPlayer);

  deckForm.classList.toggle("hidden", !canCreate);

  if (isAdmin()) {
    ownerSelect.innerHTML = state.db.players.length
      ? state.db.players.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join("")
      : `<option value="">Create a player first</option>`;
    ownerSelect.disabled = !state.db.players.length;
  } else if (myPlayer) {
    ownerSelect.innerHTML = `<option value="${myPlayer.id}">${esc(myPlayer.name)}</option>`;
    ownerSelect.disabled = true;
  }

  const prevFilter = filterSelect.value || "all";
  filterSelect.innerHTML = [
    `<option value="all">All Owners</option>`,
    ...state.db.players.map(p => `<option value="${p.id}">${esc(p.name)}</option>`)
  ].join("");
  filterSelect.value = state.db.players.some(p => p.id === prevFilter) ? prevFilter : "all";

  renderDeckList();
}

function renderDeckList() {
  const list = document.getElementById("decks-list");
  const filterOwner = document.getElementById("deck-filter-owner").value;
  const filtered = filterOwner === "all"
    ? state.db.decks
    : state.db.decks.filter(d => d.owner_id === filterOwner);

  if (!filtered.length) {
    list.innerHTML = `<p class="helper-text">No decks found.</p>`;
    return;
  }

  list.innerHTML = filtered.map(d => {
    const owner = state.db.players.find(p => p.id === d.owner_id)?.name || "Unknown";
    const bracketLabel = d.bracket ? `B${d.bracket} (${BRACKETS[d.bracket] || ""})` : null;
    const meta = [owner, d.format, bracketLabel].filter(Boolean).join(" · ");
    const archLink = d.archidekt_url
      ? ` · <a href="${esc(d.archidekt_url)}" target="_blank" rel="noopener">Archidekt ↗</a>`
      : "";
    const stats = calcWinrate(r => r.deck_id === d.id);

    return `
      <div class="list-item">
        ${d.artwork_url ? `<img class="deck-thumb" src="${esc(d.artwork_url)}" alt="" loading="lazy" />` : ""}
        <div class="item-main">
          <span class="item-title">${esc(d.name)}</span>
          ${d.commander ? `<span class="item-sub">${esc(d.commander)}</span>` : ""}
          <span class="item-sub">${esc(meta)}${archLink}</span>
          <span class="winrate-badge ${stats.total ? "" : "empty"}">${stats.label}</span>
        </div>
        ${canEditDeck(d) ? `
          <div class="item-actions">
            <button class="small-btn" data-edit-deck="${d.id}">Edit</button>
            <button class="small-btn danger" data-delete-deck="${d.id}">Del</button>
          </div>
        ` : ""}
      </div>
    `;
  }).join("");

  list.querySelectorAll("[data-edit-deck]").forEach(btn => {
    btn.addEventListener("click", () => startEditDeck(btn.dataset.editDeck));
  });

  list.querySelectorAll("[data-delete-deck]").forEach(btn => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this deck?")) return;
      const { error } = await sb.from("decks").delete().eq("id", btn.dataset.deleteDeck);
      if (error) return showToast(error.message);
      await loadDatabaseData();
      renderBoard();
      showToast("Deck deleted");
    });
  });
}

function startEditDeck(deckId) {
  const deck = state.db.decks.find(d => d.id === deckId);
  if (!deck) return;
  document.getElementById("deck-edit-id").value = deck.id;
  document.getElementById("deck-name-input").value = deck.name || "";
  document.getElementById("deck-commander-input").value = deck.commander || "";
  document.getElementById("deck-owner-select").value = deck.owner_id;
  document.getElementById("deck-format-select").value = deck.format || "Commander";
  document.getElementById("deck-bracket-select").value = deck.bracket || "";
  document.getElementById("deck-archidekt-input").value = deck.archidekt_url || "";
  document.getElementById("deck-form-title").textContent = "Edit Deck";
  document.getElementById("deck-submit-btn").textContent = "Update Deck";
  document.getElementById("deck-cancel-edit").classList.remove("hidden");
}

function resetDeckForm() {
  document.getElementById("deck-form").reset();
  document.getElementById("deck-edit-id").value = "";
  document.getElementById("deck-form-title").textContent = "Add Deck";
  document.getElementById("deck-submit-btn").textContent = "Save Deck";
  document.getElementById("deck-cancel-edit").classList.add("hidden");
}

document.getElementById("deck-cancel-edit").addEventListener("click", resetDeckForm);
document.getElementById("deck-filter-owner").addEventListener("change", renderDeckList);

document.getElementById("deck-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const editId = document.getElementById("deck-edit-id").value;
  const commander = document.getElementById("deck-commander-input").value.trim() || null;
  const existing = editId ? state.db.decks.find(d => d.id === editId) : null;

  let artworkUrl = existing?.artwork_url || null;
  if (commander && (!artworkUrl || existing?.commander !== commander)) {
    const fetched = await fetchScryfallArt(commander);
    if (fetched) artworkUrl = fetched;
  }

  const payload = {
    name: document.getElementById("deck-name-input").value.trim(),
    commander,
    owner_id: document.getElementById("deck-owner-select").value,
    format: document.getElementById("deck-format-select").value,
    bracket: document.getElementById("deck-bracket-select").value
      ? Number(document.getElementById("deck-bracket-select").value)
      : null,
    archidekt_url: document.getElementById("deck-archidekt-input").value.trim() || null,
    artwork_url: artworkUrl
  };

  if (!payload.name || !payload.owner_id) return;

  const res = editId
    ? await sb.from("decks").update(payload).eq("id", editId)
    : await sb.from("decks").insert(payload);

  if (res.error) return showToast(res.error.message);

  resetDeckForm();
  await loadDatabaseData();
  renderBoard();
  showToast(editId ? "Deck updated" : "Deck saved");
});

// ===== HISTORY TAB =====
function renderHistoryTab() {
  const list = document.getElementById("history-list");
  if (!state.db.matches.length) {
    list.innerHTML = `<p class="helper-text">No matches logged yet.</p>`;
    return;
  }

  list.innerHTML = state.db.matches.map(m => {
    const parts = state.db.participants.filter(p => p.match_id === m.id);
    const winnerPart = parts.find(p => p.is_winner);
    const winnerPlayer = state.db.players.find(p => p.id === (m.winner_player_id || winnerPart?.player_id));
    const winnerDeck = state.db.decks.find(d => d.id === (m.winner_deck_id || winnerPart?.deck_id));
    const winnerLabel = winnerPlayer
      ? `${winnerPlayer.name}${winnerDeck ? ` (${winnerDeck.name})` : ""}`
      : winnerPart?.guest_name || "Draw";

    const dateStr = new Date(m.played_at).toLocaleDateString([], { month: "short", day: "numeric" });
    const names = parts.map(p => {
      const pl = state.db.players.find(x => x.id === p.player_id);
      return pl ? pl.name : (p.guest_name || "Guest");
    }).join(", ");

    return `
      <div class="list-item">
        <div class="item-main">
          <span class="item-title">🏆 ${esc(winnerLabel)}</span>
          <span class="item-sub">${esc(dateStr)} · ${m.turns} turns · ${formatDuration(m.duration_seconds)}</span>
          <span class="item-sub">${esc(names)}</span>
        </div>
        ${isAdmin() ? `
          <div class="item-actions">
            <button class="small-btn danger" data-delete-match="${m.id}">Del</button>
          </div>
        ` : ""}
      </div>
    `;
  }).join("");

  list.querySelectorAll("[data-delete-match]").forEach(btn => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this match from history?")) return;
      const { error } = await sb.from("matches").delete().eq("id", btn.dataset.deleteMatch);
      if (error) return showToast(error.message);
      await loadDatabaseData();
      showToast("Match deleted");
    });
  });
}

// ===== GAME OVER ACTIONS =====
document.getElementById("gameover-winner-select").addEventListener("change", updateGameOverBanner);

document.getElementById("save-match-btn").addEventListener("click", async () => {
  if (!sb || !state.auth.user) return;
  const winnerVal = document.getElementById("gameover-winner-select").value;
  const winnerSeat = winnerVal !== "" ? state.players[Number(winnerVal)] : null;

  const { data: match, error: matchErr } = await sb
    .from("matches")
    .insert({
      starting_life: state.startingLife,
      turns: state.turnNumber,
      duration_seconds: state.matchSeconds,
      winner_player_id: winnerSeat?.assignedPlayerId || null,
      winner_deck_id: winnerSeat?.assignedDeckId || null,
      created_by: state.auth.user.id
    })
    .select()
    .single();

  if (matchErr) return showToast(matchErr.message);

  const participantRows = state.players.map((seat, idx) => ({
    match_id: match.id,
    seat_index: idx,
    player_id: seat.assignedPlayerId || null,
    deck_id: seat.assignedDeckId || null,
    guest_name: seat.assignedPlayerId ? null : seat.defaultName,
    is_winner: winnerSeat ? seat.id === winnerSeat.id : false
  }));

  const { error: partErr } = await sb.from("match_participants").insert(participantRows);
  if (partErr) return showToast(partErr.message);

  await loadDatabaseData();
  initSeats(true);
  renderBoard();
  showToast("Match saved!");
});

document.getElementById("discard-match-btn").addEventListener("click", () => {
  initSeats(true);
  renderBoard();
  showToast("Ready for next game");
});

const continueGame = () => {
  gameoverModal.classList.add("hidden");
  state.gameStatus = "running";
  state.timerPaused = false;
  updateGameStatusUI();
  renderBoard();
};

document.getElementById("continue-game-btn").addEventListener("click", continueGame);
document.getElementById("gameover-continue-x").addEventListener("click", continueGame);

// ===== LOGIN / LOGOUT =====
document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const errEl = document.getElementById("login-error");
  errEl.classList.add("hidden");

  if (!sb) {
    errEl.textContent = "Supabase is not configured yet. Please fill in config.js.";
    errEl.classList.remove("hidden");
    return;
  }

  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;

  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) {
    errEl.textContent = error.message;
    errEl.classList.remove("hidden");
    return;
  }

  e.target.reset();
  await refreshSession();
  showToast("Signed in!");
});

document.getElementById("logout-btn").addEventListener("click", async () => {
  if (!sb) return;
  await sb.auth.signOut();
  await refreshSession();
  showToast("Signed out");
});

// ===== MENU, TABS & SETTINGS =====
function switchTab(tabName) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabName));
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("hidden", p.id !== `tab-${tabName}`));
}

document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

function renderLayoutOptions() {
  const container = document.getElementById("layout-selector");
  const options = LAYOUTS[state.playerCount];
  if (!options.some(o => o.id === state.layoutId)) {
    state.layoutId = options[0].id;
  }

  container.innerHTML = options
    .map(opt => {
      const isActive = opt.id === state.layoutId;
      const slotsHtml = opt.slots
        .map(s => {
          const spanStyle = s.span ? `grid-column: span ${s.span};` : "";
          if (s.empty) return `<div class="mini-slot empty" style="${spanStyle}"></div>`;
          return `<div class="mini-slot seat" style="${spanStyle}"><span style="transform: rotate(${s.rot}deg)">${state.startingLife}</span></div>`;
        })
        .join("");

      return `
        <button
          class="layout-card ${isActive ? "active" : ""}"
          data-layout-opt="${opt.id}"
          style="grid-template-columns: repeat(${opt.cols}, 1fr); grid-template-rows: repeat(${opt.rows}, 1fr);"
          aria-label="Select layout ${opt.id}"
        >
          ${slotsHtml}
        </button>
      `;
    })
    .join("");

  container.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      state.layoutId = btn.dataset.layoutOpt;
      renderLayoutOptions();
      renderBoard();
    });
  });
}

startGameBtn.addEventListener("click", startGame);

finishGameBtn.addEventListener("click", () => {
  const alive = state.players.filter(s => !isSeatEliminated(s));
  openGameOverModal(alive.length === 1 ? alive[0].id : null);
});

document.getElementById("menu-btn").addEventListener("click", () => {
  renderLayoutOptions();
  renderSeatAssignments();
  menuModal.classList.remove("hidden");
});

document.getElementById("close-menu-btn").addEventListener("click", () => {
  menuModal.classList.add("hidden");
});

document.getElementById("reset-game-btn").addEventListener("click", () => {
  initSeats(true);
  renderBoard();
  menuModal.classList.add("hidden");
});

document.getElementById("high-roll-btn").addEventListener("click", () => {
  const winnerIdx = Math.floor(Math.random() * state.playerCount);
  state.activePlayerIndex = winnerIdx;
  state.turnNumber = 1;
  state.turnSeconds = 0;
  state.timerPaused = false;
  menuModal.classList.add("hidden");
  renderBoard();
  showToast(`${getSeatDisplay(state.players[winnerIdx]).name} goes first!`);
});

document.querySelectorAll("#life-selector button").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#life-selector button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.startingLife = Number(btn.dataset.life);
    initSeats(true);
    renderLayoutOptions();
    renderBoard();
  });
});

document.querySelectorAll("#player-count-selector button").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#player-count-selector button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.playerCount = Number(btn.dataset.count);
    initSeats(true);
    renderLayoutOptions();
    renderSeatAssignments();
    renderBoard();
  });
});

// Toggles
const bindToggle = (id, key, onChange) => {
  const el = document.getElementById(id);
  el.checked = state.settings[key];
  el.addEventListener("change", () => {
    state.settings[key] = el.checked;
    if (onChange) onChange(el.checked);
    renderBoard();
  });
};

bindToggle("toggle-turn-counter", "showTurnCounter");
bindToggle("toggle-turn-timer", "showTurnTimer");
bindToggle("toggle-clock", "showClock");
bindToggle("toggle-cmd-link", "linkCmdToLife");
bindToggle("toggle-wakelock", "keepAwake", (enabled) => {
  if (enabled) requestWakeLock();
  else releaseWakeLock();
});

// ===== WAKE LOCK =====
async function requestWakeLock() {
  if (!("wakeLock" in navigator) || !state.settings.keepAwake) return;
  try { wakeLock = await navigator.wakeLock.request("screen"); } catch {}
}

async function releaseWakeLock() {
  if (wakeLock) {
    await wakeLock.release();
    wakeLock = null;
  }
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && state.settings.keepAwake) requestWakeLock();
});

// ===== PREVENT IOS DOUBLE-TAP / PINCH ZOOM =====
document.addEventListener("dblclick", (e) => e.preventDefault(), { passive: false });
document.addEventListener("gesturestart", (e) => e.preventDefault());

// ===== BOOT =====
initSeats();
renderBoard();
requestWakeLock();
refreshSession();
