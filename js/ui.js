// ========================================
// USER INTERFACE & DOM MANIPULATION
// ========================================

import * as auth from './auth.js';
import * as calendar from './calendar.js';
import * as gameSystem from './gameSystem.js';
import * as sporSystem from './sporSystem.js';
import * as market from './market.js';
import * as economy from './economy.js';
import { OyunTimer, updateTimerRing, requestNotificationPermission } from './timer.js';
import {
    isSetupCompleted,
    saveCalendarIds,
    formatDate,
    NAMAZ_LISTESI,
    SPOR_KATEGORILERI,
    POPULER_HAREKETLER,
    getGunAdi,
    OYUNLAR,
    debugLog,
    formatDecimalHours
} from './config.js';

// ========================================
// GLOBAL STATE
// ========================================

let currentOyunTimer = null;
let currentOyunTimerData = null;

// Aktif oyun/borç timer state (arka planda çalışan timer)
let activeOyunTimer = null; // { oyunData, timer, startTime, isBorcOdeme }

// ========================================
// INITIALIZATION
// ========================================

/**
 * UI'ı başlat
 */
export async function initializeUI() {
    debugLog('UI initialization started');

    // Notification izni iste
    await requestNotificationPermission();

    // Auth'u başlat
    const authReady = await auth.initAuth();

    // Giriş durumunu kontrol et
    if (auth.isSignedIn()) {
        // Setup tamamlanmış mı?
        if (isSetupCompleted()) {
            await showDashboard();
        } else {
            showCalendarSetup();
        }
    } else {
        showLoginScreen();
    }

    // Event listener'ları kaydet
    setupEventListeners();

    // Market sistemini başlat
    market.initMarket();

    // Ekonomi sistemini başlat
    economy.initEconomy();

    debugLog('UI initialization completed');
}

/**
 * Event listener'ları kaydet
 */
function setupEventListeners() {
    // Login
    const signinBtn = document.getElementById('google-signin-btn');
    if (signinBtn) {
        signinBtn.addEventListener('click', handleSignIn);
    }

    // Signout
    const signoutBtn = document.getElementById('signout-btn');
    if (signoutBtn) {
        signoutBtn.addEventListener('click', handleSignOut);
    }

    // Calendar setup
    const saveCalendarsBtn = document.getElementById('save-calendars-btn');
    if (saveCalendarsBtn) {
        saveCalendarsBtn.addEventListener('click', handleSaveCalendars);
    }

    // Oyun butonları
    const btnLolArena = document.getElementById('btn-lol-arena');
    if (btnLolArena) {
        btnLolArena.addEventListener('click', () => handleOyunEkle('lolArena'));
    }

    const btnLolTFT = document.getElementById('btn-lol-tft');
    if (btnLolTFT) {
        btnLolTFT.addEventListener('click', () => handleOyunEkle('lolTFT'));
    }

    const btnDeadCells = document.getElementById('btn-dead-cells');
    if (btnDeadCells) {
        btnDeadCells.addEventListener('click', () => handleOyunEkle('deadCells'));
    }


    // Timer controls
    const timerStartBtn = document.getElementById('timer-start-btn');
    if (timerStartBtn) {
        timerStartBtn.addEventListener('click', handleTimerStart);
    }

    const timerPauseBtn = document.getElementById('timer-pause-btn');
    if (timerPauseBtn) {
        timerPauseBtn.addEventListener('click', handleTimerPause);
    }

    const timerSonraBtn = document.getElementById('timer-sonra-btn');
    if (timerSonraBtn) {
        timerSonraBtn.addEventListener('click', handleTimerSonra);
    }

    // Modal close
    const modalCloseBtn = document.getElementById('modal-close-btn');
    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', handleModalClose);
    }

    // Oyun timer modal close
    const oyunTimerCloseBtn = document.getElementById('oyun-timer-close-btn');
    if (oyunTimerCloseBtn) {
        oyunTimerCloseBtn.addEventListener('click', handleOyunTimerClose);
    }

    // ESC tuşu ile modal kapatma (sadece general modal için, oyun timer için HAYIR)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const generalModal = document.getElementById('general-modal');
            if (generalModal && generalModal.style.display !== 'none') {
                handleModalClose();
            }
            // Oyun timer modal ESC'e kapalı!
        }
    });
}

// ========================================
// LOGIN SCREEN
// ========================================

/**
 * Giriş ekranını göster
 */
export function showLoginScreen() {
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('calendar-setup-screen').style.display = 'none';
    document.getElementById('dashboard').style.display = 'none';
}

/**
 * Giriş işlemi
 */
async function handleSignIn() {
    try {
        const btn = document.getElementById('google-signin-btn');
        btn.disabled = true;
        btn.textContent = 'Giriş yapılıyor...';

        await auth.signIn();

        // Setup tamamlanmış mı?
        if (isSetupCompleted()) {
            await showDashboard();
        } else {
            showCalendarSetup();
        }
    } catch (error) {
        console.error('Sign in error:', error);
        alert('Giriş yapılamadı. Lütfen tekrar deneyin.');

        const btn = document.getElementById('google-signin-btn');
        btn.disabled = false;
        btn.innerHTML = '<svg>...</svg> Google ile Giriş Yap';
    }
}

/**
 * Çıkış işlemi
 */
function handleSignOut() {
    if (confirm('Çıkış yapmak istediğinize emin misiniz?')) {
        auth.signOut();
        showLoginScreen();
    }
}

// ========================================
// CALENDAR SETUP SCREEN
// ========================================

/**
 * Takvim kurulum ekranını göster
 */
export function showCalendarSetup() {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('calendar-setup-screen').style.display = 'block';
    document.getElementById('dashboard').style.display = 'none';
}

/**
 * Takvim ID'lerini kaydet
 */
async function handleSaveCalendars() {
    const namazId = document.getElementById('namaz-calendar-id').value.trim();
    const sporId = document.getElementById('spor-calendar-id').value.trim();
    const odakId = document.getElementById('odak-calendar-id').value.trim();
    const calismaId = document.getElementById('calisma-calendar-id').value.trim();
    const tamamlananId = document.getElementById('tamamlanan-calendar-id').value.trim();

    if (!namazId || !sporId || !odakId || !calismaId || !tamamlananId) {
        alert('Lütfen tüm takvim ID\'lerini girin.');
        return;
    }

    const calendarIds = {
        namaz: namazId,
        spor: sporId,
        tamOdak: odakId,
        duzCalisma: calismaId,
        tamamlanan: tamamlananId
    };

    saveCalendarIds(calendarIds);

    await showDashboard();
}

// ========================================
// DASHBOARD
// ========================================

/**
 * Dashboard'u göster
 */
export async function showDashboard() {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('calendar-setup-screen').style.display = 'none';
    document.getElementById('dashboard').style.display = 'block';

    // Kullanıcı bilgilerini göster
    const userInfo = auth.getCachedUserInfo();
    if (userInfo) {
        document.getElementById('user-email').textContent = userInfo.email;
    }

    // Bugünün tarihini göster
    const today = new Date();
    document.getElementById('current-date').textContent = formatDate(today);

    // Bölümleri render et
    await renderNamazSection();
    await renderSporSection();
    await renderOdakSection();
    renderOyunSection();
    await renderStatsSection();
    renderMarketSection();

    // Streak göstergesini güncelle
    economy.updateStreakDisplay();
    economy.updateGoldDisplay();

    // Bugün için namaz oluştur (eğer yoksa)
    const namazCreated = await calendar.checkTodayNamazCreated();
    if (!namazCreated) {
        try {
            await calendar.createDailyNamazEvents();
            await renderNamazSection(); // Yeniden render
        } catch (error) {
            console.error('Namaz oluşturma hatası:', error);
        }
    }
}

// ========================================
// NAMAZ SECTION
// ========================================

/**
 * Namaz bölümünü render et
 */
