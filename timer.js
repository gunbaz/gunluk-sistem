// ========================================
// TIMER CLASSES
// ========================================

import { TAM_ODAK, STORAGE_KEYS, saniyeToMM_SS, debugLog } from './config.js';

// ========================================
// POMODORO TIMER (Tam Odak için)
// ========================================

export class PomodoroTimer {
    constructor(options = {}) {
        this.calismaSuresi = options.calismaSuresi || TAM_ODAK.calismaSuresi * 60; // saniye
        this.molaSuresi = options.molaSuresi || TAM_ODAK.molaSuresi * 60; // saniye
        this.uzunMolaSuresi = options.uzunMolaSuresi || TAM_ODAK.uzunMolaSuresi * 60; // saniye
        this.pomodoroSayisi = options.pomodoroSayisi || TAM_ODAK.defaultPomodoro;

        this.currentPomodoro = 0;
        this.kalanSure = this.calismaSuresi;
        this.isRunning = false;
        this.isPaused = false;
        this.currentPhase = 'work'; // 'work' | 'break' | 'longBreak'

        this.interval = null;
        this.callbacks = {
            onTick: null,
            onComplete: null,
            onPhaseChange: null
        };

        this._loadState();
    }

    /**
     * Timer'ı başlat
     */
    start() {
        if (this.isRunning) {
            debugLog('Timer already running');
            return;
        }

        this.isRunning = true;
        this.isPaused = false;

        debugLog('Pomodoro timer started', {
            phase: this.currentPhase,
            pomodoro: this.currentPomodoro,
            kalanSure: this.kalanSure
        });

        this._startInterval();
        this._saveState();
    }

    /**
     * Timer'ı duraklat
     */
    pause() {
        if (!this.isRunning) {
            debugLog('Timer not running');
            return;
        }

        this.isPaused = true;
        this._stopInterval();

        debugLog('Pomodoro timer paused');
        this._saveState();
    }

    /**
     * Timer'ı devam ettir
     */
    resume() {
        if (!this.isPaused) {
            debugLog('Timer not paused');
            return;
        }

        this.isPaused = false;
        this._startInterval();

        debugLog('Pomodoro timer resumed');
        this._saveState();
    }

    /**
     * Timer'ı sıfırla
     */
    reset() {
        this._stopInterval();

        this.currentPomodoro = 0;
        this.kalanSure = this.calismaSuresi;
        this.isRunning = false;
        this.isPaused = false;
        this.currentPhase = 'work';

        debugLog('Pomodoro timer reset');
        this._saveState();
    }

    /**
     * Timer'ı erken bitir (tamamlanan pomodoro'lar sayılır)
     */
    finishEarly() {
        this._stopInterval();

        const completedPomodoros = this.currentPomodoro;
        this.isRunning = false;
        this.isPaused = false;

        debugLog('Pomodoro timer finished early', { completedPomodoros });

        // Callback'i tetikle
        if (this.callbacks.onComplete) {
            this.callbacks.onComplete({
                completedPomodoros,
                totalPomodoros: this.pomodoroSayisi,
                finishedEarly: true
            });
        }

        this._clearState();
    }

    /**
     * Tick callback'i kaydet
     * @param {Function} callback - Her saniye çağrılacak fonksiyon
     */
    onTick(callback) {
        this.callbacks.onTick = callback;
    }

    /**
     * Complete callback'i kaydet
     * @param {Function} callback - Timer tamamlandığında çağrılacak fonksiyon
     */
    onComplete(callback) {
        this.callbacks.onComplete = callback;
    }

    /**
     * Phase change callback'i kaydet
     * @param {Function} callback - Faz değiştiğinde çağrılacak fonksiyon
     */
    onPhaseChange(callback) {
        this.callbacks.onPhaseChange = callback;
    }

    /**
     * Mevcut durumu al
     * @returns {Object}
     */
    getState() {
        return {
            currentPomodoro: this.currentPomodoro,
            kalanSure: this.kalanSure,
            kalanSureFormatted: saniyeToMM_SS(this.kalanSure),
            isRunning: this.isRunning,
            isPaused: this.isPaused,
            currentPhase: this.currentPhase,
            totalPomodoros: this.pomodoroSayisi
        };
    }

    /**
     * Internal: Interval başlat
     * @private
     */
    _startInterval() {
        this.interval = setInterval(() => {
            this.kalanSure--;

            // Tick callback
            if (this.callbacks.onTick) {
                this.callbacks.onTick(this.getState());
            }

            // Süre bitti
            if (this.kalanSure <= 0) {
                this._onTimerComplete();
            }

            // State'i kaydet (her 5 saniyede bir)
            if (this.kalanSure % 5 === 0) {
                this._saveState();
            }
        }, 1000);
    }

