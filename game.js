// ============================================================
// MERGE FARM! — Web3 Telegram Mini App
// Full game logic: merge mechanics, orders, shop, wallet
// ============================================================

// ===== CROP MERGE CHAINS =====
const MERGE_CHAINS = {
  wheat: [
    { id:'wheat_1', emoji:'🌱', name:'Seedling',   tier:1, value:5,  xp:2,  produce:'🌾', produceQty:1 },
    { id:'wheat_2', emoji:'🌿', name:'Sprout',     tier:2, value:12, xp:4,  produce:'🌾', produceQty:2 },
    { id:'wheat_3', emoji:'🌾', name:'Wheat',      tier:3, value:25, xp:8,  produce:'🌾', produceQty:4 },
    { id:'wheat_4', emoji:'🌻', name:'Sunflower',  tier:4, value:55, xp:15, produce:'🌻', produceQty:4 },
    { id:'wheat_5', emoji:'🏵️', name:'Golden Crop',tier:5, value:120,xp:30, produce:'🌻', produceQty:6 },
  ],
  berry: [
    { id:'berry_1', emoji:'🫐', name:'Berry Seed', tier:1, value:8,  xp:3,  produce:'🫐', produceQty:1 },
    { id:'berry_2', emoji:'🍓', name:'Strawberry', tier:2, value:18, xp:6,  produce:'🍓', produceQty:2 },
    { id:'berry_3', emoji:'🍇', name:'Grape Bush', tier:3, value:38, xp:12, produce:'🍇', produceQty:3 },
    { id:'berry_4', emoji:'🍒', name:'Cherry Tree',tier:4, value:80, xp:22, produce:'🍒', produceQty:4 },
    { id:'berry_5', emoji:'🍑', name:'Peach Tree', tier:5, value:160,xp:40, produce:'🍑', produceQty:5 },
  ],
  veggie: [
    { id:'veggie_1', emoji:'🥕', name:'Carrot',    tier:1, value:6,  xp:2,  produce:'🥕', produceQty:1 },
    { id:'veggie_2', emoji:'🌽', name:'Corn',      tier:2, value:14, xp:5,  produce:'🌽', produceQty:2 },
    { id:'veggie_3', emoji:'🥦', name:'Broccoli',  tier:3, value:30, xp:10, produce:'🥦', produceQty:3 },
    { id:'veggie_4', emoji:'🧅', name:'Onion',     tier:4, value:65, xp:18, produce:'🧅', produceQty:4 },
    { id:'veggie_5', emoji:'🫑', name:'Pepper',    tier:5, value:135,xp:35, produce:'🫑', produceQty:5 },
  ],
  fruit: [
    { id:'fruit_1', emoji:'🍏', name:'Apple Sapling',tier:1, value:10, xp:4,  produce:'🍎', produceQty:1 },
    { id:'fruit_2', emoji:'🍊', name:'Orange Tree', tier:2, value:22, xp:8,  produce:'🍊', produceQty:2 },
    { id:'fruit_3', emoji:'🍋', name:'Lemon Tree',  tier:3, value:46, xp:14, produce:'🍋', produceQty:3 },
    { id:'fruit_4', emoji:'🍍', name:'Pineapple',   tier:4, value:95, xp:25, produce:'🍍', produceQty:4 },
    { id:'fruit_5', emoji:'🥝', name:'Kiwi Tree',   tier:5, value:195,xp:50, produce:'🥝', produceQty:6 },
  ],
  mushroom: [
    { id:'mush_1', emoji:'🍄', name:'Mushroom',    tier:1, value:7,  xp:3,  produce:'🍄', produceQty:1 },
    { id:'mush_2', emoji:'🌰', name:'Chestnut',    tier:2, value:16, xp:6,  produce:'🌰', produceQty:2 },
    { id:'mush_3', emoji:'🫘', name:'Bean Pod',    tier:3, value:33, xp:11, produce:'🫘', produceQty:3 },
    { id:'mush_4', emoji:'🥬', name:'Cabbage',     tier:4, value:70, xp:20, produce:'🥬', produceQty:4 },
    { id:'mush_5', emoji:'🌿', name:'Magic Herb',  tier:5, value:145,xp:38, produce:'🌿', produceQty:6 },
  ],
};