export async function renderNamazSection() {
    const container = document.getElementById('namaz-list');
    const statsContainer = document.getElementById('namaz-stats');

    try {
        const events = await calendar.getTodayNamazEvents();

        if (events.length === 0) {
            container.innerHTML = '<p class="text-secondary">Bugün için namaz etkinlikleri oluşturuluyor...</p>';
            return;
        }

        // Liste görünümü
        container.innerHTML = '';

        // Sıraya göre sırala
        const sortedEvents = events.sort((a, b) => {
            const orderA = a.extendedProperties?.private?.order || 0;
            const orderB = b.extendedProperties?.private?.order || 0;
            return orderA - orderB;
        });

        sortedEvents.forEach(event => {
            const namazId = event.extendedProperties?.private?.namazId;
            const status = event.extendedProperties?.private?.status || 'pending';

            const namaz = NAMAZ_LISTESI.find(n => n.id === namazId);
            if (!namaz) return;

            // Durum metni
            let statusText = 'Bekliyor';
            let statusClass = 'pending';
            if (status === 'completed') {
                statusText = '✅ Kılındı';
                statusClass = 'completed';
            } else if (status === 'kaza') {
                statusText = '🕌 Kaza';
                statusClass = 'kaza';
            }

            const namazRow = document.createElement('div');
            namazRow.className = `namaz-row ${statusClass}`;

            namazRow.innerHTML = `
                <span class="namaz-name">${namaz.name}</span>
                <div class="namaz-status">
                    <button class="btn-icon" data-event-id="${event.id}" data-action="completed"
                            ${status !== 'pending' ? 'disabled' : ''} title="Kılındı">
                        ✅
                    </button>
                    <button class="btn-icon" data-event-id="${event.id}" data-action="kaza"
                            ${status !== 'pending' ? 'disabled' : ''} title="Kaza">
                        🕌
                    </button>
                    <span class="status-label">${statusText}</span>
                </div>
            `;

            // Event listeners
            namazRow.querySelectorAll('.btn-icon').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    const eventId = e.target.dataset.eventId;
                    const action = e.target.dataset.action;
                    const isKaza = action === 'kaza';

                    try {
                        await calendar.markNamazCompleted(eventId, isKaza);
                        await renderNamazSection(); // Yeniden render
                        await renderStatsSection();
                    } catch (error) {
                        console.error('Namaz işaretleme hatası:', error);
                        alert('İşlem başarısız oldu.');
                    }
                });
            });

            container.appendChild(namazRow);
        });

        // İstatistikleri render et
        await renderNamazStats(statsContainer);

    } catch (error) {
        console.error('Namaz render error:', error);
        container.innerHTML = '<p class="text-danger">Namaz verileri yüklenemedi.</p>';
    }
}

/**
 * Namaz istatistiklerini render et
 */
async function renderNamazStats(container) {
    try {
        // Verileri çek
        const [streak, monthly, allTime] = await Promise.all([
            calendar.getNamazStreak(),
            calendar.getMonthlyNamazStats(),
            calendar.getAllTimeNamazStats()
        ]);

        // Haftalık veri (mevcut fonksiyondan)
        const weeklyStats = await calendar.getWeeklyStats();
        const weekly = weeklyStats.namaz;

        container.innerHTML = `
            <div class="namaz-stats-grid">
                <!-- Seri -->
                <div class="stat-card streak">
                    <div class="stat-icon">🔥</div>
                    <div class="stat-content">
                        <div class="stat-value">${streak.days} gün</div>
                        <div class="stat-label">Kesintisiz Seri</div>
                        ${streak.lastBreakDate ? `<div class="stat-detail">Son kopuş: ${formatDate(streak.lastBreakDate)}</div>` : ''}
                    </div>
                </div>

                <!-- Haftalık -->
                <div class="stat-card weekly">
                    <div class="stat-icon">📅</div>
                    <div class="stat-content">
                        <div class="stat-value">${weekly.completed + weekly.kaza}/${weekly.total}</div>
                        <div class="stat-label">Bu Hafta</div>
                        <div class="stat-detail">
                            ${weekly.completed} kılındı, ${weekly.kaza} kaza
                        </div>
                        <div class="stat-progress">
                            <div class="stat-progress-bar" style="width: ${weekly.total > 0 ? ((weekly.completed + weekly.kaza) / weekly.total * 100) : 0}%"></div>
                        </div>
                    </div>
                </div>

                <!-- Aylık -->
                ${monthly ? `
                <div class="stat-card monthly">
                    <div class="stat-icon">📊</div>
                    <div class="stat-content">
                        <div class="stat-value">${monthly.completed + monthly.kaza}/${monthly.total} (%${monthly.percentage})</div>
                        <div class="stat-label">Bu Ay</div>
                        <div class="stat-detail">
                            ${monthly.fullDays} tam gün, ${monthly.kazaDays} kaza günü
                        </div>
                    </div>
                </div>
                ` : ''}

                <!-- Tüm Zamanlar -->
                ${allTime ? `
                <div class="stat-card alltime">
                    <div class="stat-icon">📈</div>
                    <div class="stat-content">
                        <div class="stat-value">${allTime.completed + allTime.kaza}/${allTime.total} (%${allTime.percentage})</div>
                        <div class="stat-label">Tüm Zamanlar</div>
                        ${allTime.startDate ? `<div class="stat-detail">Başlangıç: ${formatDate(allTime.startDate)}</div>` : ''}
                    </div>
                </div>
                ` : ''}
            </div>
        `;
    } catch (error) {
        console.error('Namaz stats render error:', error);
        container.innerHTML = '<p class="text-danger">İstatistikler yüklenemedi.</p>';
    }
}

// ========================================
// SPOR SECTION
// ========================================

/**
 * Spor bölümünü render et
 */
export async function renderSporSection() {
    const container = document.getElementById('spor-content');
    const statsContainer = document.getElementById('spor-stats');

    try {
        const todayWorkouts = await calendar.getTodayWorkouts();

        // Ana butonlar
        const buttonsHtml = `
            <div class="spor-actions">
                <button id="workout-create-btn" class="btn btn-primary">➕ Yeni Program</button>
                <button id="workout-template-btn" class="btn btn-secondary">📋 Şablonlar</button>
                <button id="workout-favorites-btn" class="btn btn-secondary">⭐ Favoriler</button>
            </div>
        `;

        // Bugünün workout'ları
        let workoutsHtml = '';
        if (todayWorkouts.length > 0) {
            workoutsHtml = '<div class="workout-list">';
            todayWorkouts.forEach(workout => {
                const props = workout.extendedProperties?.private;
                const exercises = props?.exercises ? JSON.parse(props.exercises) : [];
                const startTime = new Date(workout.start.dateTime);
                const timeStr = startTime.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
                const status = props?.status || 'planned';
                const statusEmoji = status === 'completed' ? '✅' : status === 'in_progress' ? '🏋️' : '⏳';
                const statusText = status === 'completed' ? 'Tamamlandı' : status === 'in_progress' ? 'Devam Ediyor' : 'Planlandı';

                workoutsHtml += `
                    <div class="workout-card ${status}" data-workout-id="${workout.id}">
                        <div class="workout-header">
                            <h4>${statusEmoji} ${props?.programName || 'Workout'}</h4>
                            <span class="workout-time">${timeStr}</span>
                        </div>
                        <div class="workout-info">
                            <span>📝 ${exercises.length} egzersiz</span>
                            <span>💪 ${props?.completedSets || 0}/${props?.totalSets || 0} set</span>
                            <span class="status-badge">${statusText}</span>
                        </div>
                        <div class="workout-actions">
                            ${status !== 'completed' ? `<button class="btn-sm btn-primary" onclick="window.startWorkout('${workout.id}')">Başla</button>` : ''}
                            <button class="btn-sm btn-secondary" onclick="window.viewWorkoutDetails('${workout.id}')">Detay</button>
                        </div>
                    </div>
                `;
            });
            workoutsHtml += '</div>';
        } else {
            workoutsHtml = '<p class="empty-state">Bugün için workout planlanmamış. Yeni program oluştur!</p>';
        }

        container.innerHTML = buttonsHtml + workoutsHtml;

        // İstatistikler
        await renderSporStats(statsContainer);

        // Event listeners
        document.getElementById('workout-create-btn').addEventListener('click', showWorkoutCreateModal);
        document.getElementById('workout-template-btn').addEventListener('click', showTemplatesModal);
        document.getElementById('workout-favorites-btn').addEventListener('click', showFavoritesModal);

    } catch (error) {
        console.error('Spor render error:', error);
        container.innerHTML = '<p class="text-danger">Spor verileri yüklenemedi.</p>';
    }
}

