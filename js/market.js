// ========================================
// GAMIFICATION & MARKET SYSTEM
// ========================================

import { debugLog } from './config.js';

const STORAGE_KEYS = {
    PLAYER_LEVEL: 'gunluk_sistem_player_level',
    PLAYER_XP: 'gunluk_sistem_player_xp',
    PLAYER_GOLD: 'gunluk_sistem_player_gold'
};

// XP gereksinimleri (her seviye için)
const XP_PER_LEVEL = 100; // Her seviye için 100 XP gerekli

// ========================================
// PLAYER STATS
// ========================================

/**
 * Oyuncu istatistiklerini getir
 * @returns {Object} - {level, xp, xpForNextLevel, gold}
 */
export function getPlayerStats() {
    const level = parseInt(localStorage.getItem(STORAGE_KEYS.PLAYER_LEVEL) || '1');
    const xp = parseInt(localStorage.getItem(STORAGE_KEYS.PLAYER_XP) || '0');
    const gold = parseInt(localStorage.getItem(STORAGE_KEYS.PLAYER_GOLD) || '0');

    // Mevcut seviye için gerekli XP
    const xpForCurrentLevel = level * XP_PER_LEVEL;
    // Bir sonraki seviye için gerekli XP
    const xpForNextLevel = (level + 1) * XP_PER_LEVEL;
    // Mevcut seviyede kazanılan XP
    const currentLevelXP = xp - (level - 1) * XP_PER_LEVEL;
    // Bir sonraki seviyeye kalan XP
    const xpNeeded = xpForNextLevel - xp;

    return {
        level,
        xp,
        gold,
        xpForCurrentLevel,
        xpForNextLevel,
        currentLevelXP,
        xpNeeded,
        xpProgress: Math.max(0, Math.min(100, (currentLevelXP / XP_PER_LEVEL) * 100))
    };
}

/**
 * Altın ekle
 * @param {number} miktar - Eklenecek altın miktarı
 */
export function addGold(miktar) {
    if (miktar <= 0) {
        debugLog('Invalid gold amount:', miktar);
        return;
    }

    const stats = getPlayerStats();
    const yeniGold = stats.gold + miktar;

    localStorage.setItem(STORAGE_KEYS.PLAYER_GOLD, yeniGold.toString());

    debugLog(`Gold added: +${miktar} (Total: ${yeniGold})`);

    // UI'yi güncelle
    updateGoldDisplay();

    // Animasyon göster
    animateGoldGain(miktar);
}

/**
 * XP ekle
 * @param {number} miktar - Eklenecek XP miktarı
 * @returns {Object|null} - Seviye atlandıysa {oldLevel, newLevel}, değilse null
 */
export function addXP(miktar) {
    if (miktar <= 0) {
        debugLog('Invalid XP amount:', miktar);
        return null;
    }

    const stats = getPlayerStats();
    const eskiLevel = stats.level;
    const yeniXP = stats.xp + miktar;

    // Seviye hesapla
    const yeniLevel = Math.floor(yeniXP / XP_PER_LEVEL) + 1;

    localStorage.setItem(STORAGE_KEYS.PLAYER_XP, yeniXP.toString());

    // Seviye atlandı mı?
    let levelUp = null;
    if (yeniLevel > eskiLevel) {
        localStorage.setItem(STORAGE_KEYS.PLAYER_LEVEL, yeniLevel.toString());
        levelUp = {
            oldLevel: eskiLevel,
            newLevel: yeniLevel
        };
        debugLog(`Level up! ${eskiLevel} → ${yeniLevel}`);
    }

    debugLog(`XP added: +${miktar} (Total: ${yeniXP}, Level: ${yeniLevel})`);

    // Seviye atlandıysa bildirim göster
    if (levelUp) {
        showLevelUpNotification(levelUp);
    }

    return levelUp;
}

/**
 * Altın harca
 * @param {number} fiyat - Harcanacak altın miktarı
 * @returns {boolean} - Başarılı mı?
 */