// All items flat
const ALL_ITEMS = {};
Object.values(MERGE_CHAINS).flat().forEach(item => { ALL_ITEMS[item.id] = item; });

// ===== SHOP CONFIG =====
const SHOP_SEEDS = [
  { type:'wheat', tier:1, emoji:'🌱', name:'Wheat Seed',   price:50,  currency:'coin', desc:'Grows wheat crops' },
  { type:'berry', tier:1, emoji:'🫐', name:'Berry Seed',   price:80,  currency:'coin', desc:'Sweet berries' },
  { type:'veggie',tier:1, emoji:'🥕', name:'Veggie Seed',  price:60,  currency:'coin', desc:'Fresh vegetables' },
  { type:'fruit', tier:1, emoji:'🍏', name:'Fruit Sapling',price:120, currency:'coin', desc:'Juicy fruits', reqLevel:3 },
  { type:'mushroom',tier:1, emoji:'🍄', name:'Mushroom',   price:90,  currency:'coin', desc:'Forest mushrooms', reqLevel:2 },
  { type:'wheat', tier:2, emoji:'🌿', name:'Sprout',       price:150, currency:'coin', desc:'Upgraded wheat', reqLevel:4 },
  { type:'berry', tier:3, emoji:'🍇', name:'Grape Bush',   price:5,   currency:'gem',  desc:'Rare grapes', reqLevel:5 },
  { type:'fruit', tier:3, emoji:'🍋', name:'Lemon Tree',   price:8,   currency:'gem',  desc:'Rare fruit', reqLevel:7 },
];
const SHOP_ANIMALS = [
  { emoji:'🐔', name:'Chicken',  price:200, currency:'coin', desc:'Produces eggs daily', reqLevel:2 },
  { emoji:'🐄', name:'Cow',      price:350, currency:'coin', desc:'Produces milk daily', reqLevel:4 },
  { emoji:'🐑', name:'Sheep',    price:300, currency:'coin', desc:'Produces wool', reqLevel:5 },
  { emoji:'🐖', name:'Pig',      price:280, currency:'coin', desc:'Finds truffles', reqLevel:3 },
  { emoji:'🐇', name:'Rabbit',   price:10,  currency:'gem',  desc:'Lucky animal!', reqLevel:6 },
];
const SHOP_DECOR = [
  { emoji:'🪴', name:'Garden Gnome',price:150, currency:'coin', desc:'Boosts nearby crops' },
  { emoji:'🚜', name:'Tractor',      price:500, currency:'coin', desc:'+5% faster harvest', reqLevel:5 },
  { emoji:'🌊', name:'Fountain',     price:400, currency:'coin', desc:'Decoration', reqLevel:4 },
  { emoji:'🏡', name:'Barn',         price:15,  currency:'gem',  desc:'Store +10 items', reqLevel:7 },
  { emoji:'⛩️', name:'Torii Gate',   price:20,  currency:'gem',  desc:'Rare decoration', reqLevel:8 },
];

// ===== ORDER CONFIG =====
const ORDER_TEMPLATES = [
  { emoji:'🌾', name:'Wheat Bundle',  qty:3, produce:'🌾', reward:80  },
  { emoji:'🍓', name:'Berry Basket',  qty:2, produce:'🍓', reward:70  },
  { emoji:'🌽', name:'Corn Pack',     qty:4, produce:'🌽', reward:90  },
  { emoji:'🍊', name:'Orange Crate',  qty:3, produce:'🍊', reward:110 },
  { emoji:'🍇', name:'Grape Bundle',  qty:2, produce:'🍇', reward:130 },
  { emoji:'🥕', name:'Carrot Bag',    qty:5, produce:'🥕', reward:100 },
  { emoji:'🍄', name:'Mushroom Box',  qty:3, produce:'🍄', reward:85  },
  { emoji:'🍒', name:'Cherry Box',    qty:2, produce:'🍒', reward:150 },
];