    /**
     * Internal: Interval durdur
     * @private
     */
    _stopInterval() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
    }

    /**
     * Internal: Timer tamamlandığında
     * @private
     */
    _onTimerComplete() {
        this._stopInterval();

        debugLog('Pomodoro phase completed:', this.currentPhase);

        // Çalışma fazı tamamlandı
        if (this.currentPhase === 'work') {
            this.currentPomodoro++;

            // Tüm pomodoro'lar tamamlandı
            if (this.currentPomodoro >= this.pomodoroSayisi) {
                debugLog('All pomodoros completed!');

                if (this.callbacks.onComplete) {
                    this.callbacks.onComplete(this.getState());
                }

                this.reset();
                return;
            }

            // Mola fazına geç
            const isLongBreak = this.currentPomodoro % 4 === 0;
            this.currentPhase = isLongBreak ? 'longBreak' : 'break';
            this.kalanSure = isLongBreak ? this.uzunMolaSuresi : this.molaSuresi;

            debugLog(`Switching to ${this.currentPhase}`);

            if (this.callbacks.onPhaseChange) {
                this.callbacks.onPhaseChange(this.getState());
            }

            // Mola otomatik başlasın
            this.start();

        } else {
            // Mola tamamlandı, çalışma fazına dön
            this.currentPhase = 'work';
            this.kalanSure = this.calismaSuresi;

            debugLog('Break completed, ready for next pomodoro');

            if (this.callbacks.onPhaseChange) {
                this.callbacks.onPhaseChange(this.getState());
            }

            // Çalışma fazını manuel başlatmalı (kullanıcı hazır olduğunda)
            this.isRunning = false;
            this._saveState();
        }
    }

    /**
     * Internal: State'i sessionStorage'a kaydet
     * @private
     */
    _saveState() {
        const state = {
            type: 'pomodoro',
            currentPomodoro: this.currentPomodoro,
            kalanSure: this.kalanSure,
            isRunning: this.isRunning,
            isPaused: this.isPaused,
            currentPhase: this.currentPhase,
            savedAt: Date.now()
        };

        sessionStorage.setItem(STORAGE_KEYS.TIMER_STATE, JSON.stringify(state));
    }

    /**
     * Internal: State'i sessionStorage'dan yükle
     * @private
     */
    _loadState() {
        const savedState = sessionStorage.getItem(STORAGE_KEYS.TIMER_STATE);

        if (!savedState) {
            return;
        }

        try {
            const state = JSON.parse(savedState);

            if (state.type !== 'pomodoro') {
                return;
            }

            // State 10 dakikadan eskiyse yükleme (muhtemelen sayfa kapandı)
            if (Date.now() - state.savedAt > 10 * 60 * 1000) {
                debugLog('Saved state too old, ignoring');
                return;
            }

            this.currentPomodoro = state.currentPomodoro;
            this.kalanSure = state.kalanSure;
            this.currentPhase = state.currentPhase;

            // Eğer timer çalışıyordu, duraklat (kullanıcı devam ettirecek)
            if (state.isRunning && !state.isPaused) {
                this.isPaused = true;
            }

            debugLog('Pomodoro state loaded from session');
        } catch (error) {
            console.error('Failed to load timer state:', error);
        }
    }
}

// ========================================
// OYUN TIMER (Oyun-Çalışma için)
// ========================================

export class OyunTimer {
    constructor(sureDakika, oyunId, metadata = {}) {
        this.toplamSure = sureDakika * 60; // saniye
        this.kalanSure = this.toplamSure;
        this.oyunId = oyunId;
        this.metadata = metadata; // {oyunAdi, detay, vb}

        this.isRunning = false;
        this.isPaused = false;
        this.interval = null;

        this.callbacks = {
            onTick: null,
            onComplete: null
        };

        debugLog('OyunTimer created:', {
            oyunId,
            sure: sureDakika,
            metadata
        });
    }

    /**
     * Timer'ı başlat
     */
    start() {
        if (this.isRunning) {
            debugLog('Oyun timer already running');
            return;
        }

        this.isRunning = true;
        this.isPaused = false;

        debugLog('Oyun timer started');

        this._startInterval();
        this._saveState();
    }

    /**
     * Timer'ı duraklat
     */
    pause() {
        if (!this.isRunning || this.isPaused) {
            debugLog('Cannot pause oyun timer');
            return;
        }

        this.isPaused = true;
        this._stopInterval();

        debugLog('Oyun timer paused');
        this._saveState();
    }

    /**
     * Timer'ı devam ettir
     */
    resume() {
        if (!this.isPaused) {
            debugLog('Oyun timer not paused');
            return;
        }

        this.isPaused = false;
        this._startInterval();

        debugLog('Oyun timer resumed');
        this._saveState();
    }

    /**
     * Timer'ı zorla durdur (hata durumunda)
     */
    forceStop() {
        this._stopInterval();
        this.isRunning = false;
        this.isPaused = false;

        debugLog('Oyun timer force stopped');
        this._clearState();
    }

    /**
     * Tick callback'i kaydet
     * @param {Function} callback - Her saniye çağrılacak fonksiyon
     */
    onTick(callback) {
        this.callbacks.onTick = callback;
    }

