// ========================================
// ALTIN EKONOMİSİ MOTORU
// ========================================

import { debugLog } from './config.js';
import * as market from './market.js';

const STORAGE_KEYS = {
    STREAK_START_TIME: 'gunluk_sistem_streak_start_time',
    STREAK_DURATION: 'gunluk_sistem_streak_duration',
    LAST_ACTIVITY_TIME: 'gunluk_sistem_last_activity_time',
    LAST_INTEREST_DATE: 'gunluk_sistem_last_interest_date',
    LAST_SEASON_RESET: 'gunluk_sistem_last_season_reset',
    SEASON_HISTORY: 'gunluk_sistem_season_history',
    TOTAL_EARNED_TODAY: 'gunluk_sistem_total_earned_today'
};

const STREAK_BREAK_TIME = 15 * 60 * 1000; // 15 dakika (milisaniye)
const DAILY_INTEREST_RATE = 0.05; // %5 faiz

// Altın kazanma oranları (dakika başına)
const GOLD_RATES = {
    TIER_1: { min: 0, max: 30, rate: 10 },      // 0-30 dk: 10 Altın/dk
    TIER_2: { min: 30, max: 60, rate: 15 },     // 30-60 dk: 15 Altın/dk (1.5x)
    TIER_3: { min: 60, max: Infinity, rate: 25 } // 60+ dk: 25 Altın/dk (2.5x)
};

// ========================================
// STREAK SİSTEMİ
// ========================================

/**
 * Streak durumunu getir
 * @returns {Object} - {multiplier, duration, tier, isActive}
 */
export function getStreakStatus() {
    const streakStartTime = parseInt(localStorage.getItem(STORAGE_KEYS.STREAK_START_TIME) || '0');
    const lastActivityTime = parseInt(localStorage.getItem(STORAGE_KEYS.LAST_ACTIVITY_TIME) || '0');
    const now = Date.now();

    // Streak aktif mi kontrol et (15 dakikadan fazla ara verilmişse sıfırla)
    if (lastActivityTime > 0 && (now - lastActivityTime) > STREAK_BREAK_TIME) {
        resetStreak();
        return {
            multiplier: 1.0,
            duration: 0,
            tier: 'TIER_1',
            isActive: false
        };
    }

    // Streak süresini hesapla
    const duration = streakStartTime > 0 ? Math.floor((now - streakStartTime) / 1000 / 60) : 0; // dakika

    // Tier belirle
    let tier = 'TIER_1';
    let multiplier = 1.0;

    if (duration >= 60) {
        tier = 'TIER_3';
        multiplier = 2.5;
    } else if (duration >= 30) {
        tier = 'TIER_2';
        multiplier = 1.5;
    } else {
        tier = 'TIER_1';
        multiplier = 1.0;
    }

    return {
        multiplier,
        duration,
        tier,
        isActive: streakStartTime > 0
    };
}

/**
 * Streak'i başlat
 */
export function startStreak() {
    const streakStartTime = parseInt(localStorage.getItem(STORAGE_KEYS.STREAK_START_TIME) || '0');
    const now = Date.now();

    // Eğer streak yoksa veya kırılmışsa yeni başlat
    if (streakStartTime === 0) {
        localStorage.setItem(STORAGE_KEYS.STREAK_START_TIME, now.toString());
        debugLog('Streak started');
    }

    // Son aktivite zamanını güncelle
    localStorage.setItem(STORAGE_KEYS.LAST_ACTIVITY_TIME, now.toString());
}

/**
 * Streak'i sıfırla
 */
export function resetStreak() {
    localStorage.removeItem(STORAGE_KEYS.STREAK_START_TIME);
    localStorage.removeItem(STORAGE_KEYS.LAST_ACTIVITY_TIME);
    debugLog('Streak reset');
}

/**
 * Streak'i güncelle (timer çalışırken çağrılır)
 */
export function updateStreak() {
    const lastActivityTime = parseInt(localStorage.getItem(STORAGE_KEYS.LAST_ACTIVITY_TIME) || '0');
    const now = Date.now();

    // Eğer 15 dakikadan fazla ara verilmişse streak'i sıfırla
    if (lastActivityTime > 0 && (now - lastActivityTime) > STREAK_BREAK_TIME) {
        resetStreak();
        return;
    }

    // Streak başlatılmamışsa başlat
    const streakStartTime = parseInt(localStorage.getItem(STORAGE_KEYS.STREAK_START_TIME) || '0');
    if (streakStartTime === 0) {
        startStreak();
    } else {
        // Son aktivite zamanını güncelle
        localStorage.setItem(STORAGE_KEYS.LAST_ACTIVITY_TIME, now.toString());
    }
}