// ===== GAME STATE =====
const GRID_SIZE = 30;
let state = {
  coins: 500, gems: 10,
  level: 1, xp: 0, xpToNext: 100,
  grid: new Array(GRID_SIZE).fill(null),
  inventory: {},       // produce emoji -> qty
  nfts: [],
  farmTokens: 0,
  walletAddr: null,
  orders: [],
  orderTimeLeft: 300,
  discovered: new Set(),
  selectedCell: null,
  currentTab: 'farm',
  currentShopTab: 'seeds',
  sound: true,
  music: true,
};

// ===== TELEGRAM INIT =====
const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  tg.setHeaderColor('#2E7D32');
  tg.setBackgroundColor('#5DBB63');
}
const tgUser = tg?.initDataUnsafe?.user;

// ===== LOADING SCREEN =====
function simulateLoad() {
  const bar = document.getElementById('loadingBar');
  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 15 + 5;
    if (progress >= 100) { progress = 100; clearInterval(interval); initGame(); }
    bar.style.width = progress + '%';
  }, 150);
}

// ===== INIT GAME =====
function initGame() {
  loadState();
  setTimeout(() => {
    document.getElementById('loadingScreen').classList.add('hidden');
    document.getElementById('gameContainer').classList.remove('hidden');
    renderGrid();
    renderOrders();
    updateHUD();
    startOrderTimer();
    startAutoHarvest();
    if (tgUser) showToast(`Welcome back, ${tgUser.first_name}! 🌾`);
    else showToast('Welcome to Merge Farm! 🌾');
  }, 2200);
}

// ===== STATE PERSISTENCE =====
function saveState() {
  const save = {
    coins: state.coins, gems: state.gems,
    level: state.level, xp: state.xp, xpToNext: state.xpToNext,
    grid: state.grid, inventory: state.inventory,
    nfts: state.nfts, farmTokens: state.farmTokens,
    walletAddr: state.walletAddr,
    discovered: Array.from(state.discovered),
    orderTimeLeft: state.orderTimeLeft,
  };
  try { localStorage.setItem('mergefarm_save', JSON.stringify(save)); } catch(e) {}
}

function loadState() {
  try {
    const raw = localStorage.getItem('mergefarm_save');
    if (!raw) return;
    const save = JSON.parse(raw);
    Object.assign(state, save);
    state.discovered = new Set(save.discovered || []);
    state.grid = save.grid || new Array(GRID_SIZE).fill(null);
  } catch(e) {}
  // Seed starter items if grid is empty
  if (state.grid.every(c => c === null)) {
    placeItem(0, 'wheat_1');
    placeItem(1, 'wheat_1');
    placeItem(2, 'berry_1');
    placeItem(5, 'veggie_1');
  }
}

function placeItem(idx, itemId) {
  state.grid[idx] = { id: itemId, ready: false, timer: 0 };
  state.discovered.add(itemId);
}

// ===== RENDER GRID =====
function renderGrid() {
  const grid = document.getElementById('farmGrid');
  const cols = window.innerWidth >= 400 ? 7 : 6;
  grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  const cells = Math.min(GRID_SIZE, cols * 5);
  grid.innerHTML = '';
  for (let i = 0; i < cells; i++) {
    const cell = document.createElement('div');
    cell.className = 'farm-cell';
    cell.dataset.index = i;
    const item = state.grid[i];
    if (item) {
      const def = ALL_ITEMS[item.id];
      cell.classList.add('has-item');
      cell.innerHTML = `
        <span class="cell-emoji">${def.emoji}</span>
        <span class="cell-tier">T${def.tier}</span>
        ${item.ready ? '<span class="cell-ready"></span>' : ''}
      `;
      if (item.ready) cell.classList.add('cell-ready-anim');
    } else {
      cell.classList.add('empty-cell');
      cell.innerHTML = `<span style="font-size:16px;opacity:0.4">+</span>`;
    }
    if (state.selectedCell === i) cell.classList.add('selected');

    cell.addEventListener('click', () => onCellClick(i));
    cell.addEventListener('dragstart', (e) => onDragStart(e, i));
    cell.addEventListener('dragover', (e) => onDragOver(e, i));
    cell.addEventListener('drop', (e) => onDrop(e, i));
    cell.setAttribute('draggable', item ? 'true' : 'false');
    // Touch drag support
    cell.addEventListener('touchstart', (e) => onTouchStart(e, i), {passive: true});
    cell.addEventListener('touchend', (e) => onTouchEnd(e, i), {passive: false});
    grid.appendChild(cell);
  }
}

