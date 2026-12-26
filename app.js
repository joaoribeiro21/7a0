const FORMATION = ["GK", "LB", "CB", "CB", "RB", "CM", "CM", "CM", "LW", "ST", "RW"];

const state = {
  players: [],
  squad: Array(FORMATION.length).fill(null),
  round: 0,
  usedIds: new Set(),
  currentOptions: []
};

const roundInfoEl = document.getElementById("round-info");
const slotsEl = document.getElementById("slots");
const cardsEl = document.getElementById("cards");
const newDraftBtn = document.getElementById("new-draft-btn");

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getOptionsForRound(targetPos) {
  // 1. Tenta jogadores disponíveis na posição exata
  let pool = state.players.filter(
    (p) => !state.usedIds.has(p.id) && p.pos === targetPos
  );

  // 2. Se faltarem cartas nessa posição, completa com outros disponíveis
  if (pool.length < 3) {
    const extras = state.players.filter(
      (p) => !state.usedIds.has(p.id) && !pool.some((item) => item.id === p.id)
    );
    pool = pool.concat(shuffle(extras));
  }

  return shuffle(pool).slice(0, 3);
}

function renderSlots() {
  slotsEl.innerHTML = "";

  FORMATION.forEach((pos, index) => {
    const player = state.squad[index];
    const slot = document.createElement("div");
    slot.className = "slot";
    if (index === state.round && state.round < FORMATION.length) {
      slot.classList.add("active");
    }

    slot.textContent = player
      ? `${pos}: ${player.name} (${player.ovr})`
      : `${pos}: —`;

    slotsEl.appendChild(slot);
  });
}

function renderCards() {
  cardsEl.innerHTML = "";

  if (state.round >= FORMATION.length) {
    roundInfoEl.textContent = "Draft concluído (11/11)";
    cardsEl.textContent = "Equipa fechada. Próximo passo: química e mata-mata.";
    return;
  }

  const targetPos = FORMATION[state.round];
  roundInfoEl.textContent = `Ronda ${state.round + 1} de ${FORMATION.length} — Posição: ${targetPos}`;

  state.currentOptions.forEach((player) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "card";
    btn.innerHTML = `
      <strong>${player.name}</strong>
      <span>${player.pos} · OVR ${player.ovr}</span>
      <small>${player.country} · ${player.era}</small>
    `;
    btn.addEventListener("click", () => pickPlayer(player));
    cardsEl.appendChild(btn);
  });
}

function pickPlayer(player) {
  if (state.round >= FORMATION.length) return;

  state.squad[state.round] = player;
  state.usedIds.add(player.id);
  state.round += 1;

  if (state.round < FORMATION.length) {
    state.currentOptions = getOptionsForRound(FORMATION[state.round]);
  } else {
    state.currentOptions = [];
  }

  renderSlots();
  renderCards();
}

function startDraft() {
  state.squad = Array(FORMATION.length).fill(null);
  state.round = 0;
  state.usedIds.clear();
  state.currentOptions = getOptionsForRound(FORMATION[0]);

  renderSlots();
  renderCards();
}

async function init() {
  try {
    const response = await fetch("./players.json");
    if (!response.ok) throw new Error("Falha ao carregar players.json");
    state.players = await response.json();
    startDraft();
  } catch (err) {
    roundInfoEl.textContent = "Erro a carregar jogadores";
    cardsEl.textContent = "Abre o projeto num servidor local ou publicado (ex.: GitHub Pages) para o fetch funcionar.";
    console.error(err);
  }
}

newDraftBtn.addEventListener("click", startDraft);
init();