export function spendGold(fiyat) {
    if (fiyat <= 0) {
        debugLog('Invalid gold price:', fiyat);
        return false;
    }

    const stats = getPlayerStats();

    if (stats.gold < fiyat) {
        debugLog('Not enough gold:', { current: stats.gold, needed: fiyat });
        return false;
    }

    const yeniGold = stats.gold - fiyat;
    localStorage.setItem(STORAGE_KEYS.PLAYER_GOLD, yeniGold.toString());

    debugLog(`Gold spent: -${fiyat} (Remaining: ${yeniGold})`);

    // UI'yi güncelle
    updateGoldDisplay();

    return true;
}

/**
 * Öğe satın al
 * @param {string} itemName - Öğe adı
 * @param {number} fiyat - Öğe fiyatı
 * @returns {boolean} - Başarılı mı?
 */
export function buyItem(itemName, fiyat) {
    if (spendGold(fiyat)) {
        alert(`🎉 Afiyet olsun! ${itemName} satın alındı!`);
        return true;
    } else {
        const stats = getPlayerStats();
        alert(`❌ Yetersiz altın! ${fiyat} altın gerekli, senin ${stats.gold} altının var.`);
        return false;
    }
}

// ========================================
// UI UPDATES
// ========================================

/**
 * Altın gösterimini güncelle
 */
export function updateGoldDisplay() {
    const stats = getPlayerStats();
    const goldElement = document.getElementById('player-gold');
    if (goldElement) {
        goldElement.textContent = stats.gold;
    }
}

/**
 * Tüm oyuncu istatistiklerini güncelle
 */
export function updatePlayerStats() {
    updateGoldDisplay();
}

/**
 * Altın kazanma animasyonu
 * @param {number} miktar - Kazanılan altın miktarı
 */
function animateGoldGain(miktar) {
    const goldElement = document.getElementById('player-gold');
    if (!goldElement) return;

    // Parlama animasyonu
    goldElement.classList.add('gold-gain-animation');

    // +miktar göster
    const gainText = document.createElement('span');
    gainText.className = 'gold-gain-text';
    gainText.textContent = `+${miktar}`;
    gainText.style.cssText = `
        position: absolute;
        color: #ffd700;
        font-weight: bold;
        font-size: 1.2em;
        animation: goldFloat 1s ease-out forwards;
        pointer-events: none;
        z-index: 1000;
    `;

    const goldContainer = goldElement.parentElement;
    if (goldContainer) {
        goldContainer.style.position = 'relative';
        goldContainer.appendChild(gainText);

        setTimeout(() => {
            gainText.remove();
            goldElement.classList.remove('gold-gain-animation');
        }, 1000);
    }
}

/**
 * Seviye atlama bildirimi
 * @param {Object} levelUp - {oldLevel, newLevel}
 */
function showLevelUpNotification(levelUp) {
    // Basit alert (ileride daha şık bir modal yapılabilir)
    alert(`🎉 TEBRİKLER! Seviye ${levelUp.oldLevel}'den ${levelUp.newLevel}'e yükseldin!`);
}

// ========================================
// MARKET ITEMS
// ========================================

/**
 * Ödül dükkanı öğelerini getir
 * @returns {Array} - Öğe listesi
 */
export function getMarketItems() {
    return [
        {
            id: 'anime',
            name: '1 Bölüm Anime',
            emoji: '🎬',
            price: 200,
            description: '1 bölüm anime izleme hakkı'
        },
        {
            id: 'tatli',
            name: 'Tatlı/Çikolata',
            emoji: '🍫',
            price: 300,
            description: 'Tatlı veya çikolata yeme hakkı'
        },
        {
            id: 'uyku',
            name: '1 Saat Ekstra Uyku',
            emoji: '😴',
            price: 500,
            description: '1 saat ekstra uyku hakkı'
        }
    ];
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Market sistemini başlat
 */
export function initMarket() {
    debugLog('Market system initialized');
    updateGoldDisplay();
}

// ========================================
// EXPORTS
// ========================================

export default {
    getPlayerStats,
    addGold,
    addXP,
    spendGold,
    buyItem,
    updateGoldDisplay,
    updatePlayerStats,
    getMarketItems,
    initMarket
};

