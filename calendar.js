// ========================================
// GOOGLE CALENDAR API INTEGRATION
// ========================================

import { getAccessToken, withAuth } from './auth.js';
import {
    getCalendarIds,
    NAMAZ_LISTESI,
    getUserPreferences,
    getTodayDate,
    debugLog
} from './config.js';

// ========================================
// API BASE URL
// ========================================

const CALENDAR_API_BASE = 'https://www.googleapis.com/calendar/v3';

// ========================================
// CRUD OPERATIONS
// ========================================

/**
 * Etkinlikleri getir
 * @param {string} calendarId - Takvim ID'si
 * @param {string} timeMin - Başlangıç zamanı (ISO 8601)
 * @param {string} timeMax - Bitiş zamanı (ISO 8601)
 * @returns {Promise<Array>}
 */
export async function fetchEvents(calendarId, timeMin, timeMax) {
    const token = getAccessToken();

    if (!token) {
        throw new Error('Giriş yapılmamış');
    }

    try {
        const params = new URLSearchParams({
            timeMin: timeMin,
            timeMax: timeMax,
            singleEvents: 'true',
            orderBy: 'startTime'
        });

        const url = `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(calendarId)}/events?${params}`;

        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw {
                status: response.status,
                message: await response.text()
            };
        }

        const data = await response.json();
        debugLog('Fetched events:', data.items?.length || 0);

        return data.items || [];
    } catch (error) {
        console.error('Fetch events error:', error);
        throw error;
    }
}

/**
 * Yeni etkinlik oluştur
 * @param {string} calendarId - Takvim ID'si
 * @param {Object} eventData - Etkinlik verisi
 * @returns {Promise<Object>}
 */
export async function createEvent(calendarId, eventData) {
    const token = getAccessToken();

    if (!token) {
        throw new Error('Giriş yapılmamış');
    }

    try {
        const url = `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(calendarId)}/events`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(eventData)
        });

        if (!response.ok) {
            throw {
                status: response.status,
                message: await response.text()
            };
        }

        const data = await response.json();
        debugLog('Event created:', data.id);

        return data;
    } catch (error) {
        console.error('Create event error:', error);
        throw error;
    }
}

/**
 * Etkinliği güncelle
 * @param {string} calendarId - Takvim ID'si
 * @param {string} eventId - Etkinlik ID'si
 * @param {Object} updates - Güncellenecek alanlar
 * @returns {Promise<Object>}
 */
export async function updateEvent(calendarId, eventId, updates) {
    const token = getAccessToken();

    if (!token) {
        throw new Error('Giriş yapılmamış');
    }

    try {
        // Önce mevcut etkinliği al
        const getUrl = `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(calendarId)}/events/${eventId}`;

        const getResponse = await fetch(getUrl, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (!getResponse.ok) {
            throw {
                status: getResponse.status,
                message: await getResponse.text()
            };
        }

        const existingEvent = await getResponse.json();

        // Güncellenmiş veriyi hazırla
        const updatedEvent = {
            ...existingEvent,
            ...updates
        };

        // Etkinliği güncelle
        const updateUrl = `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(calendarId)}/events/${eventId}`;

        const updateResponse = await fetch(updateUrl, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updatedEvent)
        });

        if (!updateResponse.ok) {
            throw {
                status: updateResponse.status,
                message: await updateResponse.text()
            };
        }

        const data = await updateResponse.json();
        debugLog('Event updated:', data.id);

        return data;
    } catch (error) {
        console.error('Update event error:', error);
        throw error;
    }
}

/**
 * Etkinliği sil
 * @param {string} calendarId - Takvim ID'si
 * @param {string} eventId - Etkinlik ID'si
 * @returns {Promise<void>}
 */
export async function deleteEvent(calendarId, eventId) {
    const token = getAccessToken();

    if (!token) {
        throw new Error('Giriş yapılmamış');
    }

    try {
        const url = `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(calendarId)}/events/${eventId}`;

        const response = await fetch(url, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok && response.status !== 410) { // 410 = zaten silinmiş
            throw {
                status: response.status,
                message: await response.text()
            };
        }

        debugLog('Event deleted:', eventId);
    } catch (error) {
        console.error('Delete event error:', error);
        throw error;
    }
}

