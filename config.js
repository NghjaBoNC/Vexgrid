const DEFAULT_CFG = {
  maxHp: 500,
  startHand: 10,
  drawPerRound: 2,
  maxHand: 15,
  maxCardsPerTurn: 2,
  eventInterval: 3,
  animDelay: 650
};

function loadVexConfig() {
  try {
    return { ...DEFAULT_CFG, ...JSON.parse(localStorage.getItem('vexgrid_cfg') || '{}') };
  } catch {
    return { ...DEFAULT_CFG };
  }
}

function saveVexConfig(cfg) {
  localStorage.setItem('vexgrid_cfg', JSON.stringify(cfg));
}