/**
 * Spor istatistiklerini render et
 */
async function renderSporStats(container) {
    try {
        const weeklyStats = await calendar.getWeeklyWorkoutStats();

        const completionRate = weeklyStats.total > 0
            ? Math.round((weeklyStats.completed / weeklyStats.total) * 100)
            : 0;

        const setCompletionRate = weeklyStats.totalSets > 0
            ? Math.round((weeklyStats.completedSets / weeklyStats.totalSets) * 100)
            : 0;

        container.innerHTML = `
            <div class="spor-stats-grid">
                <div class="stat-card weekly">
                    <div class="stat-icon">📅</div>
                    <div class="stat-content">
                        <div class="stat-value">${weeklyStats.completed}/${weeklyStats.total}</div>
                        <div class="stat-label">Bu Hafta</div>
                        <div class="stat-progress">
                            <div class="stat-progress-bar" style="width: ${completionRate}%"></div>
                        </div>
                    </div>
                </div>
                <div class="stat-card sets">
                    <div class="stat-icon">💪</div>
                    <div class="stat-content">
                        <div class="stat-value">${weeklyStats.completedSets}/${weeklyStats.totalSets}</div>
                        <div class="stat-label">Set Tamamlama</div>
                        <div class="stat-progress">
                            <div class="stat-progress-bar" style="width: ${setCompletionRate}%"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Spor stats error:', error);
        container.innerHTML = '<p class="text-danger">İstatistikler yüklenemedi.</p>';
    }
}

/**
 * Yeni workout oluşturma modalı
 */
function showWorkoutCreateModal() {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const templates = sporSystem.getWorkoutTemplates();
    const lastWorkout = sporSystem.getLastWorkout();

    let quickStartHtml = '';
    if (templates.length > 0 || lastWorkout) {
        quickStartHtml = '<div class="quick-start-section"><h4>Hızlı Başlat</h4><div class="quick-buttons">';

        if (lastWorkout) {
            quickStartHtml += '<button class="btn btn-sm btn-outline" onclick="window.loadLastWorkout()">🔄 Son Workout</button>';
        }

        templates.slice(0, 3).forEach(tpl => {
            quickStartHtml += `<button class="btn btn-sm btn-outline" onclick="window.loadTemplate('${tpl.id}')">📋 ${tpl.name}</button>`;
        });

        quickStartHtml += '</div></div>';
    }

    showModal('💪 Yeni Workout Programı', `
        ${quickStartHtml}

        <div class="workout-create-form">
            <div class="form-group">
                <label for="workout-date">Tarih:</label>
                <input type="date" id="workout-date" value="${todayStr}">
            </div>
            <div class="form-group">
                <label for="workout-time">Başlangıç Saati:</label>
                <input type="time" id="workout-time" value="${currentTime}">
            </div>
            <div class="form-group">
                <label for="workout-name">Program Adı (opsiyonel):</label>
                <input type="text" id="workout-name" placeholder="Örn: Göğüs-Triceps">
            </div>
            <div class="form-group">
                <label>Egzersizler:</label>
                <div id="exercises-list" class="exercises-list">
                    <p class="text-muted">Egzersiz eklemek için aşağıdaki butonu kullan</p>
                </div>
                <button type="button" class="btn btn-sm btn-secondary" onclick="window.showAddExerciseModal()">➕ Egzersiz Ekle</button>
            </div>
            <div class="form-group">
                <label for="workout-diet">Diyet Planı (opsiyonel):</label>
                <textarea id="workout-diet" rows="3" placeholder="Örn: 200g tavuk, 100g pilav, salata"></textarea>
            </div>
            <div class="form-group">
                <label for="workout-notes">Notlar (opsiyonel):</label>
                <textarea id="workout-notes" rows="2" placeholder="Ek notlar..."></textarea>
            </div>
            <div class="form-group">
                <label>
                    <input type="checkbox" id="save-as-template">
                    Şablon olarak kaydet
                </label>
            </div>
        </div>
    `, [
        { text: 'İptal', className: 'btn-secondary', onClick: closeModal },
        { text: 'Oluştur', className: 'btn-primary', onClick: handleWorkoutCreate }
    ]);

    // Global exercises array for this modal
    window.currentWorkoutExercises = [];
}

/**
 * Workout oluşturma işlemi
 */
async function handleWorkoutCreate() {
    const date = document.getElementById('workout-date').value;
    const time = document.getElementById('workout-time').value;
    const name = document.getElementById('workout-name').value;
    const diet = document.getElementById('workout-diet').value;
    const notes = document.getElementById('workout-notes').value;
    const saveAsTemplate = document.getElementById('save-as-template').checked;
    const exercises = window.currentWorkoutExercises || [];

    if (!date || !time) {
        alert('Lütfen tarih ve saat seçin.');
        return;
    }

    if (exercises.length === 0) {
        alert('En az bir egzersiz eklemelisiniz.');
        return;
    }

    try {
        // Toplam tahmini süre (her set ~2dk)
        const totalSets = exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
        const estimatedDuration = totalSets * 2;

        await calendar.createWorkoutProgram({
            date,
            programName: name,
            exercises,
            diet,
            notes,
            startTime: time,
            estimatedDuration
        });

        // Eğer şablon olarak kaydedilecekse
        if (saveAsTemplate && name) {
            sporSystem.createWorkoutTemplate({
                name,
                exercises,
                diet,
                notes
            });
        }

        // Son workout olarak kaydet
        sporSystem.saveLastWorkout({ exercises, diet, notes });

        closeModal();
        await renderSporSection();
        alert('Workout programı oluşturuldu! 💪');

        window.currentWorkoutExercises = [];
    } catch (error) {
        console.error('Workout oluşturma hatası:', error);
        alert('Workout oluşturulamadı.');
    }
}

// ========================================
// TAM ODAK SECTION (YENİ BASİT TASARIM)
// ========================================

// Global state for focus timer
let focusTimerInterval = null;
let focusStartTime = null;
let accumulatedGold = 0;
let isFocusActive = false;

/**
 * Tam odak bölümünü render et (basit tasarım)
 */
export async function renderOdakSection() {
    const container = document.getElementById('odak-content');
    const statsContainer = document.getElementById('odak-stats');

    // Eğer timer aktifse aktif arayüzü göster
    if (isFocusActive && focusStartTime) {
        renderActiveFocusUI(container);
    } else {
        renderIdleFocusUI(container);
    }

    // İstatistikler (basitleştirilmiş)
    renderOdakStatsSimple(statsContainer);
}

/**
 * Boşta durum arayüzü (tek buton)
 */
function renderIdleFocusUI(container) {
    container.innerHTML = `
        <div class="focus-idle-container">
            <button id="focus-start-btn" class="btn-focus-start">
                🔥 ODAKLAN VE KAZAN
            </button>
        </div>
    `;

    // Event listener
    const startBtn = document.getElementById('focus-start-btn');
    if (startBtn) {
        startBtn.addEventListener('click', startFocusTimer);
    }
}

/**
 * Aktif timer arayüzü
 */
function renderActiveFocusUI(container) {
    const elapsed = Math.floor((Date.now() - focusStartTime) / 1000);
    const hours = Math.floor(elapsed / 3600);
    const minutes = Math.floor((elapsed % 3600) / 60);
    const seconds = elapsed % 60;
    const timeStr = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    const streak = economy.getStreakStatus();
    const streakClass = streak.multiplier >= 2.5 ? 'streak-fire' : streak.multiplier >= 1.5 ? 'streak-warm' : '';

    container.innerHTML = `
        <div class="focus-active-container">
            <div class="focus-timer-display" id="focus-timer-display">${timeStr}</div>
            
            <div class="focus-stats">
                <div class="focus-stat-item">
                    <span class="focus-stat-label">Mevcut Kazanç:</span>
                    <span class="focus-stat-value" id="focus-gold-display">🟡 0 Altın</span>
                </div>
                <div class="focus-stat-item ${streakClass}">
                    <span class="focus-stat-label">⚡ Streak Çarpanı:</span>
                    <span class="focus-stat-value" id="focus-streak-display">x${streak.multiplier.toFixed(1)}</span>
                </div>
            </div>

            <button id="focus-stop-btn" class="btn-focus-stop">
                ⛔ Bitir ve Topla
            </button>
        </div>
    `;

    // Event listener
    const stopBtn = document.getElementById('focus-stop-btn');
    if (stopBtn) {
        stopBtn.addEventListener('click', stopFocusTimer);
    }
}

/**
 * Odak timer'ı başlat
 */
function startFocusTimer() {
    focusStartTime = Date.now();
    accumulatedGold = 0;
    isFocusActive = true;
    economy.startStreak();

    // UI'yi güncelle
    renderOdakSection();

    // Timer interval'i başlat
    focusTimerInterval = setInterval(() => {
        updateFocusTimer();
    }, 1000);

    debugLog('Focus timer started');
}

/**
 * Odak timer'ı güncelle
 */
function updateFocusTimer() {
    if (!focusStartTime || !isFocusActive) return;

    const elapsed = Math.floor((Date.now() - focusStartTime) / 1000);
    const hours = Math.floor(elapsed / 3600);
    const minutes = Math.floor((elapsed % 3600) / 60);
    const seconds = elapsed % 60;
    const timeStr = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    // Timer display'i güncelle
    const timerDisplay = document.getElementById('focus-timer-display');
    if (timerDisplay) {
        timerDisplay.textContent = timeStr;
    }

    // Streak güncelle
    economy.updateStreak();
    const streak = economy.getStreakStatus();

    // Streak display'i güncelle
    const streakDisplay = document.getElementById('focus-streak-display');
    if (streakDisplay) {
        streakDisplay.textContent = `x${streak.multiplier.toFixed(1)}`;
        
        // Renk güncelle
        const statItem = streakDisplay.closest('.focus-stat-item');
        if (statItem) {
            statItem.className = 'focus-stat-item';
            if (streak.multiplier >= 2.5) {
                statItem.classList.add('streak-fire');
            } else if (streak.multiplier >= 1.5) {
                statItem.classList.add('streak-warm');
            }
        }
    }

    // Altın kazanma hesapla (her saniye)
    const minutesElapsed = elapsed / 60;
    const newAccumulatedGold = economy.calculateGoldEarned(minutesElapsed);

    // Her saniye güncelle (koşul kaldırıldı - her zaman güncelle)
    accumulatedGold = newAccumulatedGold;
    
    // Gold display'i güncelle
    const goldDisplay = document.getElementById('focus-gold-display');
    if (goldDisplay) {
        goldDisplay.textContent = `🟡 ${accumulatedGold} Altın`;
        
        // Görsel geri bildirim: Altın arttığında parlaklık animasyonu
        if (newAccumulatedGold > 0) {
            goldDisplay.classList.add('gold-gain-pulse');
            setTimeout(() => {
                goldDisplay.classList.remove('gold-gain-pulse');
            }, 500);
        }
    }
}

/**
 * Odak timer'ı durdur ve altını topla
 */
function stopFocusTimer() {
    if (!isFocusActive) return;

    // Timer'ı durdur
    if (focusTimerInterval) {
        clearInterval(focusTimerInterval);
        focusTimerInterval = null;
    }

    // Biriken altını ekle
    if (accumulatedGold > 0) {
        // Ana cüzdana ekle
        market.addGold(accumulatedGold);
        
        // Üst bar'daki altın göstergesini güncelle
        market.updateGoldDisplay();
        economy.updateGoldDisplay();
        
        // Bugünkü toplam kazancı güncelle
        const todayEarned = parseInt(localStorage.getItem('gunluk_sistem_total_earned_today') || '0');
        localStorage.setItem('gunluk_sistem_total_earned_today', (todayEarned + accumulatedGold).toString());
        
        // Görsel geri bildirim: Üst bar'da altın animasyonu
        const topGoldDisplay = document.getElementById('player-gold');
        if (topGoldDisplay) {
            topGoldDisplay.classList.add('gold-gain-animation');
            setTimeout(() => {
                topGoldDisplay.classList.remove('gold-gain-animation');
            }, 1000);
        }
        
        alert(`🎉 Tebrikler! ${accumulatedGold} Altın kazandın! 💰`);
    } else {
        alert('Henüz altın kazanmadın. Biraz daha çalış! 💪');
    }

    // State'i sıfırla
    isFocusActive = false;
    focusStartTime = null;
    accumulatedGold = 0;

    // UI'yi güncelle
    renderOdakSection();
    
    debugLog('Focus timer stopped');
}

/**
 * Basitleştirilmiş istatistikler
 */
function renderOdakStatsSimple(container) {
    if (!container) return;

    // Bugünkü toplam kazanç (localStorage'dan)
    const todayEarned = parseInt(localStorage.getItem('gunluk_sistem_total_earned_today') || '0');

    container.innerHTML = `
        <div class="odak-stats-simple">
            <div class="stat-card">
                <div class="stat-icon">💰</div>
                <div class="stat-content">
                    <div class="stat-value">${todayEarned}</div>
                    <div class="stat-label">Bugün Kazanılan Altın</div>
                </div>
            </div>
        </div>
    `;
}


// Eski timer fonksiyonları kaldırıldı - yeni basit sistem kullanılıyor

// ========================================
// OYUN SECTION
// ========================================

/**
 * Oyun bölümünü render et
 */
export function renderOyunSection() {
    renderActiveOyunTimer(); // Aktif timer göstergesi
    renderBugunOyunlar();
}

/**
 * Aktif oyun timer göstergesini render et
 */
function renderActiveOyunTimer() {
    const container = document.getElementById('oyun-section');
    let existingIndicator = container.querySelector('.active-game-timer-indicator');

    // Mevcut göstergeyi temizle
    if (existingIndicator) {
        existingIndicator.remove();
    }

    // Aktif timer yoksa çık
    if (!activeOyunTimer) return;

    const state = activeOyunTimer.timer.getState();
    const timerType = activeOyunTimer.isBorcOdeme ? '⚠️ Borç Ödeme' : `🎮 ${activeOyunTimer.oyunData.kayit.oyunAdi}`;

    const indicator = document.createElement('div');
    indicator.className = 'active-game-timer-indicator';
    indicator.innerHTML = `
        <div class="active-timer-info">
            <span class="timer-type">${timerType}</span>
            <span class="timer-countdown" id="active-game-timer-display">${state.kalanSureFormatted}</span>
        </div>
        <button class="btn-sm btn-primary" onclick="window.showActiveGameTimer()">📱 Göster</button>
    `;

    // Oyun butonlarının altına ekle
    const oyunButtons = container.querySelector('.oyun-buttons');
    if (oyunButtons) {
        oyunButtons.insertAdjacentElement('afterend', indicator);
    }
}


/**
 * Bugünkü oyunları render et
 */
function renderBugunOyunlar() {
    const container = document.getElementById('bugun-oyunlar');
    const bugun = gameSystem.bugunOyunlariGetir();

    if (bugun.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary);">Henüz oyun kaydı yok.</p>';
        return;
    }

    container.innerHTML = '';

    bugun.forEach(kayit => {
        const item = document.createElement('div');
        item.className = 'oyun-card';

        if (kayit.tamamlandi) {
            item.classList.add('completed');
        }

        let detay = '';
        const oyunAyar = gameSystem.tumOyunlariGetir().find(o => o.id === kayit.oyunId);
        if (oyunAyar && oyunAyar.type === 'siralama') {
            detay = `Sıra: ${kayit.veri}`;
        } else if (oyunAyar && oyunAyar.type === 'sayac') {
            detay = 'Kapı geçildi';
        }

        const notHtml = kayit.not ? `<p class="oyun-note">💬 ${kayit.not}</p>` : '';

        item.innerHTML = `
            <div class="oyun-card-header">
                <div class="oyun-card-title">
                    <span class="oyun-emoji">${oyunAyar?.emoji || '🎮'}</span>
                    <div class="oyun-card-info">
                        <h4>${kayit.oyunAdi}</h4>
                        <p class="oyun-detail">${detay} • ${kayit.saat}</p>
                    </div>
                </div>
                <div class="oyun-card-actions">
                    <span class="oyun-item-badge ${kayit.tamamlandi ? 'completed' : 'pending'}">
                        ${kayit.tamamlandi ? '✅' : '⏳'} ${kayit.sure}dk
                    </span>
                    <button class="btn-icon btn-danger" onclick="window.deleteOyun(${kayit.olusturulma})" title="Sil">
                        🗑️
                    </button>
                </div>
            </div>
            ${notHtml}
        `;

        container.appendChild(item);
    });
}

/**
 * Oyun ekleme işlemi (Basitleştirilmiş - Sadece ödeme yap)
 */
function handleOyunEkle(oyunId) {
    const oyunAyar = gameSystem.tumOyunlariGetir().find(o => o.id === oyunId);

    if (!oyunAyar) {
        alert('Oyun bulunamadı.');
        return;
    }

    // Altın bedelini kontrol et ve öde
    const fee = economy.getGameFee(oyunId);
    const stats = market.getPlayerStats();
    
    // Katı bakiye kontrolü - yetersizse direkt reddet
    if (stats.gold < fee) {
        alert(`⛔ Yetersiz Bakiye! ${fee} altın gerekli, senin ${stats.gold} altının var.`);
        return;
    }

    // Bedeli öde
    const paymentSuccess = economy.payGameFee(oyunId);
    if (!paymentSuccess) {
        alert('⛔ Ödeme başarısız!');
        return;
    }
    
    // Altın gösterimini güncelle
    economy.updateGoldDisplay();
    
    // İyi eğlenceler mesajı
    alert(`🎮 İyi eğlenceler! ${oyunAyar.emoji} ${oyunAyar.name} için ${fee} altın ödendi.`);
}

/**
 * Oyun kaydını sil
 */
window.deleteOyun = function(olusturulma) {
    if (!confirm('Bu oyun kaydını silmek istediğinize emin misiniz?')) {
        return;
    }

    gameSystem.oyunKayitSil(olusturulma);
    renderOyunSection();
}

/**
 * Oyun timer oluştur ve modal aç
 */
function createOyunTimer(oyunId, veri, not = '') {
    const oyunData = gameSystem.oyunEkle(oyunId, veri, not);

    // Timer modal aç
    showOyunTimerModal(oyunData.sure, oyunData);
}

/**
 * Oyun timer modalını göster (TAM EKRAN)
 */
export function showOyunTimerModal(sureDakika, oyunData) {
    const modal = document.getElementById('oyun-timer-modal');
    const oyunAdi = document.getElementById('timer-oyun-adi');
    const oyunDetay = document.getElementById('timer-oyun-detay');
    const countdown = document.getElementById('timer-countdown');
    const ringProgress = document.getElementById('timer-ring-progress');

    oyunAdi.textContent = `${oyunData.kayit.oyunAdi}`;

    const oyunAyar = gameSystem.tumOyunlariGetir().find(o => o.id === oyunData.oyunId);
    if (oyunAyar && oyunAyar.type === 'siralama') {
        oyunDetay.textContent = `Sıra ${oyunData.kayit.veri} → ${sureDakika} dakika`;
    } else {
        oyunDetay.textContent = `${sureDakika} dakika çalışma`;
    }

    countdown.textContent = `${sureDakika}:00`;
    updateTimerRing(0, ringProgress);

    // Timer oluştur
    currentOyunTimer = new OyunTimer(sureDakika, oyunData.oyunId, oyunData);
    currentOyunTimerData = oyunData;

    // Active timer state'e kaydet
    activeOyunTimer = {
        oyunData,
        timer: currentOyunTimer,
        startTime: Date.now(),
        isBorcOdeme: oyunData.oyunId === 'borc'
    };

    currentOyunTimer.onTick((state) => {
        countdown.textContent = state.kalanSureFormatted;
        updateTimerRing(state.progress, ringProgress);

        // Aktif gösterge de varsa güncelle
        const activeDisplay = document.getElementById('active-game-timer-display');
        if (activeDisplay) {
            activeDisplay.textContent = state.kalanSureFormatted;
        }
    });

    currentOyunTimer.onComplete((state) => {
        // Oyun kaydını tamamlandı olarak işaretle
        if (oyunData.oyunId !== 'borc') {
            gameSystem.oyunKayitGuncelle(oyunData.kayit.olusturulma, { tamamlandi: true });
        }

        closeOyunTimerModal();
        activeOyunTimer = null; // Aktif timer temizle
        currentOyunTimer = null;
        currentOyunTimerData = null;

        alert('🎉 Çalışma tamamlandı! Oyuna dönebilirsin!');

        renderOyunSection();
    });

    modal.style.display = 'flex';

    // ESC tuşunu devre dışı bırak (modal içinde)
    modal.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
        }
    });
}

/**
 * Oyun timer modal X butonuna basınca
 */
function handleOyunTimerClose() {
    // Eğer timer çalışıyorsa, sadece modalı kapat (timer devam etsin)
    if (activeOyunTimer && currentOyunTimer && currentOyunTimer.isRunning) {
        const modal = document.getElementById('oyun-timer-modal');
        modal.style.display = 'none';
        // Timer arka planda çalışmaya devam eder
        renderOyunSection(); // Aktif timer göstergesini göster
    } else {
        // Timer çalışmıyorsa, tamamen kapat
        closeOyunTimerModal();
    }
}

/**
 * Aktif oyun timer'ı göster (tekrar modal aç)
 */
window.showActiveGameTimer = function() {
    if (!activeOyunTimer) return;

    const modal = document.getElementById('oyun-timer-modal');
    modal.style.display = 'flex';
};

/**
 * Oyun timer modalını kapat (tamamen)
 */
export function closeOyunTimerModal() {
    const modal = document.getElementById('oyun-timer-modal');
    modal.style.display = 'none';

    if (currentOyunTimer) {
        currentOyunTimer.forceStop();
        currentOyunTimer = null;
    }

    currentOyunTimerData = null;
    activeOyunTimer = null; // Aktif timer temizle

    // Butonları sıfırla
    document.getElementById('timer-start-btn').style.display = 'inline-flex';
    document.getElementById('timer-pause-btn').style.display = 'none';

    renderOyunSection(); // Göstergeyi kaldır
}

/**
 * Timer başlat butonu
 */
function handleTimerStart() {
    if (!currentOyunTimer) return;

    currentOyunTimer.start();

    document.getElementById('timer-start-btn').style.display = 'none';
    document.getElementById('timer-pause-btn').style.display = 'inline-flex';
}

/**
 * Timer pause butonu
 */
function handleTimerPause() {
    if (!currentOyunTimer) return;

    if (currentOyunTimer.getState().isPaused) {
        currentOyunTimer.resume();
        document.getElementById('timer-pause-btn').textContent = '⏸ PAUSE';
    } else {
        currentOyunTimer.pause();
        document.getElementById('timer-pause-btn').textContent = '▶ DEVAM';
    }
}

/**
 * Timer sonra çalışacağım (borca ekle)
 */
function handleTimerSonra() {
    if (!currentOyunTimer || !currentOyunTimerData) return;

    const sure = currentOyunTimerData.sure;

    // Borca ekle
    gameSystem.borcEkle(
        currentOyunTimerData.oyunId,
        sure,
        { oyunAdi: currentOyunTimerData.oyunAdi }
    );

    closeOyunTimerModal();
    renderOyunSection();

    alert(`${sure} dakika borca eklendi.`);
}

/**
 * Borç düzenleme işlemi
 */
function handleBorcEdit() {
    const borc = gameSystem.aktifBorcGetir();

    showModal('✏️ Borcu Düzenle', `
        <div class="form-group">
            <label for="borc-manuel">Borç (dakika):</label>
            <input type="number" id="borc-manuel" min="0" max="25" value="${borc.toplam}" />
            <p style="font-size: 0.875rem; color: var(--text-secondary); margin-top: 0.5rem;">
                Mevcut borç: ${borc.toplam} dakika. Yeni değer 0-25 arasında olmalıdır.
            </p>
        </div>
    `, [
        { text: 'İptal', className: 'btn-secondary', onClick: closeModal },
        { text: 'Kaydet', className: 'btn-primary', onClick: () => {
            const yeniBorc = parseInt(document.getElementById('borc-manuel').value);
            if (isNaN(yeniBorc) || yeniBorc < 0 || yeniBorc > 25) {
                alert('Geçersiz değer! Borç 0-25 arasında olmalıdır.');
                return;
            }
            gameSystem.borcManuelAyarla(yeniBorc);
            closeModal();
            renderOyunSection();
            alert(`Borç ${yeniBorc} dakikaya ayarlandı.`);
        }}
    ]);
}

/**
 * Borç ödeme işlemi
 */
function handleBorcOde() {
    const borc = gameSystem.aktifBorcGetir();

    if (borc.toplam === 0) {
        alert('Borç yok! 🎉');
        return;
    }

    showOyunTimerModal(borc.toplam, {
        oyunId: 'borc',
        oyunAdi: 'Borç Ödeme',
        sure: borc.toplam,
        kayit: {
            oyunAdi: 'Borç Ödeme',
            olusturulma: Date.now()
        }
    });

    // Borç ödeme timer'ı tamamlandığında (onComplete zaten showOyunTimerModal'da set ediliyor)
    // Ama borç ödeme için özel işlem yapmalıyız
    const originalOnComplete = currentOyunTimer.callbacks.onComplete;
    currentOyunTimer.onComplete((state) => {
        gameSystem.borcOde(borc.toplam);
        closeOyunTimerModal();
        renderOyunSection();
        alert('🎉 Borç ödendi! Artık yeni oyun ekleyebilirsin!');
    });
}

// ========================================
// STATS SECTION
// ========================================

/**
 * İstatistikler bölümünü render et
 */
export async function renderStatsSection() {
    const container = document.getElementById('stats-content');

    try {
        const calendarStats = await calendar.getWeeklyStats();
        const oyunStats = gameSystem.haftalikIstatistikler();

        const odakFormatted = formatDecimalHours(calendarStats.odak.hours);
        const oyunToplamFormatted = formatDecimalHours(oyunStats.toplamSaat);
        const oyunTamamlananFormatted = formatDecimalHours(oyunStats.tamamlananSaat);

        container.innerHTML = `
            <div class="stats-grid">
                <div class="stat-item">
                    <div class="stat-header">
                        <span class="stat-label">🕌 Namaz</span>
                        <span class="stat-value">${calendarStats.namaz.completed + calendarStats.namaz.kaza}/${calendarStats.namaz.total}</span>
                    </div>
                    <div class="stat-progress">
                        <div class="stat-progress-bar ${getStatColor((calendarStats.namaz.completed + calendarStats.namaz.kaza) / calendarStats.namaz.total * 100)}"
                             style="width: ${(calendarStats.namaz.completed + calendarStats.namaz.kaza) / calendarStats.namaz.total * 100}%"></div>
                    </div>
                    <p style="font-size: 0.875rem; color: var(--text-secondary); margin-top: 0.25rem;">
                        ✅ ${calendarStats.namaz.completed} Kılındı, 🕌 ${calendarStats.namaz.kaza} Kaza
                    </p>
                </div>

                <div class="stat-item">
                    <div class="stat-header">
                        <span class="stat-label">💪 Spor</span>
                        <span class="stat-value">${calendarStats.spor.completed}/${calendarStats.spor.total}</span>
                    </div>
                    <div class="stat-progress">
                        <div class="stat-progress-bar ${getStatColor(calendarStats.spor.total > 0 ? (calendarStats.spor.completed / calendarStats.spor.total * 100) : 0)}"
                             style="width: ${calendarStats.spor.total > 0 ? (calendarStats.spor.completed / calendarStats.spor.total * 100) : 0}%"></div>
                    </div>
                </div>

                <div class="stat-item">
                    <div class="stat-header">
                        <span class="stat-label">🎯 Tam Odak</span>
                        <span class="stat-value">${odakFormatted}</span>
                    </div>
                    <div class="stat-progress">
                        <div class="stat-progress-bar ${getStatColor(calendarStats.odak.completed / 7 * 100)}"
                             style="width: ${calendarStats.odak.completed / 7 * 100}%"></div>
                    </div>
                    <p style="font-size: 0.875rem; color: var(--text-secondary); margin-top: 0.25rem;">
                        ${calendarStats.odak.completed}/7 gün (Hedef: 2s/gün)
                    </p>
                </div>

                <div class="stat-item">
                    <div class="stat-header">
                        <span class="stat-label">🎮 Oyun/Çalışma Dengesi</span>
                        <span class="stat-value">${oyunToplamFormatted} oyun → ${oyunTamamlananFormatted} çalışma</span>
                    </div>
                    <p style="font-size: 0.875rem; color: var(--text-secondary); margin-top: 0.25rem;">
                        Hedef: Her oyun için eşit çalışma ✅
                    </p>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Stats render error:', error);
        container.innerHTML = '<p class="text-danger">İstatistikler yüklenemedi.</p>';
    }
}