// ========================================
// ALTIN KAZANMA
// ========================================

/**
 * Çalışma süresine göre altın kazan
 * @param {number} dakika - Çalışılan dakika
 * @returns {number} - Kazanılan altın miktarı
 */
export function calculateGoldEarned(dakika) {
    let totalGold = 0;
    let remainingMinutes = dakika;

    // Tier'lere göre hesapla
    for (const tierKey of ['TIER_1', 'TIER_2', 'TIER_3']) {
        const tier = GOLD_RATES[tierKey];
        const minutesInTier = Math.min(remainingMinutes, tier.max - tier.min);

        if (minutesInTier > 0) {
            totalGold += minutesInTier * tier.rate;
            remainingMinutes -= minutesInTier;
        }

        if (remainingMinutes <= 0) break;
    }

    return Math.floor(totalGold);
}

/**
 * Anlık altın kazanma oranını hesapla (dakika başına)
 * @param {number} elapsedMinutes - Geçen dakika (opsiyonel, streak'ten alınır)
 * @returns {number} - Dakika başına altın
 */
export function getCurrentGoldRate(elapsedMinutes = null) {
    let duration = elapsedMinutes;
    
    if (duration === null) {
        const streak = getStreakStatus();
        duration = streak.duration;
    }

    if (duration < 30) {
        return GOLD_RATES.TIER_1.rate;
    } else if (duration < 60) {
        return GOLD_RATES.TIER_2.rate;
    } else {
        return GOLD_RATES.TIER_3.rate;
    }
}

/**
 * Belirli bir süre için altın kazan (timer çalışırken)
 * @param {number} seconds - Çalışılan saniye
 */
export function earnGoldForTime(seconds) {
    if (seconds <= 0) return 0;

    const minutes = seconds / 60;
    const goldEarned = calculateGoldEarned(minutes);

    if (goldEarned > 0) {
        market.addGold(goldEarned);

        // Bugünkü toplam kazancı güncelle
        const todayEarned = parseInt(localStorage.getItem(STORAGE_KEYS.TOTAL_EARNED_TODAY) || '0');
        localStorage.setItem(STORAGE_KEYS.TOTAL_EARNED_TODAY, (todayEarned + goldEarned).toString());

        debugLog(`Gold earned: ${goldEarned} (${minutes.toFixed(2)} minutes)`);
    }

    return goldEarned;
}

// ========================================
// FAİZ SİSTEMİ
// ========================================

/**
 * Günlük faiz kontrolü ve uygulama
 * @returns {boolean} - Faiz uygulandı mı?
 */
export function checkDailyInterest() {
    const lastInterestDate = localStorage.getItem(STORAGE_KEYS.LAST_INTEREST_DATE);
    const today = new Date().toDateString();

    // Bugün faiz uygulanmış mı?
    if (lastInterestDate === today) {
        return false;
    }

    const stats = market.getPlayerStats();
    if (stats.gold <= 0) {
        // Altın yoksa faiz uygulama
        localStorage.setItem(STORAGE_KEYS.LAST_INTEREST_DATE, today);
        return false;
    }

    // %5 faiz hesapla
    const interest = Math.floor(stats.gold * DAILY_INTEREST_RATE);
    
    if (interest > 0) {
        market.addGold(interest);
        localStorage.setItem(STORAGE_KEYS.LAST_INTEREST_DATE, today);
        debugLog(`Daily interest applied: +${interest} gold`);
        return true;
    }

    localStorage.setItem(STORAGE_KEYS.LAST_INTEREST_DATE, today);
    return false;
}

// ========================================
// SEZON SİSTEMİ
// ========================================

/**
 * Sezon sıfırlama kontrolü
 * @returns {boolean} - Sezon sıfırlandı mı?
 */
export function checkSeasonReset() {
    const lastReset = localStorage.getItem(STORAGE_KEYS.LAST_SEASON_RESET);
    const today = new Date();
    const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const firstOfMonthStr = firstOfMonth.toDateString();

    // Bu ay zaten sıfırlanmış mı?
    if (lastReset === firstOfMonthStr) {
        return false;
    }

    const stats = market.getPlayerStats();
    const finalGold = stats.gold;

    // Geçmiş sezon kaydını ekle
    if (lastReset && finalGold > 0) {
        const history = getSeasonHistory();
        const lastMonth = new Date(firstOfMonth);
        lastMonth.setMonth(lastMonth.getMonth() - 1);

        history.push({
            month: lastMonth.toLocaleString('tr-TR', { month: 'long', year: 'numeric' }),
            finalGold: finalGold,
            date: lastReset
        });

        // En fazla 12 sezon tut
        if (history.length > 12) {
            history.shift();
        }

        localStorage.setItem(STORAGE_KEYS.SEASON_HISTORY, JSON.stringify(history));
    }

    // Altınları sıfırla
    if (finalGold > 0) {
        const currentGold = stats.gold;
        market.spendGold(currentGold); // Tüm altını harca (sıfırla)
        debugLog(`Season reset: ${finalGold} gold saved to history`);
    }

    // Streak'i sıfırla
    resetStreak();

    // Bugünkü kazancı sıfırla
    localStorage.removeItem(STORAGE_KEYS.TOTAL_EARNED_TODAY);

    localStorage.setItem(STORAGE_KEYS.LAST_SEASON_RESET, firstOfMonthStr);
    return true;
}