// ========================================
// NAMAZ OPERATIONS
// ========================================

/**
 * Günlük 5 namaz etkinliği oluştur
 * @param {string} date - Tarih (YYYY-MM-DD)
 * @returns {Promise<Array>}
 */
export async function createDailyNamazEvents(date = getTodayDate()) {
    const calendarIds = getCalendarIds();

    if (!calendarIds || !calendarIds.namaz) {
        throw new Error('Namaz takvimi ayarlanmamış');
    }

    const createdEvents = [];

    try {
        for (const namaz of NAMAZ_LISTESI) {
            const eventData = {
                summary: `🕌 ${namaz.name} Namazı`,
                description: 'Bekliyor',
                start: {
                    date: date // All-day event (sadece tarih)
                },
                end: {
                    date: date // Aynı gün
                },
                colorId: '7', // Gri (pending durumu için)
                extendedProperties: {
                    private: {
                        namazId: namaz.id,
                        namazType: 'daily',
                        status: 'pending',
                        order: namaz.order
                    }
                }
            };

            const event = await createEvent(calendarIds.namaz, eventData);
            createdEvents.push(event);

            debugLog(`Namaz created: ${namaz.name}`);
        }

        return createdEvents;
    } catch (error) {
        console.error('Create daily namaz events error:', error);
        throw error;
    }
}

/**
 * Namazı tamamlanmış/kaza olarak işaretle
 * @param {string} eventId - Etkinlik ID'si
 * @param {boolean} isKaza - Kaza mı?
 * @returns {Promise<Object>}
 */
export async function markNamazCompleted(eventId, isKaza = false) {
    const calendarIds = getCalendarIds();

    if (!calendarIds || !calendarIds.namaz) {
        throw new Error('Namaz takvimi ayarlanmamış');
    }

    try {
        const updates = {
            description: isKaza ? '🕌 Kaza' : '✅ Kılındı',
            colorId: isKaza ? '5' : '10', // Kaza: Sarı, Kılındı: Yeşil
            extendedProperties: {
                private: {
                    status: isKaza ? 'kaza' : 'completed',
                    markedAt: new Date().toISOString() // Backend için timestamp (UI'da gösterilmeyecek)
                }
            }
        };

        const event = await updateEvent(calendarIds.namaz, eventId, updates);
        debugLog(`Namaz marked: ${isKaza ? 'kaza' : 'completed'}`);

        return event;
    } catch (error) {
        console.error('Mark namaz completed error:', error);
        throw error;
    }
}

/**
 * Bugünkü namaz etkinliklerini getir
 * @returns {Promise<Array>}
 */