/**
 * İstatistik rengini belirle
 */
function getStatColor(percentage) {
    if (percentage >= 80) return 'success';
    if (percentage >= 50) return 'warning';
    return 'danger';
}

// ========================================
// SPOR HELPER FUNCTIONS
// ========================================

/**
 * Egzersiz ekleme modalı
 */
window.showAddExerciseModal = function() {
    const categories = SPOR_KATEGORILERI;

    showModal('➕ Egzersiz Ekle', `
        <div class="exercise-add-form">
            <div class="form-group">
                <label for="exercise-category">Kategori:</label>
                <select id="exercise-category" onchange="window.updateExerciseList()">
                    <option value="">Kategori seç...</option>
                    ${categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label for="exercise-name">Hareket:</label>
                <select id="exercise-name">
                    <option value="">Önce kategori seç...</option>
                </select>
                <small><a href="#" onclick="window.showCustomExerciseInput(); return false;">Özel hareket ekle</a></small>
            </div>
            <div id="custom-exercise-input" style="display:none;" class="form-group">
                <input type="text" id="custom-exercise-name" placeholder="Hareket adını gir...">
            </div>
            <div class="form-group">
                <label>Set Bilgileri:</label>
                <div id="sets-container">
                    <div class="set-input-row">
                        <input type="number" placeholder="Tekrar" class="set-reps" value="10" min="1">
                        <input type="number" placeholder="Ağırlık (kg)" class="set-weight" value="0" min="0" step="0.5">
                        <button type="button" class="btn-icon-sm" onclick="window.removeSetInput(this)">❌</button>
                    </div>
                </div>
                <button type="button" class="btn btn-sm btn-outline" onclick="window.addSetInput()">➕ Set Ekle</button>
            </div>
        </div>
    `, [
        { text: 'İptal', className: 'btn-secondary', onClick: closeModal },
        { text: 'Ekle', className: 'btn-primary', onClick: handleAddExercise }
    ]);
};