/**
 * Geçmiş sezonları getir
 * @returns {Array}
 */
export function getSeasonHistory() {
    const history = localStorage.getItem(STORAGE_KEYS.SEASON_HISTORY);
    return history ? JSON.parse(history) : [];
}

// ========================================
// OYUN BEDELLERİ
// ========================================

/**
 * Oyun bedelini öde
 * @param {string} oyunId - Oyun ID'si
 * @returns {boolean} - Ödeme başarılı mı?
 */
export function payGameFee(oyunId) {
    const fees = {
        'lolArena': 500,
        'lolTFT': 500,
        'deadCells': 100
    };

    const fee = fees[oyunId];
    if (!fee) {
        debugLog('Unknown game fee:', oyunId);
        return false;
    }

    const stats = market.getPlayerStats();
    
    // Katı bakiye kontrolü - yetersizse reddet
    if (stats.gold < fee) {
        debugLog(`Insufficient balance for game fee: ${oyunId} -${fee} (Balance: ${stats.gold})`);
        return false;
    }

    // Normal ödeme
    market.spendGold(fee);
    debugLog(`Game fee paid: ${oyunId} -${fee}`);
    return true;
}

/**
 * Oyun bedelini getir
 * @param {string} oyunId - Oyun ID'si
 * @returns {number} - Bedel miktarı
 */
export function getGameFee(oyunId) {
    const fees = {
        'lolArena': 500,
        'lolTFT': 500,
        'deadCells': 100
    };

    return fees[oyunId] || 0;
}

// ========================================
// UI UPDATES
// ========================================

/**
 * Streak göstergesini güncelle
 */
export function updateStreakDisplay() {
    const streak = getStreakStatus();
    const streakElement = document.getElementById('streak-display');
    const streakMultiplier = document.getElementById('streak-multiplier');

    if (streakElement && streakMultiplier) {
        const multiplierText = `x${streak.multiplier.toFixed(1)}`;
        streakMultiplier.textContent = multiplierText;

        // Renk ve stil güncelle
        streakElement.className = 'streak-display';
        if (streak.multiplier >= 2.5) {
            streakElement.classList.add('streak-fire');
            streakElement.innerHTML = `🔥 Streak: <span id="streak-multiplier">${multiplierText}</span>`;
        } else if (streak.multiplier >= 1.5) {
            streakElement.classList.add('streak-warm');
            streakElement.innerHTML = `🔥 Streak: <span id="streak-multiplier">${multiplierText}</span>`;
        } else {
            streakElement.innerHTML = `🔥 Streak: <span id="streak-multiplier">${multiplierText}</span>`;
        }
    }
}

/**
 * Altın bakiyesini güncelle (eksi durumu için)
 */
export function updateGoldDisplay() {
    const stats = market.getPlayerStats();
    const goldElement = document.getElementById('player-gold');
    
    if (goldElement) {
        goldElement.textContent = stats.gold;
        
        // Eğer altın negatifse kırmızı yap
        if (stats.gold < 0) {
            goldElement.classList.add('negative-balance');
        } else {
            goldElement.classList.remove('negative-balance');
        }
    }
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Ekonomi sistemini başlat
 */
export function initEconomy() {
    debugLog('Economy system initialized');

    // Günlük faiz kontrolü
    checkDailyInterest();

    // Sezon sıfırlama kontrolü
    checkSeasonReset();

    // Streak göstergesini güncelle
    updateStreakDisplay();

    // Altın gösterimini güncelle
    updateGoldDisplay();
}

// ========================================
// EXPORTS
// ========================================

export default {
    // Streak
    getStreakStatus,
    startStreak,
    resetStreak,
    updateStreak,
    updateStreakDisplay,

    // Altın kazanma
    calculateGoldEarned,
    getCurrentGoldRate,
    earnGoldForTime,

    // Faiz
    checkDailyInterest,

    // Sezon
    checkSeasonReset,
    getSeasonHistory,

    // Oyun bedelleri
    payGameFee,
    getGameFee,

    // UI
    updateGoldDisplay,

    // Init
    initEconomy
};