export async function getTodayNamazEvents() {
    const calendarIds = getCalendarIds();

    if (!calendarIds || !calendarIds.namaz) {
        throw new Error('Namaz takvimi ayarlanmamış');
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    try {
        const events = await fetchEvents(
            calendarIds.namaz,
            today.toISOString(),
            tomorrow.toISOString()
        );

        return events;
    } catch (error) {
        console.error('Get today namaz events error:', error);
        throw error;
    }
}

/**
 * Bugün için namaz etkinlikleri oluşturulmuş mu kontrol et
 * @returns {Promise<boolean>}
 */
export async function checkTodayNamazCreated() {
    try {
        const events = await getTodayNamazEvents();
        return events.length >= 5;
    } catch (error) {
        console.error('Check today namaz created error:', error);
        return false;
    }
}

// ========================================
// SPOR OPERATIONS
// ========================================

/**
 * Workout programı oluştur (yeni tasarım)
 * @param {Object} workoutData - Workout verisi {date, programName, exercises, diet, notes, startTime, estimatedDuration}
 * @returns {Promise<Object>}
 */
export async function createWorkoutProgram(workoutData) {
    const calendarIds = getCalendarIds();

    if (!calendarIds || !calendarIds.spor) {
        throw new Error('Spor takvimi ayarlanmamış');
    }

    try {
        const { date, programName, exercises, diet, notes, startTime, estimatedDuration } = workoutData;

        // Başlangıç ve bitiş zamanı hesapla
        const startDateTime = new Date(`${date}T${startTime}:00`);
        const endDateTime = new Date(startDateTime);
        endDateTime.setMinutes(endDateTime.getMinutes() + (estimatedDuration || 60));

        // Exercise listesini string'e çevir (summary için)
        const exerciseSummary = exercises.length > 0
            ? exercises.slice(0, 2).map(ex => ex.name).join(', ')
            : 'Workout';

        const eventData = {
            summary: `💪 ${programName || exerciseSummary}`,
            description: `Egzersizler: ${exercises.length}\n${notes || ''}`,
            start: {
                dateTime: startDateTime.toISOString(),
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
            },
            end: {
                dateTime: endDateTime.toISOString(),
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
            },
            colorId: '6', // Turuncu
            reminders: {
                useDefault: false,
                overrides: [
                    { method: 'popup', minutes: 30 }
                ]
            },
            extendedProperties: {
                private: {
                    workoutType: 'program',
                    programName: programName || '',
                    exercises: JSON.stringify(exercises), // [{name, category, sets: [{reps, weight, completed}]}]
                    diet: diet || '',
                    notes: notes || '',
                    status: 'planned', // planned | in_progress | completed
                    completedSets: '0',
                    totalSets: exercises.reduce((sum, ex) => sum + (ex.sets?.length || 0), 0).toString()
                }
            }
        };

        const event = await createEvent(calendarIds.spor, eventData);
        debugLog('Workout program created:', programName);

        return event;
    } catch (error) {
        console.error('Create workout program error:', error);
        throw error;
    }
}

/**
 * Workout'u güncelle (set completion, status)
 * @param {string} eventId - Event ID
 * @param {Object} updates - Güncellenecek alanlar
 * @returns {Promise<Object>}
 */
export async function updateWorkoutProgram(eventId, updates) {
    const calendarIds = getCalendarIds();

    if (!calendarIds || !calendarIds.spor) {
        throw new Error('Spor takvimi ayarlanmamış');
    }

    try {
        const updateData = {
            extendedProperties: {
                private: updates
            }
        };

        // Eğer completed durumuna geçiliyorsa rengi değiştir
        if (updates.status === 'completed') {
            updateData.colorId = '10'; // Yeşil
        }

        const event = await updateEvent(calendarIds.spor, eventId, updateData);
        debugLog('Workout updated:', eventId);

        return event;
    } catch (error) {
        console.error('Update workout error:', error);
        throw error;
    }
}

/**
 * Belirli bir tarih için workout programlarını getir
 * @param {string} date - Tarih (YYYY-MM-DD)
 * @returns {Promise<Array>}
 */
export async function getWorkoutsByDate(date) {
    const calendarIds = getCalendarIds();

    if (!calendarIds || !calendarIds.spor) {
        return [];
    }

    try {
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);

        const dayEnd = new Date(dayStart);
        dayEnd.setDate(dayEnd.getDate() + 1);

        const events = await fetchEvents(
            calendarIds.spor,
            dayStart.toISOString(),
            dayEnd.toISOString()
        );

        return events.filter(e =>
            e.extendedProperties?.private?.workoutType === 'program'
        );
    } catch (error) {
        console.error('Get workouts by date error:', error);
        return [];
    }
}

/**
 * Bugünkü workout programlarını getir
 * @returns {Promise<Array>}
 */
export async function getTodayWorkouts() {
    const today = getTodayDate();
    return await getWorkoutsByDate(today);
}

/**
 * Haftalık workout istatistikleri
 * @returns {Promise<Object>}
 */
export async function getWeeklyWorkoutStats() {
    const calendarIds = getCalendarIds();

    if (!calendarIds || !calendarIds.spor) {
        return { total: 0, completed: 0, totalSets: 0, completedSets: 0 };
    }

    try {
        const today = new Date();
        const dayOfWeek = today.getDay();
        const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);

        const weekStart = new Date(today);
        weekStart.setDate(diff);
        weekStart.setHours(0, 0, 0, 0);

        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 7);

        const events = await fetchEvents(
            calendarIds.spor,
            weekStart.toISOString(),
            weekEnd.toISOString()
        );

        const workouts = events.filter(e =>
            e.extendedProperties?.private?.workoutType === 'program'
        );

        const stats = {
            total: workouts.length,
            completed: 0,
            totalSets: 0,
            completedSets: 0
        };

        workouts.forEach(workout => {
            const props = workout.extendedProperties?.private;
            if (props?.status === 'completed') {
                stats.completed++;
            }
            stats.totalSets += parseInt(props?.totalSets || 0);
            stats.completedSets += parseInt(props?.completedSets || 0);
        });

        return stats;
    } catch (error) {
        console.error('Get weekly workout stats error:', error);
        return { total: 0, completed: 0, totalSets: 0, completedSets: 0 };
    }
}