/**
 * Kategori değiştiğinde hareket listesini güncelle
 */
window.updateExerciseList = function() {
    const category = document.getElementById('exercise-category').value;
    const exerciseSelect = document.getElementById('exercise-name');

    if (!category) {
        exerciseSelect.innerHTML = '<option value="">Önce kategori seç...</option>';
        return;
    }

    const exercises = POPULER_HAREKETLER[category] || [];
    const favorites = sporSystem.getFavoriteExercises().filter(fav => fav.category === category);

    let html = '<option value="">Hareket seç...</option>';

    if (favorites.length > 0) {
        html += '<optgroup label="⭐ Favoriler">';
        favorites.forEach(fav => {
            html += `<option value="${fav.name}" data-favorite="true">${fav.name}</option>`;
        });
        html += '</optgroup>';
    }

    if (exercises.length > 0) {
        html += '<optgroup label="Popüler Hareketler">';
        exercises.forEach(ex => {
            html += `<option value="${ex}">${ex}</option>`;
        });
        html += '</optgroup>';
    }

    exerciseSelect.innerHTML = html;
};

/**
 * Özel egzersiz input'unu göster
 */
window.showCustomExerciseInput = function() {
    document.getElementById('exercise-name').style.display = 'none';
    document.getElementById('custom-exercise-input').style.display = 'block';
    document.getElementById('custom-exercise-name').focus();
};

