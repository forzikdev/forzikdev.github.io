/* ==========================================
   НАСТРОЙКИ И КОНСТАНТЫ
   ========================================== */
const CONFIG = {
    // Игровые константы
    CLICK_POWER_BASE: 1,
    AUTO_CLICKER_BASE_COST: 10,
    AUTO_CLICKER_INCREASE: 1.5,
    BUILDING_BASE_COST: 50,
    BUILDING_INCREASE: 1.3,
    
    // Достижения
    achievements: {
        first_click: { id: 'first_click', name: 'Первый клик', desc: 'Сделайте первый клик', requirement: 1 },
        first_auto: { id: 'first_auto', name: 'Авто-кликер', desc: 'Купите первый авто-кликер', requirement: 1 },
        rich_1: { id: 'rich_1', name: 'Богатый', desc: 'Достигните 1000 монет', requirement: 1000 },
        click_100: { id: 'click_100', name: 'Тыква Кликер', desc: 'Сделайте 100 кликов', requirement: 100 },
        building_1: { id: 'building_1', name: 'Строитель', desc: 'Купите первое здание', requirement: 1 },
        level_10: { id: 'level_10', name: 'Уровень 10', desc: 'Достигните уровня 10', requirement: 10 },
        millionaire: { id: 'millionaire', name: 'Миллионер', desc: 'Достигните 1 000 000 монет', requirement: 1000000 }
    }
};

/* ==========================================
   ГОЛОВНОЕ ПРИЛОЖЕНИЕ СОСТОЯНИЕ
   ========================================== */
const AppState = {
    // Игровое состояние
    coins: 0,
    clicksThisSession: 0,
    totalClicks: 0,
    level: 1,
    experience: 0,
    incomePerSec: 0,
    
    // Авто-кликеры
    autoClickers: {
        count: 0,
        levels: {} // level -> count
    },
    
    Здания: {
        count: 0,
        levels: {} // level -> count
    },
    
    // Статистика сессий
    sessionsCount: 0,
    firstSession: true,
    
    // Wallet
    walletAddress: null,
    provider: null,
    
    // Telegram WebApp
    webApp: null
};

/* ==========================================
   ИНИЦИАЛИЗАЦИЯ TELEGRAM WEBAPP
   ========================================== */
function initTelegramWebApp() {
    // Проверяем, запущен ли мы внутри Telegram
    const isTelegram = window.Telegram && window.Telegram.WebApp;
    
    if (isTelegram) {
        AppState.webApp = window.Telegram.WebApp;
        AppState.webApp.expand();
        AppState.webApp.setHeaderColor('#0a0a0f');
        AppState.webApp.setBackgroundColor('#0a0a0f');
        
        // Применяем сохраненные данные инициализации, если есть
        if (AppState.webApp.initData) {
            try {
                const initData = new URLSearchParams(AppState.webApp.initData);
                const user = initData.get('user');
                if (user) {
                    const userData = JSON.parse(user);
                    console.log('Telegram User:', userData);
                }
            } catch (e) {
                console.error('Error parsing initData:', e);
            }
        }
        
        // Получаем адрес пользователя из WebApp
        const initDataUnsafe = window.Telegram.WebApp.initDataUnsafe;
        if (initDataUnsafe && initDataUnsafe.user) {
            AppState.walletAddress = initDataUnsafe.user.id;
            updateWalletAddress();
        }
        
        console.log('Telegram WebApp initialized');
    } else {
        console.log('Not running in Telegram, using demo mode');
        // Demo mode - generate a placeholder address
        AppState.walletAddress = '0x' + Math.random().toString(16).substring(2, 42).padStart(40, '0');
        updateWalletAddress();
    }
}

function updateWalletAddress() {
    const el = document.getElementById('wallet-address');
    if (el) {
        el.textContent = AppState.walletAddress ? AppState.walletAddress.substring(0, 6) + '...' + AppState.walletAddress.substring(-4) : 'Не подключено';
    }
}