// ========================================
// TAM ODAK OPERATIONS
// ========================================

/**
 * Tam odak çalışma session'ı oluştur (yeni tasarım - esnek)
 * @param {Object} odakData - {subject, pomodoroCount, startNow, scheduleTime}
 * @returns {Promise<Object>}
 */
export async function createOdakSession(odakData) {
    const calendarIds = getCalendarIds();

    if (!calendarIds || !calendarIds.tamOdak) {
        throw new Error('Tam Odak takvimi ayarlanmamış');
    }

    try {
        const { subject, pomodoroCount, startNow, scheduleTime } = odakData;

        // Başlangıç zamanı
        const startDateTime = startNow
            ? new Date()
            : new Date(scheduleTime);

        // Tahmini bitiş zamanı (pomodoro sayısı × 30 dk)
        const durationMinutes = pomodoroCount * 30; // 25dk çalışma + 5dk mola
        const endDateTime = new Date(startDateTime);
        endDateTime.setMinutes(endDateTime.getMinutes() + durationMinutes);

        const eventData = {
            summary: `🎯 Tam Odak: ${subject}`,
            description: `${pomodoroCount} Pomodoro\nKonu: ${subject}`,
            start: {
                dateTime: startDateTime.toISOString(),
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
            },
            end: {
                dateTime: endDateTime.toISOString(),
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
            },
            colorId: '11', // Kırmızı
            reminders: {
                useDefault: false,
                overrides: [
                    { method: 'popup', minutes: 5 }
                ]
            },
            extendedProperties: {
                private: {
                    sessionType: 'focus',
                    subject: subject,
                    targetPomodoro: pomodoroCount.toString(),
                    completedPomodoro: '0',
                    status: startNow ? 'in_progress' : 'planned', // planned | in_progress | completed | cancelled
                    startedAt: startNow ? new Date().toISOString() : '',
                    pausedDuration: '0', // Toplam pause süresi (dakika)
                    actualDuration: '0' // Gerçek çalışma süresi (dakika)
                }
            }
        };

        const event = await createEvent(calendarIds.tamOdak, eventData);
        debugLog('Odak session created:', subject, pomodoroCount);

        return event;
    } catch (error) {
        console.error('Create odak session error:', error);
        throw error;
    }
}

/**
 * Tam odak session'ı güncelle
 * @param {string} eventId - Event ID
 * @param {Object} updates - Güncellenecek alanlar
 * @returns {Promise<Object>}
 */
export async function updateOdakSession(eventId, updates) {
    const calendarIds = getCalendarIds();

    if (!calendarIds || !calendarIds.tamOdak) {
        throw new Error('Tam Odak takvimi ayarlanmamış');
    }

    try {
        const updateData = {
            extendedProperties: {
                private: updates
            }
        };

        // Eğer completed durumuna geçiliyorsa rengi değiştir
        if (updates.status === 'completed') {
            updateData.colorId = '10'; // Yeşil
        } else if (updates.status === 'cancelled') {
            updateData.colorId = '8'; // Gri
        }

        const event = await updateEvent(calendarIds.tamOdak, eventId, updateData);
        debugLog('Odak session updated:', eventId);

        return event;
    } catch (error) {
        console.error('Update odak session error:', error);
        throw error;
    }
}

/**
 * Bugünkü tam odak session'larını getir
 * @returns {Promise<Array>}
 */