/**
 * Set input satırı ekle
 */
window.addSetInput = function() {
    const container = document.getElementById('sets-container');
    const lastSet = container.querySelector('.set-input-row:last-child');
    const lastReps = lastSet ? lastSet.querySelector('.set-reps').value : '10';
    const lastWeight = lastSet ? lastSet.querySelector('.set-weight').value : '0';

    const newRow = document.createElement('div');
    newRow.className = 'set-input-row';
    newRow.innerHTML = `
        <input type="number" placeholder="Tekrar" class="set-reps" value="${lastReps}" min="1">
        <input type="number" placeholder="Ağırlık (kg)" class="set-weight" value="${lastWeight}" min="0" step="0.5">
        <button type="button" class="btn-icon-sm" onclick="window.removeSetInput(this)">❌</button>
    `;
    container.appendChild(newRow);
};

/**
 * Set input satırını kaldır
 */
window.removeSetInput = function(button) {
    const container = document.getElementById('sets-container');
    if (container.children.length > 1) {
        button.parentElement.remove();
    } else {
        alert('En az bir set olmalıdır.');
    }
};

/**
 * Egzersiz ekleme işlemi
 */
function handleAddExercise() {
    const category = document.getElementById('exercise-category').value;
    const exerciseName = document.getElementById('custom-exercise-name').style.display === 'none'
        ? document.getElementById('exercise-name').value
        : document.getElementById('custom-exercise-name').value;

    if (!category || !exerciseName) {
        alert('Lütfen kategori ve hareket seçin.');
        return;
    }

    // Set'leri topla
    const setRows = document.querySelectorAll('.set-input-row');
    const sets = [];
    setRows.forEach(row => {
        const reps = parseInt(row.querySelector('.set-reps').value);
        const weight = parseFloat(row.querySelector('.set-weight').value);
        sets.push({ reps, weight, completed: false });
    });

    if (sets.length === 0) {
        alert('En az bir set eklemelisiniz.');
        return;
    }

    // Egzersizi listeye ekle
    window.currentWorkoutExercises.push({
        name: exerciseName,
        category: category,
        sets: sets
    });

    // Modal'ı kapat ve egzersiz listesini güncelle
    closeModal();
    updateExercisesList();
}