// ===== CELL CLICK =====
function onCellClick(idx) {
  const item = state.grid[idx];
  // If harvest-ready
  if (item && item.ready) {
    doHarvest(idx);
    return;
  }
  // Try merge
  if (state.selectedCell !== null && state.selectedCell !== idx) {
    const a = state.grid[state.selectedCell];
    const b = state.grid[idx];
    if (a && b && a.id === b.id) {
      doMerge(state.selectedCell, idx);
      return;
    } else if (a && !b) {
      // Move
      state.grid[idx] = { ...a };
      state.grid[state.selectedCell] = null;
      state.selectedCell = null;
      renderGrid(); saveState(); return;
    }
  }
  if (item) {
    if (state.selectedCell === idx) {
      showItemPopup(idx);
      return;
    }
    state.selectedCell = idx;
    renderGrid();
    // Highlight merge candidates
    highlightMergeCandidates(idx, item.id);
  } else {
    state.selectedCell = null;
    renderGrid();
    closePopup();
  }
}

function highlightMergeCandidates(fromIdx, itemId) {
  document.querySelectorAll('.farm-cell').forEach((cell, i) => {
    const item = state.grid[i];
    if (i !== fromIdx && item && item.id === itemId) {
      cell.classList.add('can-merge');
    }
  });
}

// ===== MERGE =====
function doMerge(fromIdx, toIdx) {
  const item = state.grid[fromIdx];
  const def = ALL_ITEMS[item.id];
  // Find next tier
  let nextItem = null;
  for (const chain of Object.values(MERGE_CHAINS)) {
    const idx = chain.findIndex(c => c.id === item.id);
    if (idx !== -1 && idx < chain.length - 1) {
      nextItem = chain[idx + 1];
      break;
    }
  }
  if (!nextItem) { showToast('Max tier reached! 🏆'); state.selectedCell = null; renderGrid(); return; }

  // Animate
  state.grid[fromIdx] = null;
  state.grid[toIdx] = { id: nextItem.id, ready: false, timer: Date.now() + 8000 };
  state.discovered.add(nextItem.id);
  state.selectedCell = null;

  // Rewards
  addXP(def.xp * 2);
  addCoins(def.value);

  renderGrid();
  showMergeAnim(nextItem.emoji, nextItem.name);
  saveState();
}

function showMergeAnim(emoji, name) {
  const ov = document.getElementById('mergeOverlay');
  const burst = ov.querySelector('.merge-burst');
  const text = document.getElementById('mergeText');
  burst.textContent = emoji;
  text.textContent = `✨ ${name.toUpperCase()}!`;
  ov.classList.remove('hidden');
  ov.style.animation = 'none';
  setTimeout(() => {
    ov.style.animation = 'fadeOut 1s ease 0.5s forwards';
    setTimeout(() => ov.classList.add('hidden'), 1500);
  }, 50);
}

// ===== HARVEST =====
function doHarvest(idx) {
  const item = state.grid[idx];
  if (!item) return;
  const def = ALL_ITEMS[item.id];
  const qty = def.produceQty;
  const produce = def.produce;

  // Add to inventory
  state.inventory[produce] = (state.inventory[produce] || 0) + qty;
  state.grid[idx].ready = false;
  state.grid[idx].timer = Date.now() + 10000 + def.tier * 5000;

  addXP(def.xp);
  checkOrders();

  // Float animation
  showHarvestFloat(produce, qty);
  renderGrid();
  saveState();
}