/* ==========================================
   WEB3 ИНТЕГРАЦИЯ
   ========================================== */
function connectWallet() {
    // Проверяем, есть ли провайдер в Telegram WebApp
    if (window.ethereum || window.baseSepProvider) {
        // Используем ethers provider
        const setupProvider = () => {
            try {
                if (window.ethereum) {
                    AppState.provider = new ethers.providers.Web3Provider(window.ethereum);
                    AppState.webApp.requestPermissions({
                        ethereum: true
                    });
                    window.ethereum.enable().then(() => {
                        const accounts = AppState.provider.listAccounts();
                        if (accounts.length > 0) {
                            AppState.walletAddress = accounts[0];
                            updateWalletAddress();
                            showSuccess('Кошелек подключен!');
                            saveGameState();
                        }
                    }).catch(err => {
                        console.error('User denied permission:', err);
                        showError('Доступ к кошельку отклонен');
                    });
                }
            } catch (err) {
                console.error('Error connecting wallet:', err);
                showError('Ошибка подключения кошелька');
            }
        };
        
        // Проверяем инициализацию от Telegram
        if (window.Telegram && window.Telegram.WebApp) {
            // Если есть инициатор от Telegram
            window.Telegram.WebApp.ready();
        }
        
        setupProvider();
    } else {
        // Demo wallet connection
        AppState.walletAddress = '0x' + Math.random().toString(16).substring(2, 42).padStart(40, '0');
        updateWalletAddress();
        showSuccess('Demo кошелек подключен!');
        saveGameState();
    }
}

function disconnectWallet() {
    AppState.walletAddress = null;
    updateWalletAddress();
    showInfo('Кошелек отключен');
}

/* ==========================================
   ГАЙМ ЛОГИКА
   ========================================== */
function initGame() {
    // Загружаем сохраненное состояние
    loadGameState();
    
    // Инициализируем структуры данных если они пустые
    if (AppState.autoClickers.count === undefined) {
        AppState.autoClickers = { count: 0, levels: {} };
    }
    if (AppState.Здания.count === undefined) {
        AppState.Здания = { count: 0, levels: {} };
    }
    
    // Обновляем интерфейс
    updateUI();
    updateIncomePerSec();
    checkAchievements();
    
    console.log('Game initialized, coins:', AppState.coins);
}

function loadGameState() {
    const saved = localStorage.getItem('prisonTycoonGame');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            // Маппинг старых версий
            AppState.coins = parsed.coins !== undefined ? parsed.coins : 0;
            AppState.level = parsed.level !== undefined ? parsed.level : 1;
            AppState.experience = parsed.experience !== undefined ? parsed.experience : 0;
            AppState.incomePerSec = parsed.incomePerSec !== undefined ? parsed.incomePerSec : 0;
            AppState.clicksThisSession = parsed.clicksThisSession !== undefined ? parsed.clicksThisSession : 0;
            AppState.totalClicks = parsed.totalClicks !== undefined ? parsed.totalClicks : 0;
            AppState.autoClickers = parsed.autoClickers !== undefined ? parsed.autoClickers : { count: 0, levels: {} };
            AppState.Здания = parsed.buildings !== undefined ? parsed.buildings : { count: 0, levels: {} };
            AppState.sessionsCount = parsed.sessionsCount !== undefined ? parsed.sessionsCount : 0;
            
            // Если есть кошелек, восстанавливаем его
            if (parsed.walletAddress) {
                AppState.walletAddress = parsed.walletAddress;
                updateWalletAddress();
            }
            
            console.log('Game state loaded from localStorage');
        } catch (e) {
            console.error('Error loading game state:', e);
            // В случае ошибки используем значения по умолчанию
        }
    }
    
    // Увеличиваем счетчик сессий
    if (AppState.firstSession) {
        AppState.firstSession = false;
    } else {
        AppState.sessionsCount = (AppState.sessionsCount || 0) + 1;
    }
    saveGameState();
}