/**
 * Egzersizler listesini güncelle
 */
function updateExercisesList() {
    const container = document.getElementById('exercises-list');
    const exercises = window.currentWorkoutExercises || [];

    if (exercises.length === 0) {
        container.innerHTML = '<p class="text-muted">Egzersiz eklemek için aşağıdaki butonu kullan</p>';
        return;
    }

    let html = '<div class="exercises-items">';
    exercises.forEach((exercise, index) => {
        html += `
            <div class="exercise-item">
                <div class="exercise-info">
                    <strong>${exercise.name}</strong>
                    <span class="text-muted">${exercise.category}</span>
                    <span>${exercise.sets.length} set × ${exercise.sets[0].reps} tekrar</span>
                </div>
                <button type="button" class="btn-icon-sm" onclick="window.removeExercise(${index})">🗑️</button>
            </div>
        `;
    });
    html += '</div>';

    container.innerHTML = html;
}

/**
 * Egzersiz kaldır
 */
window.removeExercise = function(index) {
    window.currentWorkoutExercises.splice(index, 1);
    updateExercisesList();
};

/**
 * Son workout'u yükle
 */
window.loadLastWorkout = function() {
    const lastWorkout = sporSystem.getLastWorkout();
    if (!lastWorkout) return;

    window.currentWorkoutExercises = JSON.parse(JSON.stringify(lastWorkout.exercises)); // Deep copy
    document.getElementById('workout-diet').value = lastWorkout.diet || '';
    document.getElementById('workout-notes').value = lastWorkout.notes || '';

    updateExercisesList();
};

/**
 * Template yükle
 */
window.loadTemplate = function(templateId) {
    const template = sporSystem.getWorkoutTemplates().find(t => t.id === templateId);
    if (!template) return;

    window.currentWorkoutExercises = JSON.parse(JSON.stringify(template.exercises)); // Deep copy
    document.getElementById('workout-name').value = template.name;
    document.getElementById('workout-diet').value = template.diet || '';
    document.getElementById('workout-notes').value = template.notes || '';

    updateExercisesList();
    sporSystem.incrementTemplateUsage(templateId);
};

/**
 * Şablonlar modalı
 */
function showTemplatesModal() {
    const templates = sporSystem.getWorkoutTemplates();

    let content = '';
    if (templates.length === 0) {
        content = '<p class="text-muted">Henüz şablon yok. Workout oluştururken "Şablon olarak kaydet" seçeneğini işaretleyin.</p>';
    } else {
        content = '<div class="templates-list">';
        templates.forEach(tpl => {
            content += `
                <div class="template-item">
                    <div class="template-info">
                        <strong>📋 ${tpl.name}</strong>
                        <span class="text-muted">${tpl.exercises?.length || 0} egzersiz</span>
                        <span class="text-muted">Kullanım: ${tpl.usedCount || 0}</span>
                    </div>
                    <div class="template-actions">
                        <button class="btn-sm btn-primary" onclick="window.useTemplate('${tpl.id}')">Kullan</button>
                        <button class="btn-sm btn-danger" onclick="window.deleteTemplate('${tpl.id}')">Sil</button>
                    </div>
                </div>
            `;
        });
        content += '</div>';
    }

    showModal('📋 Workout Şablonları', content, [
        { text: 'Kapat', className: 'btn-secondary', onClick: closeModal }
    ]);
}

/**
 * Şablon kullan (yeni workout oluştur)
 */
window.useTemplate = function(templateId) {
    closeModal();
    showWorkoutCreateModal();
    // Biraz bekle ki modal açılsın
    setTimeout(() => {
        window.loadTemplate(templateId);
    }, 100);
};

/**
 * Şablon sil
 */
window.deleteTemplate = function(templateId) {
    if (confirm('Bu şablonu silmek istediğinize emin misiniz?')) {
        sporSystem.deleteWorkoutTemplate(templateId);
        showTemplatesModal(); // Modalı yeniden aç
    }
};

/**
 * Favoriler modalı
 */
function showFavoritesModal() {
    const favorites = sporSystem.getFavoriteExercises();

    let content = '';
    if (favorites.length === 0) {
        content = '<p class="text-muted">Henüz favori egzersiz yok. Egzersiz eklerken yıldız butonuna tıklayın.</p>';
    } else {
        content = '<div class="favorites-list">';
        SPOR_KATEGORILERI.forEach(category => {
            const categoryFavs = favorites.filter(fav => fav.category === category);
            if (categoryFavs.length > 0) {
                content += `<h4>${category}</h4>`;
                categoryFavs.forEach(fav => {
                    content += `
                        <div class="favorite-item">
                            <div class="favorite-info">
                                <strong>⭐ ${fav.name}</strong>
                                <span class="text-muted">${fav.defaultSets || 3} set × ${fav.defaultReps || 10} tekrar @ ${fav.defaultWeight || 0}kg</span>
                            </div>
                            <button class="btn-sm btn-danger" onclick="window.removeFavorite('${fav.id}')">Kaldır</button>
                        </div>
                    `;
                });
            }
        });
        content += '</div>';
    }

    showModal('⭐ Favori Egzersizler', content, [
        { text: 'Kapat', className: 'btn-secondary', onClick: closeModal }
    ]);
}

