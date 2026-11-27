const CARD_REGISTRY = [];
const RARITY_META = {
  common:    { label: 'Common',    color: '#e2e8f0', weight: 40 },
  uncommon:  { label: 'Uncommon',  color: '#22c55e', weight: 28 },
  rare:      { label: 'Rare',      color: '#3b82f6', weight: 16 },
  epic:      { label: 'Epic',      color: '#a855f7', weight: 9  },
  legendary: { label: 'Legendary', color: '#eab308', weight: 5  },
  special:   { label: 'Special',   color: '#f43f5e', weight: 2  }
};

function registerCard(c) {
  CARD_REGISTRY.push({
    id: c.id, name: c.name, rarity: c.rarity || 'common',
    category: c.category || 'attack', priority: c.priority || 3,
    trigger: c.trigger || 'ON_TURN_END', durability: c.durability ?? 1,
    pattern: c.pattern || 'SELF', effect: c.effect, desc: c.desc || ''
  });
}

// THÊM THẺ MỚI Ở DƯỚI ĐÂY (KHÔNG CẦN SỬA CODE CŨ)
registerCard({ id: 'spark_c', name: 'Tia Lửa +', rarity: 'common', category: 'attack', priority: 3, trigger: 'ON_TURN_END', durability: 2, pattern: 'CROSS_1', effect: { type: 'DAMAGE', value: 18 }, desc: 'Cuối lượt: 18 ST dấu + 1 ô.' });
registerCard({ id: 'spark_l', name: 'Thiên Lôi', rarity: 'legendary', category: 'attack', priority: 3, trigger: 'ON_TURN_END', durability: 1, pattern: 'ROW_COL', effect: { type: 'DAMAGE', value: 42 }, desc: 'Cuối lượt: 42 ST cả hàng & cột. Tự hủy.' });
registerCard({ id: 'ward_u', name: 'Kết Giới 3×3', rarity: 'uncommon', category: 'support', priority: 1, trigger: 'ON_TURN_END', durability: 3, pattern: 'BOX_3x3', effect: { type: 'SHIELD', value: 15 }, desc: 'Cuối lượt: +15 Giáp vùng 3×3.' });
registerCard({ id: 'heal_r', name: 'Suối Tái Tạo', rarity: 'rare', category: 'support', priority: 1, trigger: 'ON_TURN_END', durability: 2, pattern: 'CROSS_1', effect: { type: 'HEAL', value: 20 }, desc: 'Cuối lượt: Hồi 20 HP dấu +.' });
registerCard({ id: 'amp_e', name: 'Lõi Khuếch Đại', rarity: 'epic', category: 'support', priority: 1, trigger: 'ON_TURN_END', durability: 3, pattern: 'CROSS_1', effect: { type: 'BUFF_DMG', value: 15 }, desc: 'Cuối lượt: +15 ST cho thẻ liền kề.' });
registerCard({ id: 'pulse_r', name: 'Mạch Kích Xung', rarity: 'rare', category: 'activator', priority: 2, trigger: 'ON_PLACE', durability: 1, pattern: 'CROSS_1', effect: { type: 'TRIGGER_CELLS', value: 1 }, desc: 'Đặt xuống: Kích hoạt thẻ liền kề (trừ Kích Xung).' });
registerCard({ id: 'mine_u', name: 'Bẫy Cảm Ứng', rarity: 'uncommon', category: 'attack', priority: 3, trigger: 'ON_ADJACENT', durability: 1, pattern: 'BOX_3x3', effect: { type: 'DAMAGE', value: 28 }, desc: 'Bị động: Nổ 28 ST 3×3 khi có thẻ đặt cạnh.' });
registerCard({ id: 'edge_e', name: 'Máy Chém Biên', rarity: 'epic', category: 'attack', priority: 3, trigger: 'ON_TURN_END', durability: 2, pattern: 'EDGES_ALL', effect: { type: 'DAMAGE', value: 24 }, desc: 'Cuối lượt: 24 ST toàn bộ viền ngoài.' });
registerCard({ id: 'diag_s', name: 'Phán Quyết Chéo', rarity: 'special', category: 'attack', priority: 3, trigger: 'ON_TURN_END', durability: 2, pattern: 'DIAGONALS', effect: { type: 'DAMAGE', value: 36 }, desc: 'Cuối lượt: 36 ST 2 đường chéo lớn.' });
registerCard({ id: 'nova_s', name: 'Hư Không Diệt', rarity: 'special', category: 'attack', priority: 3, trigger: 'ON_PLACE', durability: 1, pattern: 'FULL_5x5', effect: { type: 'DAMAGE', value: 30 }, desc: 'Đặt xuống: 30 ST toàn sân 5×5 rồi vỡ.' });