function saveGameState() {
    const state = {
        coins: AppState.coins,
        level: AppState.level,
        experience: AppState.experience,
        incomePerSec: AppState.incomePerSec,
        clicksThisSession: AppState.clicksThisSession,
        totalClicks: AppState.totalClicks,
        autoClickers: AppState.autoClickers,
        buildings: AppState.Здания,
        walletAddress: AppState.walletAddress,
        sessionsCount: AppState.sessionsCount,
        lastSave: new Date().toISOString()
    };
    
    localStorage.setItem('prisonTycoonGame', JSON.stringify(state));
}

/* ==========================================
   КЛИК ИРМЕХАНИКА
   ========================================== */
function handleClick() {
    // Клик игроком
    const power = AppState.CLICK_POWER_BASE;
    AppState.coins += power;
    AppState.clicksThisSession++;
    AppState.totalClicks++;
    
    // Обновляем интерфейс
    updateUI();
    checkAchievements();
    saveGameState();
    
    // Анимация клика
    const clickBtn = document.getElementById('click-btn');
    if (clickBtn) {
        clickBtn.classList.add('animate-pulse');
        setTimeout(() => clickBtn.classList.remove('animate-pulse'), 300);
    }
    
    // Показываем поп-ап
    showFloatinCoins(power);
}

function showFloatinCoins(amount) {
    // Создаем временные монеты, летящие от кнопки
    const floatDiv = document.createElement('div');
    floatDiv.className = 'fixed text-accent font-display text-xs';
    floatDiv.textContent = `+${amount}`;
    floatDiv.style.left = '50%';
    floatDiv.style.top = '50%';
    floatDiv.style.transform = 'translate(-50%, -50%)';
    floatDiv.style.pointerEvents = 'none';
    floatDiv.style.zIndex = '100';
    floatDiv.style.color = var(--accent);
    floatWebGL = floatDiv;
    document.body.appendChild(floatDiv);
    
    // Анимация upward
    let start = null;
    const duration = 800;
    
    requestAnimationFrame(function step(t) {
        if (!start) start = t;
        const progress = (t - start) / duration;
        floatDiv.style.opacity = 1 - progress;
        floatDiv.style.top = `${50 - progress * 50}%`;
        
        if (progress < 1) {
            requestAnimationFrame(step);
        } else {
            document.body.removeChild(floatDiv);
        }
    });
}

/* ==========================================
   ПОКУПКА АВТО-КЛИКЕРОВ
   ========================================== */
function buyAutoClicker(level) {
    // Рассчитываем стоимость
    const baseCost = CONFIG.AUTO_CLICKER_BASE_COST;
    const currentLevel = AppState.autoClickers.levels[level] || 0;
    const currentCount = AppState.autoClickers.count;
    
    // Формула стоимости: base * (1.5 ^ currentCount)
    const cost = Math.floor(baseCost * Math.pow(CONFIG.AUTO_CLICKER_INCREASE, currentCount));
    
    // Проверяем хватает ли монет
    if (AppState.coins >= cost) {
        AppState.coins -= cost;
        AppState.autoClickers.count = currentCount + 1;
        AppState.autoClickers.levels[level] = AppState.autoClickers.levels[level] ? AppState.autoClickers.levels[level] + 1 : 1;
        
        // Обновляем доход
        updateIncomePerSec();
        
        // Обновляем интерфейс
        updateUI();
        checkAchievements();
        saveGameState();
        
        showSuccess(`Куплен авто-кликер уровня ${AppState.autoClickers.levels[level]}!`);
    } else {
        showError(`Недостаточно монет! Нужно: ${cost}, Есть: ${AppState.coins}`);
    }
}

/* ==========================================
   ПОКУПКА ЗДАНИЙ
   ========================================== */