function showHarvestFloat(emoji, qty) {
  const el = document.createElement('div');
  el.className = 'harvest-float';
  el.style.left = (40 + Math.random() * 60) + '%';
  el.style.bottom = '120px';
  el.textContent = `+${qty} ${emoji}`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

// ===== AUTO HARVEST TIMER =====
function startAutoHarvest() {
  setInterval(() => {
    let changed = false;
    state.grid.forEach((item, i) => {
      if (item && item.timer && Date.now() >= item.timer && !item.ready) {
        state.grid[i].ready = true;
        changed = true;
      }
    });
    if (changed) renderGrid();
  }, 2000);
}

// ===== ORDERS =====
function generateOrders() {
  state.orders = [];
  const count = 3;
  const pool = [...ORDER_TEMPLATES].sort(() => Math.random() - 0.5).slice(0, count);
  pool.forEach(o => {
    state.orders.push({
      ...o,
      qty: o.qty + Math.floor(state.level / 2),
      reward: Math.floor(o.reward * (1 + state.level * 0.1)),
      current: 0,
      fulfilled: false,
    });
  });
}

function renderOrders() {
  if (!state.orders.length) generateOrders();
  const list = document.getElementById('ordersList');
  list.innerHTML = '';
  state.orders.forEach((order, i) => {
    const card = document.createElement('div');
    card.className = `order-card${order.fulfilled ? ' fulfilled' : ''}`;
    card.innerHTML = `
      <span class="oc-emoji">${order.emoji}</span>
      <span class="oc-qty">${order.current}/${order.qty}</span>
      <span class="oc-reward">🪙${order.reward}</span>
    `;
    card.onclick = () => fillOrder(i);
    list.appendChild(card);
  });
}

function fillOrder(idx) {
  const order = state.orders[idx];
  if (order.fulfilled) { showToast('Already fulfilled! ✅'); return; }
  const have = state.inventory[order.produce] || 0;
  const need = order.qty - order.current;
  if (have <= 0) { showToast(`Need ${order.produce} to fill this order!`); return; }
  const give = Math.min(have, need);
  state.inventory[order.produce] = have - give;
  state.orders[idx].current += give;
  if (state.orders[idx].current >= order.qty) {
    state.orders[idx].fulfilled = true;
    addCoins(order.reward);
    addXP(order.qty * 5);
    showToast(`Order filled! +🪙${order.reward} 🎉`);
  } else {
    showToast(`Added ${give} ${order.produce} to order`);
  }
  renderOrders();
  updateHUD();
  saveState();
}

function checkOrders() {
  state.orders.forEach((order, i) => {
    if (!order.fulfilled) {
      const have = state.inventory[order.produce] || 0;
      if (have > 0) {
        const give = Math.min(have, order.qty - order.current);
        state.inventory[order.produce] = have - give;
        state.orders[i].current += give;
        if (state.orders[i].current >= order.qty) {
          state.orders[i].fulfilled = true;
          addCoins(order.reward);
          addXP(order.qty * 5);
          showToast(`Auto-filled order! +🪙${order.reward}`);
        }
      }
    }
  });
  renderOrders();
  updateHUD();
}

function startOrderTimer() {
  setInterval(() => {
    state.orderTimeLeft--;
    if (state.orderTimeLeft <= 0) {
      state.orderTimeLeft = 300;
      generateOrders();
      renderOrders();
      showToast('New merchant orders arrived! 📋');
    }
    const m = String(Math.floor(state.orderTimeLeft / 60)).padStart(2, '0');
    const s = String(state.orderTimeLeft % 60).padStart(2, '0');
    document.getElementById('orderTimer').textContent = `⏰ ${m}:${s}`;
  }, 1000);
}

// ===== CURRENCY & XP =====
function addCoins(n) { state.coins += n; updateHUD(); }
function addGems(n) { state.gems += n; updateHUD(); }
function addXP(n) {
  state.xp += n;
  if (state.xp >= state.xpToNext) {
    state.level++;
    state.xp -= state.xpToNext;
    state.xpToNext = Math.floor(state.xpToNext * 1.5);
    state.gems += 2;
    showToast(`🎉 Level Up! You're now Lv.${state.level}!`);
  }
  updateHUD();
}

function updateHUD() {
  document.getElementById('coinCount').textContent = formatNum(state.coins);
  document.getElementById('gemCount').textContent = state.gems;
  document.getElementById('playerLevel').textContent = `Lv.${state.level}`;
  document.getElementById('xpBar').style.width = Math.min(100, (state.xp / state.xpToNext) * 100) + '%';
}

function formatNum(n) {
  if (n >= 1000000) return (n/1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n/1000).toFixed(1) + 'K';
  return String(n);
}

// ===== ITEM POPUP =====
let activePopupIdx = null;
function showItemPopup(idx) {
  const item = state.grid[idx];
  if (!item) return;
  const def = ALL_ITEMS[item.id];
  activePopupIdx = idx;
  document.getElementById('popupEmoji').textContent = def.emoji;
  document.getElementById('popupName').textContent = def.name;
  document.getElementById('popupTier').textContent = `Tier ${def.tier} • Value: 🪙${def.value}`;
  document.getElementById('itemPopup').classList.remove('hidden');
  state.selectedCell = null;
  renderGrid();
}
function closePopup() {
  document.getElementById('itemPopup').classList.add('hidden');
  activePopupIdx = null;
  state.selectedCell = null;
  renderGrid();
}
function harvestItem() {
  if (activePopupIdx === null) return;
  const item = state.grid[activePopupIdx];
  if (!item) return;
  const def = ALL_ITEMS[item.id];
  // Force harvest
  state.inventory[def.produce] = (state.inventory[def.produce] || 0) + def.produceQty;
  showHarvestFloat(def.produce, def.produceQty);
  state.grid[activePopupIdx].ready = false;
  state.grid[activePopupIdx].timer = Date.now() + 12000 + def.tier * 4000;
  addXP(def.xp); addCoins(Math.floor(def.value / 3));
  checkOrders();
  closePopup(); renderGrid(); saveState();
}
function sellItem() {
  if (activePopupIdx === null) return;
  const item = state.grid[activePopupIdx];
  if (!item) return;
  const def = ALL_ITEMS[item.id];
  state.grid[activePopupIdx] = null;
  addCoins(def.value); addXP(1);
  showToast(`Sold ${def.name} for 🪙${def.value}`);
  closePopup(); renderGrid(); saveState();
}

// ===== DRAG & DROP (Desktop) =====
let dragFromIdx = null;
function onDragStart(e, idx) { dragFromIdx = idx; e.dataTransfer.effectAllowed = 'move'; }
function onDragOver(e, idx) { e.preventDefault(); }
function onDrop(e, idx) {
  e.preventDefault();
  if (dragFromIdx === null || dragFromIdx === idx) return;
  const a = state.grid[dragFromIdx];
  const b = state.grid[idx];
  if (a && b && a.id === b.id) { doMerge(dragFromIdx, idx); }
  else if (a && !b) {
    state.grid[idx] = { ...a };
    state.grid[dragFromIdx] = null;
    state.selectedCell = null;
    renderGrid(); saveState();
  }
  dragFromIdx = null;
}

// ===== TOUCH DRAG (Mobile) =====
let touchDragFrom = null;
function onTouchStart(e, idx) { touchDragFrom = idx; }
function onTouchEnd(e, idx) {
  if (touchDragFrom !== null && touchDragFrom !== idx) {
    const a = state.grid[touchDragFrom];
    const b = state.grid[idx];
    if (a && b && a.id === b.id) { doMerge(touchDragFrom, idx); }
    else if (a && !b) {
      state.grid[idx] = { ...a };
      state.grid[touchDragFrom] = null;
      state.selectedCell = null;
      renderGrid(); saveState();
    }
  }
  touchDragFrom = null;
}

// ===== SHOP =====
function switchShopTab(tab, btn) {
  state.currentShopTab = tab;
  document.querySelectorAll('.shop-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderShop();
}

function renderShop() {
  const container = document.getElementById('shopItems');
  container.innerHTML = '';
  let items = [];
  if (state.currentShopTab === 'seeds') items = SHOP_SEEDS;
  else if (state.currentShopTab === 'animals') items = SHOP_ANIMALS;
  else if (state.currentShopTab === 'decor') items = SHOP_DECOR;

  items.forEach(item => {
    const reqLevel = item.reqLevel || 1;
    const locked = state.level < reqLevel;
    const card = document.createElement('div');
    card.className = `shop-card${locked ? ' locked' : ''}`;
    const priceClass = item.currency === 'gem' ? 'gem' : '';
    const icon = item.currency === 'gem' ? '💎' : '🪙';
    card.innerHTML = `
      <span class="shop-card-emoji">${item.emoji}</span>
      <span class="shop-card-name">${item.name}</span>
      <span class="shop-card-desc">${item.desc}${reqLevel > 1 ? ` • Lv.${reqLevel}` : ''}</span>
      <span class="shop-card-price ${priceClass}">${icon} ${item.price}</span>
    `;
    if (!locked) card.onclick = () => buyShopItem(item);
    container.appendChild(card);
  });
}

function buyShopItem(item) {
  const cost = item.price;
  const currency = item.currency;
  if (currency === 'coin') {
    if (state.coins < cost) { showToast(`Need 🪙${cost} coins!`); return; }
    state.coins -= cost;
  } else {
    if (state.gems < cost) { showToast(`Need 💎${cost} gems!`); return; }
    state.gems -= cost;
  }

  // Find empty cell
  const emptyIdx = state.grid.findIndex(c => c === null);
  if (emptyIdx === -1) { showToast('Farm is full! Sell some crops first.'); return; }

  // Determine item id
  let itemId = null;
  if (item.type) {
    const chain = MERGE_CHAINS[item.type];
    if (chain) itemId = chain[item.tier - 1]?.id;
  }
  if (itemId) {
    placeItem(emptyIdx, itemId);
    state.grid[emptyIdx].timer = Date.now() + 8000;
    renderGrid();
    showToast(`${item.emoji} ${item.name} placed!`);
  } else {
    showToast(`${item.emoji} ${item.name} purchased!`);
  }
  updateHUD(); saveState();
}

// ===== MERGE BOOK =====
function renderBook() {
  const grid = document.getElementById('bookGrid');
  grid.innerHTML = '';

  Object.entries(MERGE_CHAINS).forEach(([chainKey, chain]) => {
    // Chain header
    const header = document.createElement('div');
    header.className = 'book-chain';
    const discovered = chain.filter(c => state.discovered.has(c.id));
    header.innerHTML = `<span class="chain-title">${chain[0].emoji} Chain (${discovered.length}/${chain.length})</span>` +
      chain.map((c, i) => `<span>${state.discovered.has(c.id) ? c.emoji : '❓'}</span>${i < chain.length - 1 ? '<span class="chain-arrow">→</span>' : ''}`).join('');
    grid.appendChild(header);

    chain.forEach(item => {
      const entry = document.createElement('div');
      const isDiscovered = state.discovered.has(item.id);
      entry.className = `book-entry ${isDiscovered ? 'discovered' : 'undiscovered'}`;
      entry.innerHTML = `
        <span class="book-entry-emoji">${item.emoji}</span>
        <span class="book-entry-name">${isDiscovered ? item.name : '???'}</span>
        <span class="book-entry-tier">T${item.tier}</span>
      `;
      grid.appendChild(entry);
    });
  });
}

// ===== WALLET / WEB3 =====
function connectWallet() {
  // Simulate TON wallet connection
  const btn = document.getElementById('walletConnectBtn');
  btn.textContent = '⏳ Connecting...';
  btn.disabled = true;
  setTimeout(() => {
    // Mock TON address
    const mockAddr = 'UQ' + [...Array(44)].map(() => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 62)]).join('');
    state.walletAddr = mockAddr;
    document.getElementById('walletAddr').textContent = mockAddr.slice(0,8) + '...' + mockAddr.slice(-6);
    btn.textContent = '✅ Connected';
    btn.style.background = 'linear-gradient(135deg, #2E7D32, #1B5E20)';
    state.farmTokens = Math.floor(state.coins * 0.1);
    document.getElementById('farmTokenBal').textContent = state.farmTokens + ' FARM';
    renderNFTs();
    saveState();
    showToast('TON Wallet connected! 💎');
  }, 1800);
}