export async function getTodayOdakSessions() {
    const calendarIds = getCalendarIds();

    if (!calendarIds || !calendarIds.tamOdak) {
        return [];
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    try {
        const events = await fetchEvents(
            calendarIds.tamOdak,
            today.toISOString(),
            tomorrow.toISOString()
        );

        return events.filter(e =>
            e.extendedProperties?.private?.sessionType === 'focus'
        );
    } catch (error) {
        console.error('Get today odak sessions error:', error);
        return [];
    }
}

/**
 * Belirli bir tarih için odak session'larını getir
 * @param {string} date - Tarih (YYYY-MM-DD)
 * @returns {Promise<Array>}
 */
export async function getOdakSessionsByDate(date) {
    const calendarIds = getCalendarIds();

    if (!calendarIds || !calendarIds.tamOdak) {
        return [];
    }

    try {
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);

        const dayEnd = new Date(dayStart);
        dayEnd.setDate(dayEnd.getDate() + 1);

        const events = await fetchEvents(
            calendarIds.tamOdak,
            dayStart.toISOString(),
            dayEnd.toISOString()
        );

        return events.filter(e =>
            e.extendedProperties?.private?.sessionType === 'focus'
        );
    } catch (error) {
        console.error('Get odak sessions by date error:', error);
        return [];
    }
}

/**
 * Günlük odak istatistiklerini getir
 * @param {string} date - Tarih (YYYY-MM-DD), boş ise bugün
 * @returns {Promise<Object>}
 */
export async function getDailyOdakStats(date = getTodayDate()) {
    try {
        const sessions = await getOdakSessionsByDate(date);

        let totalPomodoros = 0;
        let totalMinutes = 0;
        const subjects = {};

        sessions.forEach(session => {
            const props = session.extendedProperties?.private;
            if (props?.status === 'completed') {
                const completed = parseInt(props.completedPomodoro || 0);
                const actualDuration = parseInt(props.actualDuration || 0);
                const subject = props.subject || 'Bilinmeyen';

                totalPomodoros += completed;
                totalMinutes += actualDuration;

                if (!subjects[subject]) {
                    subjects[subject] = 0;
                }
                subjects[subject] += actualDuration;
            }
        });

        const totalHours = parseFloat((totalMinutes / 60).toFixed(1));

        return {
            date,
            totalPomodoros,
            totalMinutes,
            totalHours,
            subjects,
            sessionsCount: sessions.length,
            completedSessions: sessions.filter(s => s.extendedProperties?.private?.status === 'completed').length
        };
    } catch (error) {
        console.error('Get daily odak stats error:', error);
        return { totalPomodoros: 0, totalMinutes: 0, totalHours: 0, subjects: {}, sessionsCount: 0, completedSessions: 0 };
    }
}

/**
 * Haftalık odak istatistiklerini getir
 * @returns {Promise<Object>}
 */
export async function getWeeklyOdakStats() {
    const calendarIds = getCalendarIds();

    if (!calendarIds || !calendarIds.tamOdak) {
        return { totalHours: 0, dailyHours: [], targetHours: 14, completionRate: 0 };
    }

    try {
        const today = new Date();
        const dayOfWeek = today.getDay();
        const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);

        const weekStart = new Date(today);
        weekStart.setDate(diff);
        weekStart.setHours(0, 0, 0, 0);

        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 7);

        const events = await fetchEvents(
            calendarIds.tamOdak,
            weekStart.toISOString(),
            weekEnd.toISOString()
        );

        const sessions = events.filter(e =>
            e.extendedProperties?.private?.sessionType === 'focus'
        );

        let totalMinutes = 0;
        const dailyMinutes = [0, 0, 0, 0, 0, 0, 0]; // Pzt-Paz

        sessions.forEach(session => {
            const props = session.extendedProperties?.private;
            if (props?.status === 'completed') {
                const actualDuration = parseInt(props.actualDuration || 0);
                totalMinutes += actualDuration;

                // Hangi güne ait?
                const sessionDate = new Date(session.start.dateTime);
                const dayIndex = (sessionDate.getDay() + 6) % 7; // 0=Pzt, 6=Paz
                dailyMinutes[dayIndex] += actualDuration;
            }
        });

        const totalHours = parseFloat((totalMinutes / 60).toFixed(1));
        const dailyHours = dailyMinutes.map(m => parseFloat((m / 60).toFixed(1)));
        const targetHours = 14; // 7 gün × 2 saat
        const completionRate = Math.round((totalHours / targetHours) * 100);

        return {
            totalHours,
            dailyHours,
            targetHours,
            completionRate,
            sessionsCount: sessions.length,
            completedSessions: sessions.filter(s => s.extendedProperties?.private?.status === 'completed').length
        };
    } catch (error) {
        console.error('Get weekly odak stats error:', error);
        return { totalHours: 0, dailyHours: [], targetHours: 14, completionRate: 0 };
    }
}