function buyBuilding(level) {
    // Рассчитываем стоимость
    const baseCost = CONFIG.BUILDING_BASE_COST;
    const currentLevel = AppState.Здания.levels[level] || 0;
    
    // Формула стоимости: base * (1.3 ^ currentLevel)
    const cost = Math.floor(baseCost * Math.pow(CONFIG.BUILDING_INCREASE, currentLevel));
    
    // Проверяем хватает ли монет
    if (AppState.coins >= cost) {
        AppState.coins -= cost;
        AppState.Здания.count = (AppState.З Dunia.count || 0) + 1;
        AppState.Здания.levels[level] = AppState.Здания.levels[level] ? AppState.Здания.levels[level] + 1 : 1;
        
        // Обновляем доход
        updateIncomePerSec();
        
        // Обновляем интерфейс
        updateUI();
        checkAchievements();
        saveGameState();
        
        showSuccess(`Куплено здание уровня ${AppState.Здания.levels[level]}!`);
    } else {
        showError(`Недостаточно монет! Нужно: ${cost}, Есть: ${AppState.coins}`);
    }
}

/* ==========================================
   ДОБАВЛЕНИЕ ПРИБЫЛИ ВРЕМЯ
   ========================================== */
function addIncome(duration = 1) {
    // Добавляем монеты за время
    const income = AppState.incomePerSec * duration;
    AppState.coins += income;
    AppState.experience += income * 0.1; // XP за монеты
    
    // Уровень up logic
    checkLevelUp();
    
    updateUI();
    checkAchievements();
    saveGameState();
}

/* ==========================================
   ПРОВЕРКА УРОВНЕЙ
   ========================================== */
function checkLevelUp() {
    // Простая формула уровня: каждые 1000 опыта — новый уровень
    const newLevel = Math.floor(AppState.experience / 1000) + 1;
    
    if (newLevel > AppState.level) {
        AppState.level = newLevel;
        showSuccess(`Поздравляем! Вы достигли уровня ${AppState.level}!`);
        updateUI();
        saveGameState();
    }
}

/* ==========================================
   ОБНОВЛЕНИЕ INTERFACE
   ========================================== */
function updateUI() {
    // Обновление баланса
    const coinEl = document.getElementById('coin-balance');
    if (coinEl) coinEl.textContent = formatNumber(AppState.coins);
    
    // Обновление дохода
    const incomeEl = document.getElementById('income-per-sec');
    if (incomeEl) incomeEl.textContent = formatNumberFixed(AppState.incomePerSec, 2);
    
    // Обновление уровня
    const levelEl = document.getElementById('player-level');
    if (levelEl) levelEl.textContent = `Уровень: ${AppState.level}`;
    
    // Обновление кликов
    const totalClicksEl = document.getElementById('total-clicks');
    if (totalClicksEl) totalClicksEl.textContent = formatNumber(AppState.totalClicks);
    
    // Обновление авто-кликеров
    const autoClickersEl = document.getElementById('auto-clickers');
    if (autoClickersEl) autoClickersEl.textContent = `${AppState.autoClickers.count} шт.`;
    
    // Обновление кнопки силы клика
    const clickPowerEl = document.getElementById('click-power');
    if (clickPowerEl) clickPowerEl.textContent = `Сила клика: ${AppState.CLICK_POWER_BASE}`;
    
    // Обновление построек
    updateBuildingsUI();
    
    // Обновление улучшений
    updateUpgradesUI();
}

function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

function formatFixed(num, decimals = 0) {
    return Number(num).toFixed(decimals);
}