/**
 * Favoriden kaldır
 */
window.removeFavorite = function(favoriteId) {
    if (confirm('Bu egzersizi favorilerden kaldırmak istediğinize emin misiniz?')) {
        sporSystem.removeFromFavorites(favoriteId);
        showFavoritesModal(); // Modalı yeniden aç
    }
};

/**
 * Workout başlat
 */
window.startWorkout = async function(workoutId) {
    const workouts = await calendar.getTodayWorkouts();
    const workout = workouts.find(w => w.id === workoutId);
    if (!workout) return;

    const props = workout.extendedProperties?.private;
    const exercises = props?.exercises ? JSON.parse(props.exercises) : [];

    // Workout view modalı göster
    let content = '<div class="workout-view">';

    exercises.forEach((exercise, exIndex) => {
        content += `
            <div class="workout-exercise">
                <h4>${exercise.name}</h4>
                <div class="workout-sets">
        `;

        exercise.sets.forEach((set, setIndex) => {
            const checked = set.completed ? 'checked' : '';
            content += `
                <div class="workout-set-row">
                    <input type="checkbox" id="set-${exIndex}-${setIndex}" ${checked}
                           onchange="window.toggleSetCompletion('${workoutId}', ${exIndex}, ${setIndex})">
                    <label for="set-${exIndex}-${setIndex}">
                        Set ${setIndex + 1}: ${set.reps} tekrar @ ${set.weight}kg
                    </label>
                </div>
            `;
        });

        content += `
                </div>
            </div>
        `;
    });

    content += '</div>';

    showModal(`🏋️ ${props?.programName || 'Workout'}`, content, [
        { text: 'Kapat', className: 'btn-secondary', onClick: closeModal },
        { text: 'Tamamla', className: 'btn-primary', onClick: () => window.completeWorkout(workoutId) }
    ]);

    // Durumu in_progress yap
    await calendar.updateWorkoutProgram(workoutId, { status: 'in_progress' });
};

/**
 * Set tamamlama toggle
 */
window.toggleSetCompletion = async function(workoutId, exIndex, setIndex) {
    const workouts = await calendar.getTodayWorkouts();
    const workout = workouts.find(w => w.id === workoutId);
    if (!workout) return;

    const props = workout.extendedProperties?.private;
    const exercises = JSON.parse(props.exercises);

    exercises[exIndex].sets[setIndex].completed = !exercises[exIndex].sets[setIndex].completed;

    // Tamamlanan set sayısını hesapla
    let completedSets = 0;
    exercises.forEach(ex => {
        ex.sets.forEach(set => {
            if (set.completed) completedSets++;
        });
    });

    await calendar.updateWorkoutProgram(workoutId, {
        exercises: JSON.stringify(exercises),
        completedSets: completedSets.toString()
    });
};

/**
 * Workout tamamla
 */
window.completeWorkout = async function(workoutId) {
    await calendar.updateWorkoutProgram(workoutId, { status: 'completed' });
    closeModal();
    await renderSporSection();
    alert('Workout tamamlandı! 💪');
};

/**
 * Workout detaylarını görüntüle
 */
window.viewWorkoutDetails = async function(workoutId) {
    const workouts = await calendar.getTodayWorkouts();
    const workout = workouts.find(w => w.id === workoutId);
    if (!workout) return;

    const props = workout.extendedProperties?.private;
    const exercises = props?.exercises ? JSON.parse(props.exercises) : [];
    const diet = props?.diet || '';
    const notes = props?.notes || '';

    let content = '<div class="workout-details">';

    // Egzersizler
    content += '<h4>Egzersizler</h4>';
    content += '<div class="exercises-details">';
    exercises.forEach(ex => {
        content += `
            <div class="exercise-detail-item">
                <strong>${ex.name}</strong> <span class="text-muted">(${ex.category})</span>
                <ul>
                    ${ex.sets.map((set, idx) => `<li>Set ${idx + 1}: ${set.reps} tekrar @ ${set.weight}kg ${set.completed ? '✅' : ''}</li>`).join('')}
                </ul>
            </div>
        `;
    });
    content += '</div>';

    // Diyet
    if (diet) {
        content += `<h4>Diyet Planı</h4><p>${diet}</p>`;
    }

    // Notlar
    if (notes) {
        content += `<h4>Notlar</h4><p>${notes}</p>`;
    }

    content += '</div>';

    showModal(`📋 ${props?.programName || 'Workout'} Detayları`, content, [
        { text: 'Kapat', className: 'btn-secondary', onClick: closeModal }
    ]);
};

// ========================================
// MODAL UTILITIES
// ========================================

/**
 * Genel modal göster
 */
export function showModal(title, content, buttons = []) {
    const modal = document.getElementById('general-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalFooter = document.getElementById('modal-footer');

    modalTitle.textContent = title;
    modalBody.innerHTML = content;

    modalFooter.innerHTML = '';
    buttons.forEach(btn => {
        const button = document.createElement('button');
        button.className = `btn ${btn.className}`;
        button.textContent = btn.text;
        button.addEventListener('click', btn.onClick);
        modalFooter.appendChild(button);
    });

    modal.style.display = 'flex';
}

/**
 * Genel modal kapat
 */
/**
 * Modal kapatma handler (özel logic ile)
 */
function handleModalClose() {
    closeModal();
}

export function closeModal() {
    const modal = document.getElementById('general-modal');
    modal.style.display = 'none';
}

// ========================================
// MARKET SECTION
// ========================================

/**
 * Market section'ı render et
 */
export function renderMarketSection() {
    const container = document.getElementById('market-content');
    if (!container) return;

    const items = market.getMarketItems();

    container.innerHTML = '';

    items.forEach(item => {
        const itemCard = document.createElement('div');
        itemCard.className = 'market-item';

        itemCard.innerHTML = `
            <div class="market-item-emoji">${item.emoji}</div>
            <div class="market-item-name">${item.name}</div>
            <div class="market-item-price">${item.price} Altın</div>
            <div class="market-item-description">${item.description}</div>
            <button class="market-item-btn" onclick="window.buyMarketItem('${item.id}', '${item.name}', ${item.price})">
                Satın Al
            </button>
        `;

        container.appendChild(itemCard);
    });
}

/**
 * Market öğesi satın al (global function)
 */
window.buyMarketItem = function(itemId, itemName, price) {
    market.buyItem(itemName, price);
    renderMarketSection(); // UI'yi güncelle
};

// ========================================
// EXPORTS & INIT
// ========================================

// Sayfa yüklendiğinde başlat
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeUI);
} else {
    initializeUI();
}

/**
 * Altın kazanma bildirimi göster
 */
function showGoldGainNotification(amount) {
    // Modal içinde altın kazanma gösterimi
    const modalBody = document.getElementById('modal-body');
    if (modalBody) {
        const notification = document.createElement('div');
        notification.className = 'gold-gain-notification';
        notification.textContent = `+${amount} Altın`;
        notification.style.cssText = `
            position: absolute;
            top: 20px;
            right: 20px;
            background: rgba(255, 215, 0, 0.9);
            color: #1a1a1a;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: bold;
            font-size: 1.1rem;
            z-index: 1000;
            animation: goldNotificationSlide 2s ease-out forwards;
        `;
        modalBody.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 2000);
    }
}

export default {
    initializeUI,
    showLoginScreen,
    showCalendarSetup,
    showDashboard,
    renderNamazSection,
    renderSporSection,
    renderOdakSection,
    renderOyunSection,
    renderStatsSection,
    renderMarketSection,
    showModal,
    closeModal,
    showOyunTimerModal,
    closeOyunTimerModal
};