/**
 * Aylık odak istatistiklerini getir
 * @returns {Promise<Object>}
 */
export async function getMonthlyOdakStats() {
    const calendarIds = getCalendarIds();

    if (!calendarIds || !calendarIds.tamOdak) {
        return { totalHours: 0, avgDailyHours: 0, daysWithFocus: 0, subjects: {} };
    }

    try {
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

        const events = await fetchEvents(
            calendarIds.tamOdak,
            firstDay.toISOString(),
            lastDay.toISOString()
        );

        const sessions = events.filter(e =>
            e.extendedProperties?.private?.sessionType === 'focus'
        );

        let totalMinutes = 0;
        const subjects = {};
        const daysSet = new Set();

        sessions.forEach(session => {
            const props = session.extendedProperties?.private;
            if (props?.status === 'completed') {
                const actualDuration = parseInt(props.actualDuration || 0);
                const subject = props.subject || 'Bilinmeyen';

                totalMinutes += actualDuration;

                if (!subjects[subject]) {
                    subjects[subject] = 0;
                }
                subjects[subject] += actualDuration;

                // Hangi gün?
                const sessionDate = new Date(session.start.dateTime);
                const dayKey = sessionDate.toISOString().split('T')[0];
                daysSet.add(dayKey);
            }
        });

        const totalHours = parseFloat((totalMinutes / 60).toFixed(1));
        const daysWithFocus = daysSet.size;
        const avgDailyHours = daysWithFocus > 0 ? parseFloat((totalHours / daysWithFocus).toFixed(1)) : 0;

        return {
            totalHours,
            avgDailyHours,
            daysWithFocus,
            subjects,
            sessionsCount: sessions.length,
            completedSessions: sessions.filter(s => s.extendedProperties?.private?.status === 'completed').length
        };
    } catch (error) {
        console.error('Get monthly odak stats error:', error);
        return { totalHours: 0, avgDailyHours: 0, daysWithFocus: 0, subjects: {} };
    }
}

/**
 * Odak streak'ini hesapla (kaç gün üst üste 2+ saat)
 * @returns {Promise<Object>}
 */
export async function getOdakStreak() {
    const calendarIds = getCalendarIds();

    if (!calendarIds || !calendarIds.tamOdak) {
        return { days: 0, lastBreakDate: null };
    }

    try {
        // Son 365 günü kontrol et
        const today = new Date();
        const oneYearAgo = new Date(today);
        oneYearAgo.setFullYear(today.getFullYear() - 1);

        const events = await fetchEvents(
            calendarIds.tamOdak,
            oneYearAgo.toISOString(),
            today.toISOString()
        );

        const sessions = events.filter(e =>
            e.extendedProperties?.private?.sessionType === 'focus' &&
            e.extendedProperties?.private?.status === 'completed'
        );

        // Tarihe göre grupla ve toplam dakikaları hesapla
        const dayMinutes = {};
        sessions.forEach(session => {
            const props = session.extendedProperties?.private;
            const sessionDate = new Date(session.start.dateTime);
            const dayKey = sessionDate.toISOString().split('T')[0];

            if (!dayMinutes[dayKey]) {
                dayMinutes[dayKey] = 0;
            }
            dayMinutes[dayKey] += parseInt(props.actualDuration || 0);
        });

        // Geriye doğru say (bugünden başla)
        let streak = 0;
        let currentDate = new Date(today);
        let lastBreakDate = null;

        for (let i = 0; i < 365; i++) {
            const dayKey = currentDate.toISOString().split('T')[0];
            const minutes = dayMinutes[dayKey] || 0;
            const hours = minutes / 60;

            if (hours >= 2) {
                streak++;
            } else {
                if (streak === 0 && i === 0) {
                    // Bugün henüz hedef tutmadı, devam et
                    currentDate.setDate(currentDate.getDate() - 1);
                    continue;
                }
                lastBreakDate = dayKey;
                break;
            }

            currentDate.setDate(currentDate.getDate() - 1);
        }

        return { days: streak, lastBreakDate };
    } catch (error) {
        console.error('Get odak streak error:', error);
        return { days: 0, lastBreakDate: null };
    }
}

