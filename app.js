// ===== LAYOUT DEFINITIONS =====
const LAYOUTS = {
  2: [
    { id: "2-facing", label: "Face to Face", rotations: [180, 0] }
  ],
  3: [
    { id: "3-sides", label: "Sides + Bottom", rotations: [90, -90, 0] },
    { id: "3-top2", label: "Top 2 + Bottom", rotations: [180, 180, 0] }
  ],
  4: [
    { id: "4-sides", label: "Table Sides", rotations: [90, -90, 90, -90] },
    { id: "4-grid", label: "Top & Bottom", rotations: [180, 180, 0, 0] }
  ],
  5: [
    { id: "5-sides", label: "Sides + Bottom", rotations: [90, -90, 90, -90, 0] }
  ],
  6: [
    { id: "6-sides", label: "Table Sides", rotations: [90, -90, 90, -90, 90, -90] }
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
  startingLife: 40,
  playerCount: 4,
  layoutId: "4-sides",
  players: [],
  activePlayerIndex: 0,
  turnNumber: 1,
  turnSeconds: 0,
  settings: {
    showTurnCounter: false,
    showTurnTimer: false,
    showClock: false,
    linkCmdToLife: true,
    keepAwake: true
  }
};

let wakeLock = null;
const deltaTimers = {};

// ===== DOM ELEMENTS =====
const boardEl = document.getElementById("board");
const menuModal = document.getElementById("menu-modal");
const hudPill = document.getElementById("hud-pill");
const hudTurn = document.getElementById("hud-turn");
const hudTimer = document.getElementById("hud-timer");
const hudClock = document.getElementById("hud-clock");
const toastEl = document.getElementById("toast");

// ===== INITIALIZATION =====
function initPlayers() {
  state.players = Array.from({ length: state.playerCount }, (_, i) => ({
    id: i,
    name: PLAYER_THEMES[i].name,
    bg: PLAYER_THEMES[i].bg,
    dot: PLAYER_THEMES[i].dot,
    life: state.startingLife,
    poison: 0,
    cmdDamage: {}, // { opponentId: amount }
    delta: 0,
    overlayOpen: false
  }));
  state.turnNumber = 1;
  state.turnSeconds = 0;
  state.activePlayerIndex = 0;
}

function getCurrentLayout() {
  const options = LAYOUTS[state.playerCount];
  return options.find(l => l.id === state.layoutId) || options[0];
}

// ===== RENDER BOARD =====
function renderBoard() {
  const layout = getCurrentLayout();
  state.layoutId = layout.id;
  boardEl.dataset.layout = layout.id;
  boardEl.innerHTML = "";

  state.players.forEach((player, idx) => {
    const rot = layout.rotations[idx] ?? 0;
    const maxCmd = Math.max(0, ...Object.values(player.cmdDamage));
    const isEliminated = player.life <= 0 || player.poison >= 10 || maxCmd >= 21;
    const isActive = (state.settings.showTurnCounter || state.settings.showTurnTimer) && state.activePlayerIndex === idx;

    const tile = document.createElement("section");
    tile.className = `player-tile${isActive ? " active-turn" : ""}${isEliminated ? " eliminated" : ""}`;
    tile.dataset.rot = rot;
    tile.style.setProperty("--tile-bg", player.bg);

    const totalCmdTaken = Object.values(player.cmdDamage).reduce((a, b) => a + b, 0);

    tile.innerHTML = `
      <div class="tile-inner">
        <div class="tap-zones">
          <div class="tap-zone minus" data-id="${player.id}" data-dir="-1">−</div>
          <div class="tap-zone plus" data-id="${player.id}" data-dir="1">+</div>
        </div>

        <div class="tile-header">
          <span class="player-name">${player.name}</span>
          ${isActive ? `<button class="end-turn-btn" data-action="next-turn">End Turn ➔</button>` : ""}
        </div>

        <div class="life-display">
          <div class="life-delta" id="delta-${player.id}"></div>
          <div class="life-total" id="life-${player.id}">${player.life}</div>
        </div>

        <div class="tile-footer">
          <div class="pill-group">
            <button class="stat-pill ${player.poison >= 10 ? "lethal" : ""}" data-open-overlay="${player.id}">
              ☠ ${player.poison}
            </button>
            <button class="stat-pill ${maxCmd >= 21 ? "lethal" : ""}" data-open-overlay="${player.id}">
              ⚔ ${totalCmdTaken}
            </button>
          </div>
        </div>

        <!-- Per-Player Counter Overlay -->
        <div class="counter-overlay ${player.overlayOpen ? "" : "hidden"}" id="overlay-${player.id}">
          <div class="overlay-top">
            <span>${player.name} — Counters</span>
            <button class="overlay-close" data-close-overlay="${player.id}">Done</button>
          </div>
          <div class="counter-list">
            <div class="counter-row">
              <div class="counter-label">
                <span class="color-dot" style="background: var(--poison)"></span>
                <span>Poison</span>
              </div>
              <div class="counter-controls">
                <button class="mini-btn" data-poison="${player.id}" data-step="-1">−</button>
                <span class="counter-val ${player.poison >= 10 ? "lethal" : ""}">${player.poison}</span>
                <button class="mini-btn" data-poison="${player.id}" data-step="1">+</button>
              </div>
            </div>
            ${state.players
              .filter(opp => opp.id !== player.id)
              .map(opp => {
                const dmg = player.cmdDamage[opp.id] || 0;
                return `
                  <div class="counter-row">
                    <div class="counter-label">
                      <span class="color-dot" style="background: ${opp.dot}"></span>
                      <span>${opp.name} Cmd</span>
                    </div>
                    <div class="counter-controls">
                      <button class="mini-btn" data-cmd-target="${player.id}" data-cmd-source="${opp.id}" data-step="-1">−</button>
                      <span class="counter-val ${dmg >= 21 ? "lethal" : ""}">${dmg}</span>
                      <button class="mini-btn" data-cmd-target="${player.id}" data-cmd-source="${opp.id}" data-step="1">+</button>
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>
      </div>
    `;

    boardEl.appendChild(tile);
  });

  attachTileEvents();
  updateHud();
}

// ===== INTERACTIONS (TAP & LONG PRESS) =====
function attachTileEvents() {
  boardEl.querySelectorAll(".tap-zone").forEach(zone => {
    const playerId = Number(zone.dataset.id);
    const dir = Number(zone.dataset.dir);
    let pressTimer = null;
    let longPressed = false;

    const startPress = (e) => {
      e.preventDefault();
      longPressed = false;
      pressTimer = setTimeout(() => {
        longPressed = true;
        changeLife(playerId, dir * 5);
        pressTimer = setInterval(() => changeLife(playerId, dir * 5), 350);
      }, 450);
    };

    const endPress = () => {
      if (pressTimer) {
        clearTimeout(pressTimer);
        clearInterval(pressTimer);
        pressTimer = null;
      }
      if (!longPressed) {
        changeLife(playerId, dir);
      }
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

  // Open / Close Overlays
  boardEl.querySelectorAll("[data-open-overlay]").forEach(btn => {
    btn.addEventListener("click", () => {
      const p = state.players[Number(btn.dataset.openOverlay)];
      p.overlayOpen = true;
      renderBoard();
    });
  });

  boardEl.querySelectorAll("[data-close-overlay]").forEach(btn => {
    btn.addEventListener("click", () => {
      const p = state.players[Number(btn.dataset.closeOverlay)];
      p.overlayOpen = false;
      renderBoard();
    });
  });

  // Poison Controls
  boardEl.querySelectorAll("[data-poison]").forEach(btn => {
    btn.addEventListener("click", () => {
      const p = state.players[Number(btn.dataset.poison)];
      const step = Number(btn.dataset.step);
      p.poison = Math.max(0, p.poison + step);
      renderBoard();
    });
  });

  // Commander Damage Controls
  boardEl.querySelectorAll("[data-cmd-target]").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = state.players[Number(btn.dataset.cmdTarget)];
      const sourceId = Number(btn.dataset.cmdSource);
      const step = Number(btn.dataset.step);
      const current = target.cmdDamage[sourceId] || 0;
      const next = Math.max(0, current + step);
      const diff = next - current;

      if (diff !== 0) {
        target.cmdDamage[sourceId] = next;
        if (state.settings.linkCmdToLife) {
          target.life -= diff;
        }
        renderBoard();
      }
    });
  });

  // Next Turn
  boardEl.querySelectorAll('[data-action="next-turn"]').forEach(btn => {
    btn.addEventListener("click", () => {
      state.activePlayerIndex = (state.activePlayerIndex + 1) % state.playerCount;
      if (state.activePlayerIndex === 0) {
        state.turnNumber += 1;
      }
      state.turnSeconds = 0;
      renderBoard();
    });
  });
}

function changeLife(playerId, amount) {
  const player = state.players[playerId];
  player.life += amount;
  player.delta += amount;

  const lifeEl = document.getElementById(`life-${playerId}`);
  const deltaEl = document.getElementById(`delta-${playerId}`);
  if (lifeEl) lifeEl.textContent = player.life;

  if (deltaEl) {
    deltaEl.textContent = player.delta > 0 ? `+${player.delta}` : `${player.delta}`;
    deltaEl.className = `life-delta visible ${player.delta >= 0 ? "pos" : "neg"}`;
  }

  clearTimeout(deltaTimers[playerId]);
  deltaTimers[playerId] = setTimeout(() => {
    player.delta = 0;
    if (deltaEl) deltaEl.classList.remove("visible");
    // Re-evaluate eliminated state smoothly
    const tile = lifeEl?.closest(".player-tile");
    if (tile) {
      const maxCmd = Math.max(0, ...Object.values(player.cmdDamage));
      tile.classList.toggle("eliminated", player.life <= 0 || player.poison >= 10 || maxCmd >= 21);
    }
  }, 1500);
}

// ===== HUD, TIMERS & CLOCK =====
function formatDuration(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function updateHud() {
  const { showTurnCounter, showTurnTimer, showClock } = state.settings;
  const anyVisible = showTurnCounter || showTurnTimer || showClock;
  hudPill.classList.toggle("hidden", !anyVisible);

  hudTurn.classList.toggle("hidden", !showTurnCounter);
  hudTimer.classList.toggle("hidden", !showTurnTimer);
  hudClock.classList.toggle("hidden", !showClock);

  hudTurn.textContent = `Turn ${state.turnNumber}`;
  hudTimer.textContent = formatDuration(state.turnSeconds);

  const now = new Date();
  hudClock.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

setInterval(() => {
  if (state.settings.showTurnTimer && menuModal.classList.contains("hidden")) {
    state.turnSeconds += 1;
  }
  updateHud();
}, 1000);

// ===== MENU & SETTINGS =====
function renderLayoutOptions() {
  const container = document.getElementById("layout-selector");
  const options = LAYOUTS[state.playerCount];
  if (!options.some(o => o.id === state.layoutId)) {
    state.layoutId = options[0].id;
  }

  container.innerHTML = options
    .map(opt => `<button data-layout-opt="${opt.id}" class="${opt.id === state.layoutId ? "active" : ""}">${opt.label}</button>`)
    .join("");

  container.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      state.layoutId = btn.dataset.layoutOpt;
      renderLayoutOptions();
      renderBoard();
    });
  });
}

document.getElementById("menu-btn").addEventListener("click", () => {
  renderLayoutOptions();
  menuModal.classList.remove("hidden");
});

document.getElementById("close-menu-btn").addEventListener("click", () => {
  menuModal.classList.add("hidden");
});

document.getElementById("reset-game-btn").addEventListener("click", () => {
  initPlayers();
  renderBoard();
  menuModal.classList.add("hidden");
});

document.getElementById("high-roll-btn").addEventListener("click", () => {
  const winnerIdx = Math.floor(Math.random() * state.playerCount);
  state.activePlayerIndex = winnerIdx;
  state.turnNumber = 1;
  state.turnSeconds = 0;
  menuModal.classList.add("hidden");
  renderBoard();
  showToast(`${state.players[winnerIdx].name} goes first!`);
});

document.querySelectorAll("#life-selector button").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#life-selector button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.startingLife = Number(btn.dataset.life);
    initPlayers();
    renderBoard();
  });
});

document.querySelectorAll("#player-count-selector button").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#player-count-selector button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.playerCount = Number(btn.dataset.count);
    renderLayoutOptions();
    initPlayers();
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

// ===== WAKE LOCK & TOAST =====
async function requestWakeLock() {
  if (!("wakeLock" in navigator) || !state.settings.keepAwake) return;
  try {
    wakeLock = await navigator.wakeLock.request("screen");
  } catch { /* ignore if unsupported or battery saver active */ }
}

async function releaseWakeLock() {
  if (wakeLock) {
    await wakeLock.release();
    wakeLock = null;
  }
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && state.settings.keepAwake) {
    requestWakeLock();
  }
});

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  setTimeout(() => toastEl.classList.add("hidden"), 2500);
}

// ===== BOOT =====
initPlayers();
renderBoard();
requestWakeLock();