function updateBuildingsUI() {
    const buildingsEl = document.getElementById('buildings');
    if (!buildingsEl) return;
    
    // Список типов зданий
    const buildingTypes = [
        { name: 'Камера', baseIncome: 1 },
        { name: 'Столовая', baseIncome: 2 },
        { name: 'Юниformed', baseIncome: 3 },
        { name: 'Фитнес-зал', baseIncome: 5 }
    ];
    
    let html = '';
    buildingTypes.forEach((type, index) => {
        const level = AppState.Здания.levels[index] || 0;
        const count = AppState.Здания.count > 0 ? level : 0;
        const income = type.baseIncome * level;
        const cost = Math.floor(CONFIG.BUILDING_BASE_COST * Math.pow(CONFIG.BUILDING_INCREASE, level));
        
        html += `
            <div class="p-2 rounded-xl border border-border text-center">
                <div class="text-accent text-sm font-bold mb-1">🏗️ ${type.name}</div>
                <div class="text-sm text-muted mb-1">Уровень: ${level}</div>
                <div class="text-xs text-accent">Доход: +${income}/с</div>
                <button class="btn-buy" onclick="buyBuilding(${index})" style="width: 100%; margin-top: 0.5rem;">
                    Купить (${formatNumber(cost)})
                </button>
            </div>
        `;
    });
    
    buildingsEl.innerHTML = html;
}

function updateUpgradesUI() {
    const upgradesEl = document.getElementById('upgrades');
    if (!upgradesEl) return;
    
    // Список улучшений
    const upgrades = [
        { id: 'click_power', name: 'Сила клика', desc: 'Увеличивает силу клика', baseCost: 100, effect: power => power + 1 },
        { id: 'auto_upgrade', name: 'Улучшенный авто', desc: 'Увеличивает доход авто-кликеров', baseCost: 500, effect: inc => inc * 1.5 },
        { id: 'speed_up', name: 'Ускорение', desc: 'Ускоряет накопление монет', baseCost: 200, effect: inc => inc + 50 }
    ];
    
    let html = '';
    upgrades.forEach(upg => {
        const level = AppState.upgrades && AppState.upgrades[upg.id] ? AppState.upgrades[upg.id] : 0;
        const cost = Math.floor(upg.baseCost * Math.pow(1.5, level));
        const currentEffect = upg.effect ? upg.effect(AppState.incomePerSec) : AppState.incomePerSec;
        
        html += `
            <div class="p-2 rounded-xl border border-border text-center">
                <div class="text-accent text-sm font-bold mb-1"><i class="fas fa-sparkles"></i> ${upg.name}</div>
                <div class="text-xs text-muted mb-1">${upg.desc}</div>
                <div class="text-xs text-accent mb-1">Уровень: ${level}</div>
                <div class="text-xs text-muted">Эффект: +${(currentEffect).toFixed(1)}/с</div>
                <button class="btn-buy-auto" onclick="buyUpgrade('${upg.id}')" style="width: 100%; margin-top: 0.5rem;">
                    Купить (${formatNumber(cost)})
                </button>
            </div>
        `;
    });
    
    upgradesEl.innerHTML = html;
}

function buyUpgrade(upgradeId) {
    // Находим улучшение по ID
    const upgradeMap = {
        'click_power': { name: 'Сила клика', baseCost: 100, effect: power => power + 1 },
        'auto_upgrade': { name: 'Улучшенный авто', baseCost: 500, effect: inc => inc * 1.5 },
        'speed_up': { name: 'Ускорение', baseCost: 200, effect: inc => inc + 50 }
    };
    
    const upg = upgradeMap[upgradeId];
    if (!upg) return;
    
    const level = AppState.upgrades && AppState.upgrades[upgradeId] ? AppState.upgrades[upgradeId] : 0;
    const cost = Math.floor(upg.baseCost * Math.pow(1.5, level));
    
    if (AppState.coins >= cost) {
        AppState.coins -= cost;
        
        // Инициализируем upgrades если нужно
        if (!AppState.upgrades) AppState.upgrades = {};
        AppState.upgrades[upgradeId] = level + 1;
        
        // Применяем эффект
        updateIncomePerSec();
        
        updateUI();
        checkAchievements();
        saveGameState();
        
        showSuccess(`Купили улучшение: ${upg.name}!`);
    } else {
        showError(`Недостаточно монет! Нужно: ${formatNumber(cost)}`);
    }
}