// ========================================
// STATISTICS
// ========================================

/**
 * Namaz serisini hesapla (kaç gündür kesintisiz)
 * @returns {Promise<Object>}
 */
export async function getNamazStreak() {
    const calendarIds = getCalendarIds();
    if (!calendarIds || !calendarIds.namaz) {
        return { days: 0, lastBreakDate: null };
    }

    try {
        // Son 365 günü kontrol et
        const today = new Date();
        const oneYearAgo = new Date(today);
        oneYearAgo.setFullYear(today.getFullYear() - 1);

        const events = await fetchEvents(
            calendarIds.namaz,
            oneYearAgo.toISOString(),
            today.toISOString()
        );

        // Tarihe göre grupla
        const dayGroups = {};
        events.forEach(event => {
            const date = event.start.date;
            if (!dayGroups[date]) {
                dayGroups[date] = [];
            }
            dayGroups[date].push(event);
        });

        // Geriye doğru say (bugünden başla)
        let streak = 0;
        let currentDate = new Date(today);
        let lastBreakDate = null;

        for (let i = 0; i < 365; i++) {
            const dateStr = currentDate.toISOString().split('T')[0];
            const namazlar = dayGroups[dateStr] || [];

            // En az 4 namaz işaretlenmiş mi? (5'ten 4'ü sayılır)
            const completed = namazlar.filter(n =>
                n.extendedProperties?.private?.status === 'completed' ||
                n.extendedProperties?.private?.status === 'kaza'
            ).length;

            if (completed >= 4) {
                streak++;
            } else {
                // Seri kırıldı
                if (i > 0) {
                    lastBreakDate = dateStr;
                }
                break;
            }

            // Bir gün geriye git
            currentDate.setDate(currentDate.getDate() - 1);
        }

        return {
            days: streak,
            lastBreakDate: lastBreakDate
        };
    } catch (error) {
        console.error('Seri hesaplama hatası:', error);
        return { days: 0, lastBreakDate: null };
    }
}

/**
 * Bu ayın namaz istatistiklerini getir
 * @returns {Promise<Object>}
 */
export async function getMonthlyNamazStats() {
    const calendarIds = getCalendarIds();
    if (!calendarIds || !calendarIds.namaz) {
        return null;
    }

    try {
        // Bu ayın ilk ve son günü
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

        const events = await fetchEvents(
            calendarIds.namaz,
            firstDay.toISOString(),
            lastDay.toISOString()
        );

        // Hesaplamalar
        const total = events.length;
        const completed = events.filter(e =>
            e.extendedProperties?.private?.status === 'completed'
        ).length;
        const kaza = events.filter(e =>
            e.extendedProperties?.private?.status === 'kaza'
        ).length;
        const missed = total - completed - kaza;

        // Tam gün sayısı (5 namaz da kılındıysa)
        const dayGroups = {};
        events.forEach(event => {
            const date = event.start.date;
            if (!dayGroups[date]) {
                dayGroups[date] = { completed: 0, kaza: 0 };
            }
            const status = event.extendedProperties?.private?.status;
            if (status === 'completed') dayGroups[date].completed++;
            if (status === 'kaza') dayGroups[date].kaza++;
        });

        const fullDays = Object.values(dayGroups).filter(
            day => day.completed === 5
        ).length;

        const kazaDays = Object.values(dayGroups).filter(
            day => day.kaza > 0 && (day.completed + day.kaza) === 5
        ).length;

        return {
            total,
            completed,
            kaza,
            missed,
            percentage: total > 0 ? Math.round((completed + kaza) / total * 100) : 0,
            fullDays,
            kazaDays
        };
    } catch (error) {
        console.error('Aylık istatistik hatası:', error);
        return null;
    }
}

/**
 * Tüm zamanların namaz istatistiğini getir
 * @returns {Promise<Object>}
 */