    /**
     * Complete callback'i kaydet
     * @param {Function} callback - Timer tamamlandığında çağrılacak fonksiyon
     */
    onComplete(callback) {
        this.callbacks.onComplete = callback;
    }

    /**
     * Mevcut durumu al
     * @returns {Object}
     */
    getState() {
        return {
            oyunId: this.oyunId,
            metadata: this.metadata,
            kalanSure: this.kalanSure,
            kalanSureFormatted: saniyeToMM_SS(this.kalanSure),
            toplamSure: this.toplamSure,
            progress: ((this.toplamSure - this.kalanSure) / this.toplamSure) * 100,
            isRunning: this.isRunning,
            isPaused: this.isPaused
        };
    }

    /**
     * Internal: Interval başlat
     * @private
     */
    _startInterval() {
        this.interval = setInterval(() => {
            this.kalanSure--;

            // Tick callback
            if (this.callbacks.onTick) {
                this.callbacks.onTick(this.getState());
            }

            // Süre bitti
            if (this.kalanSure <= 0) {
                this._onTimerComplete();
            }

            // State'i kaydet (her 5 saniyede bir)
            if (this.kalanSure % 5 === 0) {
                this._saveState();
            }
        }, 1000);
    }

    /**
     * Internal: Interval durdur
     * @private
     */
    _stopInterval() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
    }

    /**
     * Internal: Timer tamamlandığında
     * @private
     */
    _onTimerComplete() {
        this._stopInterval();
        this.isRunning = false;

        debugLog('Oyun timer completed:', this.oyunId);

        // Browser notification
        this._showNotification();

        // Complete callback
        if (this.callbacks.onComplete) {
            this.callbacks.onComplete(this.getState());
        }

        this._clearState();
    }

    /**
     * Internal: State'i sessionStorage'a kaydet
     * @private
     */
    _saveState() {
        const state = {
            type: 'oyun',
            oyunId: this.oyunId,
            metadata: this.metadata,
            kalanSure: this.kalanSure,
            toplamSure: this.toplamSure,
            isRunning: this.isRunning,
            isPaused: this.isPaused,
            savedAt: Date.now()
        };

        sessionStorage.setItem(STORAGE_KEYS.TIMER_STATE, JSON.stringify(state));
    }

    /**
     * Internal: State'i temizle
     * @private
     */
    _clearState() {
        sessionStorage.removeItem(STORAGE_KEYS.TIMER_STATE);
    }

    /**
     * Internal: Browser notification göster
     * @private
     */
    _showNotification() {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('🎮 Çalışma Tamamlandı!', {
                body: 'Oyuna dönebilirsin! 🎉',
                icon: '/favicon.ico',
                tag: 'oyun-timer-complete'
            });
        }

        // Ses çal (opsiyonel)
        this._playSound();
    }

    /**
     * Internal: Tamamlanma sesi çal
     * @private
     */
    _playSound() {
        try {
            // Web Audio API ile basit bir "ding" sesi
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.value = 800; // 800 Hz
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (error) {
            // Ses çalma başarısız olursa sessizce geç
            debugLog('Sound play failed:', error);
        }
    }

    /**
     * Static: Kaydedilmiş oyun timer'ı yükle
     * @returns {OyunTimer|null}
     */
    static loadFromSession() {
        const savedState = sessionStorage.getItem(STORAGE_KEYS.TIMER_STATE);

        if (!savedState) {
            return null;
        }

        try {
            const state = JSON.parse(savedState);

            if (state.type !== 'oyun') {
                return null;
            }

            // State 10 dakikadan eskiyse yükleme
            if (Date.now() - state.savedAt > 10 * 60 * 1000) {
                debugLog('Saved oyun timer too old, ignoring');
                sessionStorage.removeItem(STORAGE_KEYS.TIMER_STATE);
                return null;
            }

            const timer = new OyunTimer(
                state.toplamSure / 60,
                state.oyunId,
                state.metadata
            );

            timer.kalanSure = state.kalanSure;
            timer.isPaused = state.isPaused;

            debugLog('Oyun timer loaded from session');

            return timer;
        } catch (error) {
            console.error('Failed to load oyun timer:', error);
            return null;
        }
    }
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Timer ring'i güncelle (SVG progress circle)
 * @param {number} progress - 0-100 arası progress
 * @param {HTMLElement} ringElement - SVG circle elementi
 */
export function updateTimerRing(progress, ringElement) {
    if (!ringElement) return;

    const circumference = 2 * Math.PI * 130; // r=130 (CSS'teki radius)
    const offset = circumference - (progress / 100) * circumference;

    ringElement.style.strokeDashoffset = offset;
}

/**
 * Browser notification izni iste
 */
export async function requestNotificationPermission() {
    if (!('Notification' in window)) {
        debugLog('Browser does not support notifications');
        return false;
    }

    if (Notification.permission === 'granted') {
        return true;
    }

    if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
    }

    return false;
}

// ========================================
// EXPORTS
// ========================================

export default {
    PomodoroTimer,
    OyunTimer,
    updateTimerRing,
    requestNotificationPermission
};