/* ==========================================
   ОБНОВЛЕНИЕ ДОХОДА ЗА СЕКУНДУ
   ========================================== */
function updateIncomePerSec() {
    // Базовый доход от кликов
    let clickIncome = AppState.CLICK_POWER_BASE * (AppState.upgrades && AppState.upgrades.click_power 
        ? Math.pow(1.5, AppState.upgrades.click_power - 1) 
        : 1);
    
    // Доход от авто-кликеров
    const autoIncome = AppState.autoClickers.count * 1; // 1 монета за кликер
    
    // Доход от зданий
    const buildingIncome = Object.values(AppState.Здания.levels || {}).reduce((sum, level) => {
        return sum + (level * 2); // Каждый уровень здания дает 2 монеты/сек
    }, 0);
    
    // Улучшения
    const speedEffect = AppState.upgrades && AppState.upgrades.speed_up 
        ? 50 
        : 0;
    
    const totalIncome = clickIncome + autoIncome + buildingIncome + speedEffect;
    AppState.incomePerSec = totalIncome;
    
    // Обновляем интерфейс
    updateUI();
}

/* ==========================================
   ДОСТИЖЕНИЯ
   ========================================== */
function checkAchievements() {
    // first_click
    if (AppState.totalClicks >= 1 && !AppState.achievements.first_click.completed) {
        AppState.achievements.first_click.completed = true;
        showSuccess('Достижение unlocked: Первый клик!');
    }
    
    // first_auto
    if (AppState.autoClickers.count >= 1 && !AppState.achievements.first_auto.completed) {
        AppState.achievements.first_auto.completed = true;
        showSuccess('Достижение unlocked: Авто-кликер!');
    }
    
    // rich_1
    if (AppState.coins >= 1000 && !AppState.achievements.rich_1.completed) {
        AppState.achievements.rich_1.completed = true;
        showSuccess('Достижение unlocked: Богатый!');
    }
    
    // click_100
    if (AppState.totalClicks >= 100 && !AppState.achievements.click_100.completed) {
        AppState.achievements.click_100.completed = true;
        showSuccess('Достижение unlocked: Тыква Кликер!');
    }
    
    // building_1
    if (AppState.Здания.count >= 1 && !AppState.achievements.building_1.completed) {
        AppState.achievements.building_1.completed = true;
        showSuccess('Достижение unlocked: Строитель!');
    }
    
    // level_10
    if (AppState.level >= 10 && !AppState.achievements.level_10.completed) {
        AppState.achievements.level_10.completed = true;
        showSuccess('Достижение unlocked: Уровень 10!');
    }
    
    // millionaire
    if (AppState.coins >= 1000000 && !AppState.achievements.millionaire.completed) {
        AppState.achievements.millionaire.completed = true;
        showSuccess('Достижение unlocked: Миллионер!');
    }
    
    saveGameState();
}

/* ==========================================
   ПОКАЗЫВАЕТ МОДАЛЬНЫЕ ОКНА
   ========================================== */
function showError(message) {
    showModal('error', message);
}

function showSuccess(message) {
    document.getElementById('success-message').textContent = message;
    const modal = document.getElementById('success-modal');
    modal.classList.remove('hidden');
    setTimeout(() => modal.classList.add('hidden'), 3000);
}

function showInfo(message) {
    showModal('info', message);
}

function showModal(type, message) {
    const modal = document.getElementById('wallet-modal');
    if (type === 'info') {
        // Используем другое модальное или просто обновляем текст
        const el = document.createElement('div');
        el.className = 'fixed inset-0 bg-black/50 backdrop-blur z-50 flex items-center justify-center';
        el.innerHTML = `
            <div class="bg-card p-6 rounded-xl text-center max-w-md">
                <div class="text-accent text-2xl mb-2">ℹ️</div>
                <h3>Информация</h3>
                <p class="text-muted mb-4">${message}</p>
                <button class="btn-accent rounded py-2 px-4">OK</button>
            </div>
        `;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 3000);
    } else {
        // wallet-modal
        modal.classList.remove('hidden');
    }
}