function claimFarm() {
  if (!state.walletAddr) { showToast('Connect wallet first!'); return; }
  const earnedTokens = Math.floor(state.coins * 0.05) + state.level * 10;
  state.farmTokens += earnedTokens;
  document.getElementById('farmTokenBal').textContent = state.farmTokens + ' FARM';
  showToast(`Claimed ${earnedTokens} FARM tokens! 🌾`);
  saveState();
}

function mintNFT() {
  if (!state.walletAddr) { showToast('Connect wallet first!'); return; }
  if (state.gems < 5) { showToast('Need 💎5 gems to mint!'); return; }
  state.gems -= 5;
  const rareItems = Object.values(MERGE_CHAINS).map(c => c[c.length - 1]);
  const nft = rareItems[Math.floor(Math.random() * rareItems.length)];
  const nftObj = {
    emoji: nft.emoji, name: nft.name + ' NFT',
    id: '#' + Math.floor(Math.random() * 9999).toString().padStart(4, '0'),
    tier: nft.tier,
  };
  state.nfts.push(nftObj);
  renderNFTs();
  updateHUD(); saveState();
  showToast(`NFT Minted: ${nft.emoji} ${nft.name}! 🎨`);
}

function renderNFTs() {
  const grid = document.getElementById('nftGrid');
  grid.innerHTML = '';
  if (state.nfts.length === 0) {
    grid.innerHTML = '<span style="font-size:12px;color:#aaa">No NFTs yet. Mint your first!</span>';
    return;
  }
  state.nfts.slice(-6).forEach(nft => {
    const card = document.createElement('div');
    card.className = 'nft-card';
    card.innerHTML = `
      <span class="nft-card-emoji">${nft.emoji}</span>
      <span class="nft-card-name">${nft.name}</span>
      <span class="nft-card-id">${nft.id}</span>
    `;
    grid.appendChild(card);
  });
}

