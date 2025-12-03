// ========================================
// GOOGLE API CONFIGURATION
// ========================================

// Google Cloud Project Client ID
export const CLIENT_ID = '83552491335-jnkoc0bp6tsl25h1fuqitt9f793j0dnl.apps.googleusercontent.com';

export const SCOPES = [
    'https://www.googleapis.com/auth/calendar',
    'https://www.googleapis.com/auth/calendar.events',
    'https://www.googleapis.com/auth/drive.file'
].join(' ');

export const DISCOVERY_DOCS = [
    'https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest'
];

// ========================================
// NAMAZ CONFIGURATION
// ========================================

export const NAMAZ_LISTESI = [
    { id: 'sabah', name: 'Sabah', order: 1 },
    { id: 'ogle', name: 'Öğle', order: 2 },
    { id: 'ikindi', name: 'İkindi', order: 3 },
    { id: 'aksam', name: 'Akşam', order: 4 },
    { id: 'yatsi', name: 'Yatsı', order: 5 }
];

// ========================================
// SPOR CONFIGURATION
// ========================================

export const SPOR_KATEGORILERI = [
    'Göğüs',
    'Sırt',
    'Bacak',
    'Omuz',
    'Kol (Biceps)',
    'Kol (Triceps)',
    'Karın',
    'Kardiyo',
    'Diğer'
];

export const POPULER_HAREKETLER = {
    'Göğüs': [
        'Bench Press (Barbell)',
        'Incline Bench Press',
        'Decline Bench Press',
        'Dumbbell Press',
        'Dumbbell Fly',
        'Cable Crossover',
        'Push-up',
        'Dips'
    ],
    'Sırt': [
        'Deadlift',
        'Pull-up',
        'Chin-up',
        'Barbell Row',
        'Dumbbell Row',
        'Lat Pulldown',
        'Cable Row',
        'T-Bar Row',
        'Face Pull'
    ],
    'Bacak': [
        'Squat (Barbell)',
        'Front Squat',
        'Leg Press',
        'Lunges',
        'Bulgarian Split Squat',
        'Leg Extension',
        'Leg Curl',
        'Romanian Deadlift',
        'Calf Raise'
    ],
    'Omuz': [
        'Overhead Press (Barbell)',
        'Dumbbell Shoulder Press',
        'Lateral Raise',
        'Front Raise',
        'Rear Delt Fly',
        'Arnold Press',
        'Upright Row',
        'Shrugs'
    ],
    'Kol (Biceps)': [
        'Barbell Curl',
        'Dumbbell Curl',
        'Hammer Curl',
        'Preacher Curl',
        'Cable Curl',
        'Concentration Curl'
    ],
    'Kol (Triceps)': [
        'Close-Grip Bench Press',
        'Tricep Dips',
        'Overhead Tricep Extension',
        'Tricep Pushdown',
        'Skull Crusher',
        'Kickback'
    ],
    'Karın': [
        'Crunch',
        'Plank',
        'Leg Raise',
        'Russian Twist',
        'Mountain Climber',
        'Ab Wheel',
        'Cable Crunch',
        'Bicycle Crunch'
    ],
    'Kardiyo': [
        'Koşu (Treadmill)',
        'Koşu (Açık Hava)',
        'Bisiklet',
        'Yüzme',
        'Rowing Machine',
        'Jump Rope',
        'Burpees',
        'HIIT'
    ],
    'Diğer': []
};

export const SPOR_STORAGE_KEYS = {
    FAVORITE_EXERCISES: 'gunluk_sistem_favorite_exercises',
    WORKOUT_TEMPLATES: 'gunluk_sistem_workout_templates',
    LAST_WORKOUT: 'gunluk_sistem_last_workout'
};

// ========================================
// TAM ODAK (POMODORO) CONFIGURATION
// ========================================

export const TAM_ODAK = {
    // Varsayılan süreler
    calismaSuresi: 25, // dakika
    molaSuresi: 5, // dakika
    uzunMolaSuresi: 15, // dakika

    // Varsayılan pomodoro sayısı (4 pomodoro = 2 saat)
    defaultPomodoro: 4,

    // Min/Max pomodoro sayısı
    minPomodoro: 1,
    maxPomodoro: 8,

    // Günlük hedef (saat)
    gunlukHedef: 2, // 2 saat = 4 pomodoro

    // Haftalık hedef (saat)
    haftalikHedef: 14, // 7 gün × 2 saat

    // Her kaç pomodoro'da bir uzun mola
    uzunMolaAralik: 4,

    // Özelleştirme seçenekleri
    pauseYapilabilir: true,
    erkenBitirme: true,
    sesliUyari: true,
    browserNotification: true
};

export const TAM_ODAK_STORAGE_KEYS = {
    ACTIVE_SESSION: 'gunluk_sistem_active_odak_session',
    RECENT_SUBJECTS: 'gunluk_sistem_recent_subjects',
    SUBJECT_STATS: 'gunluk_sistem_subject_stats'
};

// ========================================
// OYUN CONFIGURATION
// ========================================