function hideModals() {
    const modals = document.querySelectorAll('.fixed.backdrop-blur');
    modals.forEach(modal => modal.classList.add('hidden'));
}

/* ==========================================
   ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ
   ========================================== */
document.addEventListener('DOMContentLoaded', function() {
    // Инициализируем Telegram WebApp
    initTelegramWebApp();
    
    // Инициализируем игру
    initGame();
    
    // Настраиваем обработчики событий
    setupEventListeners();
});

function setupEventListeners() {
    // Кнопка клика
    const clickBtn = document.getElementById('click-btn');
    if (clickBtn) {
        clickBtn.addEventListener('click', handleClick);
    }
    
    // Кнопка подключения кошелька
    const connectWalletBtn = document.getElementById('connect-wallet-btn');
    if (connectWalletBtn) {
        connectWalletBtn.addEventListener('click', connectWallet);
    }
    
    // Кнопка начать игру
    const playBtn = document.getElementById('play-btn');
    if (playBtn) {
        playBtn.addEventListener('click', () => {
            document.getElementById('start-screen').classList.add('hidden');
            document.getElementById('game-screen').classList.remove('hidden');
        });
    }
    
    // Кнопка сброса прогресса
    const resetBtn = document.getElementById('reset-progress-btn');
    if (resetBtn) {
        resetBtn.addEventListener('click', resetProgress);
    }
    
    // Закрытие модальных окон
    const closeWalletBtn = document.getElementById('close-wallet-btn');
    if (closeWalletBtn) {
        closeWalletBtn.addEventListener('click', () => {
            document.getElementById('wallet-modal').classList.add('hidden');
        });
    }
    
    const closeSuccessBtn = document.getElementById('close-success-btn');
    if (closeSuccessBtn) {
        closeSuccessBtn.addEventListener('click', () => {
            document.getElementById('success-modal').classList.add('hidden');
        });
    }
    
    const cancelBuyBtn = document.getElementById('cancel-buy-btn');
    if (cancelBuyBtn) {
        cancelBuyBtn.addEventListener('click', () => {
            document.getElementById('buy-modal').classList.add('hidden');
        });
    }
    
    const confirmBuyBtn = document.getElementById('confirm-buy-btn');
    if (confirmBuyBtn) {
        confirmBuyBtn.addEventListener('click', () => {
            // Купление будет обработано в функции покупки
            document.getElementById('buy-modal').classList.add('hidden');
        });
    }
    
    // Закрытие модальных окон при клике вне
    document.getElementById('wallet-modal').addEventListener('click', (e) => {
        if (e.target === e.currentTarget) {
            document.getElementById('wallet-modal').classList.add('hidden');
        }
    });
    
    document.getElementById('success-modal').addEventListener('click', (e) => {
        if (e.target === e.currentTarget) {
            document.getElementById('success-modal').classList.add('hidden');
        }
    });
}

function resetProgress() {
    if (confirm('Вы уверены, что хотите сбросить весь прогресс? Это нельзя будет отменить.')) {
        // Сбрасываем состояние
        AppState.coins = 0;
        AppState.level = 1;
        AppState.experience = 0;
        AppState.incomePerSec = 0;
        AppState.clicksThisSession = 0;
        AppState.totalClicks = 0;
        AppState.autoClickers = { count: 0, levels: {} };
        AppState.Здания = { count: 0, levels: {} };
        AppState.sessionsCount = 0;
        AppState.firstSession = true;
        AppState.walletAddress = null;
        AppState.upgrades = {};
        
        // Очищаем localStorage
        localStorage.removeItem('prisonTycoonGame');
        
        // Обновляем интерфейс
        updateUI();
        showSuccess('Прогресс сброшен!');
    }
}