function renderLeaderboard() {
  const lb = document.getElementById('leaderboard');
  const players = [
    { name: tgUser ? tgUser.first_name : 'You', score: state.coins + state.xp * 10 },
    { name: 'FarmMaster', score: 12500 + Math.floor(Math.random() * 1000) },
    { name: 'CropKing',   score: 9800  + Math.floor(Math.random() * 500)  },
    { name: 'HarvestPro', score: 7200  + Math.floor(Math.random() * 300)  },
    { name: 'MergeQueen', score: 5500  + Math.floor(Math.random() * 200)  },
  ].sort((a, b) => b.score - a.score);

  lb.innerHTML = '';
  players.forEach((p, i) => {
    const row = document.createElement('div');
    row.className = 'lb-row';
    const rankClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i+1}.`;
    row.innerHTML = `
      <span class="lb-rank ${rankClass}">${medal}</span>
      <span class="lb-name">${p.name}</span>
      <span class="lb-score">🌾${formatNum(p.score)}</span>
    `;
    lb.appendChild(row);
  });
}

// ===== TAB SWITCHING =====
function switchTab(tab) {
  state.currentTab = tab;
  // Hide all panels
  ['shopPanel','bookPanel','walletPanel'].forEach(id => {
    document.getElementById(id).classList.add('hidden');
  });
  // Update nav
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
  const btnMap = { farm:'btnFarm', shop:'btnShop', book:'btnBook', wallet:'btnWallet' };
  document.getElementById(btnMap[tab])?.classList.add('active');

  if (tab === 'shop') {
    document.getElementById('shopPanel').classList.remove('hidden');
    renderShop();
  } else if (tab === 'book') {
    document.getElementById('bookPanel').classList.remove('hidden');
    renderBook();
  } else if (tab === 'wallet') {
    document.getElementById('walletPanel').classList.remove('hidden');
    renderNFTs();
    renderLeaderboard();
    if (state.walletAddr) {
      document.getElementById('walletAddr').textContent = state.walletAddr.slice(0,8) + '...' + state.walletAddr.slice(-6);
      document.getElementById('walletConnectBtn').textContent = '✅ Connected';
      document.getElementById('walletConnectBtn').style.background = 'linear-gradient(135deg, #2E7D32, #1B5E20)';
      document.getElementById('farmTokenBal').textContent = state.farmTokens + ' FARM';
    }
  }
  closePopup();
}

// ===== SETTINGS =====
function toggleSettings() {
  document.getElementById('settingsModal').classList.toggle('hidden');
}

// ===== TOAST =====
function showToast(msg) {
  const existing = document.querySelectorAll('.toast');
  existing.forEach(t => t.remove());
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

// ===== WINDOW RESIZE =====
window.addEventListener('resize', () => {
  if (state.currentTab === 'farm') renderGrid();
});

// ===== START =====
simulateLoad();
