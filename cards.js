const RARITY_META = {
  common:    { label: 'Common',    color: '#94a3b8', weight: 35 },
  uncommon:  { label: 'Uncommon',  color: '#22c55e', weight: 25 },
  rare:      { label: 'Rare',      color: '#3b82f6', weight: 18 },
  epic:      { label: 'Epic',      color: '#a855f7', weight: 12 },
  legendary: { label: 'Legendary', color: '#f59e0b', weight: 7  },
  special:   { label: 'Special',   color: '#ef4444', weight: 3  }
};

const CARD_REGISTRY = [];
function registerCards(list) {
  list.forEach(c => CARD_REGISTRY.push(c));
}