export const OYUNLAR = {
    lolArena: {
        id: 'lolArena',
        name: 'LoL Arena',
        emoji: '🎮',
        type: 'siralama', // 'siralama' | 'anlik' | 'sayac'
        carpan: 5, // Sıralama × 5 dakika
        minSira: 1,
        maxSira: 8
    },
    lolTFT: {
        id: 'lolTFT',
        name: 'LoL TFT',
        emoji: '♟️',
        type: 'siralama',
        carpan: 5,
        minSira: 1,
        maxSira: 8
    },
    deadCells: {
        id: 'deadCells',
        name: 'Dead Cells',
        emoji: '⚔️',
        type: 'sayac', // Her kapı basılınca
        sure: 5 // Her kapı için 5 dakika
    }
};

export const MAX_BORC = 25; // Maksimum borç süresi (dakika)

// ========================================
// TIMER CONFIGURATION
// ========================================

export const OYUN_TIMER = {
    tamEkran: true,
    pauseYapilabilir: true,
    erkenBitirme: false,
    sesliUyari: true,
    browserNotification: true
};

// ========================================
// CALENDAR IDS MANAGEMENT
// ========================================

const STORAGE_KEYS = {
    CLIENT_SECRET: 'gunluk_sistem_client_secret',
    CALENDAR_IDS: 'gunluk_sistem_calendar_ids',
    OYUN_AYARLARI: 'gunluk_sistem_oyun_ayarlari',
    AKTIF_BORC: 'gunluk_sistem_aktif_borc',
    OYUN_GECMISI: 'gunluk_sistem_oyun_gecmisi',
    USER_PREFERENCES: 'gunluk_sistem_user_preferences',
    SETUP_COMPLETED: 'gunluk_sistem_setup_completed',
    TIMER_STATE: 'gunluk_sistem_timer_state',
    ACCESS_TOKEN: 'gunluk_sistem_access_token',
    USER_INFO: 'gunluk_sistem_user_info'
};

export { STORAGE_KEYS };

// ========================================
// LOCALSTORAGE HELPER FUNCTIONS
// ========================================

/**
 * Client Secret'ı localStorage'dan al veya kullanıcıdan iste
 * @returns {string|null} Client Secret
 */
export function getClientSecret() {
    let clientSecret = localStorage.getItem(STORAGE_KEYS.CLIENT_SECRET);

    if (!clientSecret) {
        clientSecret = prompt(
            '🔐 Google Cloud Client Secret\'ınızı girin:\n\n' +
            '(Bu bilgi sadece tarayıcınızda saklanır, bir kez girilir)\n\n' +
            'Client Secret\'ı Google Cloud Console > APIs & Services > Credentials sayfasından alabilirsiniz.'
        );

        if (clientSecret) {
            localStorage.setItem(STORAGE_KEYS.CLIENT_SECRET, clientSecret.trim());
        }
    }

    return clientSecret;
}

/**
 * Calendar ID'lerini localStorage'dan al
 * @returns {Object|null} Calendar IDs objesi
 */
export function getCalendarIds() {
    const ids = localStorage.getItem(STORAGE_KEYS.CALENDAR_IDS);
    return ids ? JSON.parse(ids) : null;
}

/**
 * Calendar ID'lerini localStorage'a kaydet
 * @param {Object} ids - Calendar IDs objesi
 */
export function saveCalendarIds(ids) {
    localStorage.setItem(STORAGE_KEYS.CALENDAR_IDS, JSON.stringify(ids));
    localStorage.setItem(STORAGE_KEYS.SETUP_COMPLETED, 'true');
}

/**
 * Kurulum tamamlandı mı kontrolü
 * @returns {boolean}
 */
export function isSetupCompleted() {
    return localStorage.getItem(STORAGE_KEYS.SETUP_COMPLETED) === 'true';
}

/**
 * Oyun ayarlarını al
 * @param {string} oyunId - Oyun ID'si
 * @returns {Object} Oyun ayarları
 */
export function getOyunAyarlari(oyunId) {
    const savedAyarlar = localStorage.getItem(STORAGE_KEYS.OYUN_AYARLARI);
    const ayarlar = savedAyarlar ? JSON.parse(savedAyarlar) : {};

    // Varsayılan ayarları döndür
    return ayarlar[oyunId] || OYUNLAR[oyunId] || null;
}

/**
 * Oyun ayarlarını güncelle
 * @param {string} oyunId - Oyun ID'si
 * @param {Object} yeniAyarlar - Yeni ayarlar
 */
export function updateOyunAyarlari(oyunId, yeniAyarlar) {
    const savedAyarlar = localStorage.getItem(STORAGE_KEYS.OYUN_AYARLARI);
    const ayarlar = savedAyarlar ? JSON.parse(savedAyarlar) : {};

    ayarlar[oyunId] = { ...ayarlar[oyunId], ...yeniAyarlar };
    localStorage.setItem(STORAGE_KEYS.OYUN_AYARLARI, JSON.stringify(ayarlar));
}

/**
 * Kullanıcı tercihlerini al
 * @returns {Object} User preferences
 */