export async function getAllTimeNamazStats() {
    const calendarIds = getCalendarIds();
    if (!calendarIds || !calendarIds.namaz) {
        return null;
    }

    try {
        // Son 2 yıl (veya tüm kayıtlar)
        const today = new Date();
        const twoYearsAgo = new Date(today);
        twoYearsAgo.setFullYear(today.getFullYear() - 2);

        const events = await fetchEvents(
            calendarIds.namaz,
            twoYearsAgo.toISOString(),
            today.toISOString()
        );

        const total = events.length;
        const completed = events.filter(e =>
            e.extendedProperties?.private?.status === 'completed'
        ).length;
        const kaza = events.filter(e =>
            e.extendedProperties?.private?.status === 'kaza'
        ).length;

        // İlk kayıt tarihi
        const sortedEvents = events.sort((a, b) =>
            new Date(a.start.date) - new Date(b.start.date)
        );
        const startDate = sortedEvents.length > 0 ? sortedEvents[0].start.date : null;

        return {
            total,
            completed,
            kaza,
            percentage: total > 0 ? Math.round((completed + kaza) / total * 100) : 0,
            startDate
        };
    } catch (error) {
        console.error('Tüm zamanlar istatistik hatası:', error);
        return null;
    }
}

/**
 * Haftalık istatistikleri getir
 * @returns {Promise<Object>}
 */
export async function getWeeklyStats() {
    const calendarIds = getCalendarIds();

    if (!calendarIds) {
        throw new Error('Takvimler ayarlanmamış');
    }

    try {
        // Bu haftanın başlangıcı (Pazartesi)
        const today = new Date();
        const dayOfWeek = today.getDay();
        const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);

        const weekStart = new Date(today);
        weekStart.setDate(diff);
        weekStart.setHours(0, 0, 0, 0);

        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 7);

        // Namaz istatistikleri
        let namazStats = { total: 0, completed: 0, kaza: 0 };
        if (calendarIds.namaz) {
            const namazEvents = await fetchEvents(
                calendarIds.namaz,
                weekStart.toISOString(),
                weekEnd.toISOString()
            );

            namazStats.total = namazEvents.length;
            namazStats.completed = namazEvents.filter(e =>
                e.extendedProperties?.private?.status === 'completed'
            ).length;
            namazStats.kaza = namazEvents.filter(e =>
                e.extendedProperties?.private?.status === 'kaza'
            ).length;
        }

        // Spor istatistikleri
        let sporStats = { total: 0, completed: 0 };
        if (calendarIds.spor) {
            const sporEvents = await fetchEvents(
                calendarIds.spor,
                weekStart.toISOString(),
                weekEnd.toISOString()
            );

            sporStats.total = sporEvents.length;
            sporStats.completed = sporEvents.filter(e =>
                e.extendedProperties?.private?.status === 'completed'
            ).length;
        }

        // Tam Odak istatistikleri
        let odakStats = { total: 0, completed: 0, hours: 0 };
        if (calendarIds.tamOdak) {
            const odakEvents = await fetchEvents(
                calendarIds.tamOdak,
                weekStart.toISOString(),
                weekEnd.toISOString()
            );

            odakStats.total = odakEvents.length;
            odakStats.completed = odakEvents.filter(e =>
                e.extendedProperties?.private?.status === 'completed'
            ).length;
            odakStats.hours = odakStats.completed * 2; // Her odak 2 saat
        }

        return {
            namaz: namazStats,
            spor: sporStats,
            odak: odakStats
        };
    } catch (error) {
        console.error('Get weekly stats error:', error);
        throw error;
    }
}

// ========================================
// EXPORTS
// ========================================

export default {
    fetchEvents,
    createEvent,
    updateEvent,
    deleteEvent,
    createDailyNamazEvents,
    markNamazCompleted,
    getTodayNamazEvents,
    checkTodayNamazCreated,
    createWorkoutProgram,
    updateWorkoutProgram,
    getWorkoutsByDate,
    getTodayWorkouts,
    getWeeklyWorkoutStats,
    createOdakSession,
    updateOdakSession,
    getTodayOdakSessions,
    getOdakSessionsByDate,
    getDailyOdakStats,
    getWeeklyOdakStats,
    getMonthlyOdakStats,
    getOdakStreak,
    getNamazStreak,
    getMonthlyNamazStats,
    getAllTimeNamazStats,
    getWeeklyStats
};