export function getUserPreferences() {
    const prefs = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
    return prefs ? JSON.parse(prefs) : {
        namazSaatleri: NAMAZ_LISTESI.reduce((acc, namaz) => {
            acc[namaz.id] = namaz.defaultTime;
            return acc;
        }, {}),
        bildirimler: true,
        sesliUyari: true,
        darkMode: 'auto' // 'auto' | 'light' | 'dark'
    };
}

/**
 * Kullanıcı tercihlerini kaydet
 * @param {Object} preferences - User preferences
 */
export function saveUserPreferences(preferences) {
    localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(preferences));
}

/**
 * Tüm localStorage verilerini temizle (çıkış için)
 */
export function clearAllData() {
    // Client secret dışında her şeyi temizle
    const clientSecret = localStorage.getItem(STORAGE_KEYS.CLIENT_SECRET);
    const calendarIds = localStorage.getItem(STORAGE_KEYS.CALENDAR_IDS);
    const setupCompleted = localStorage.getItem(STORAGE_KEYS.SETUP_COMPLETED);

    localStorage.clear();
    sessionStorage.clear();

    // Client secret ve calendar ID'lerini geri yükle (bir sonraki giriş için)
    if (clientSecret) localStorage.setItem(STORAGE_KEYS.CLIENT_SECRET, clientSecret);
    if (calendarIds) localStorage.setItem(STORAGE_KEYS.CALENDAR_IDS, calendarIds);
    if (setupCompleted) localStorage.setItem(STORAGE_KEYS.SETUP_COMPLETED, setupCompleted);
}

/**
 * Sadece session verilerini temizle (çıkış için)
 */
export function clearSessionData() {
    sessionStorage.clear();
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Bugünün tarihini al (YYYY-MM-DD formatında)
 * @returns {string}
 */
export function getTodayDate() {
    const today = new Date();
    return today.toISOString().split('T')[0];
}

/**
 * Tarihi formatla (DD Ay YYYY)
 * @param {Date|string} date
 * @returns {string}
 */
export function formatDate(date) {
    const d = typeof date === 'string' ? new Date(date) : date;
    const aylar = [
        'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
        'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
    ];

    return `${d.getDate()} ${aylar[d.getMonth()]} ${d.getFullYear()}`;
}

/**
 * Haftanın günü ismini al
 * @param {number} dayIndex - 0 (Pazar) - 6 (Cumartesi)
 * @returns {string}
 */
export function getGunAdi(dayIndex) {
    const gunler = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
    return gunler[dayIndex];
}

/**
 * Dakikayı MM:SS formatına çevir
 * @param {number} dakika
 * @returns {string}
 */
export function dakikaToMM_SS(dakika) {
    const totalSaniye = dakika * 60;
    const minutes = Math.floor(totalSaniye / 60);
    const seconds = totalSaniye % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Saniyeyi MM:SS formatına çevir
 * @param {number} saniye
 * @returns {string}
 */
export function saniyeToMM_SS(saniye) {
    const minutes = Math.floor(saniye / 60);
    const seconds = saniye % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Dakikayı saat ve dakika formatına çevir (örn: 125 → "2s 5dk")
 * @param {number} minutes - Toplam dakika
 * @returns {string} Formatlanmış süre
 */
export function formatHoursMinutes(minutes) {
    if (minutes === 0) return '0dk';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}dk`;
    if (mins === 0) return `${hours}s`;
    return `${hours}s ${mins}dk`;
}

/**
 * Saat ondalığını saat ve dakika formatına çevir (örn: 2.5 → "2s 30dk")
 * @param {number} hours - Saat (ondalık)
 * @returns {string} Formatlanmış süre
 */
export function formatDecimalHours(hours) {
    const totalMinutes = Math.round(hours * 60);
    return formatHoursMinutes(totalMinutes);
}

/**
 * Saat:Dakika formatını kontrol et (HH:MM)
 * @param {string} time
 * @returns {boolean}
 */
export function isValidTimeFormat(time) {
    return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time);
}

/**
 * Debug log (development için)
 * @param  {...any} args
 */
export function debugLog(...args) {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        console.log('[DEBUG]', ...args);
    }
}

// ========================================
// EXPORTS
// ========================================

export default {
    CLIENT_ID,
    SCOPES,
    DISCOVERY_DOCS,
    NAMAZ_LISTESI,
    SPOR_KATEGORILERI,
    POPULER_HAREKETLER,
    SPOR_STORAGE_KEYS,
    TAM_ODAK,
    TAM_ODAK_STORAGE_KEYS,
    OYUNLAR,
    MAX_BORC,
    OYUN_TIMER,
    STORAGE_KEYS,

    // Functions
    getClientSecret,
    getCalendarIds,
    saveCalendarIds,
    isSetupCompleted,
    getOyunAyarlari,
    formatHoursMinutes,
    formatDecimalHours,
    updateOyunAyarlari,
    getUserPreferences,
    saveUserPreferences,
    clearAllData,
    clearSessionData,
    getTodayDate,
    formatDate,
    getGunAdi,
    dakikaToMM_SS,
    saniyeToMM_SS,
    isValidTimeFormat,
    debugLog
};
