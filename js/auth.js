// ========================================
// GOOGLE OAUTH AUTHENTICATION
// ========================================

import { CLIENT_ID, SCOPES, STORAGE_KEYS, debugLog } from './config.js';

// ========================================
// STATE MANAGEMENT
// ========================================

let tokenClient = null;
let accessToken = null;
let isInitialized = false;

// ========================================
// INITIALIZATION
// ========================================

/**
 * Google Identity Services başlat
 * @returns {Promise<boolean>}
 */
export async function initAuth() {
    try {
        debugLog('Auth initialization started...');

        // TEST MODE: Google Identity Services'i atla
        // await waitForGoogleIdentityServices();

        // TEST MODE: Token client oluşturmayı atla
        // tokenClient = google.accounts.oauth2.initTokenClient({
        //     client_id: CLIENT_ID,
        //     scope: SCOPES,
        //     callback: handleTokenResponse,
        // });

        isInitialized = true;
        debugLog('Auth initialized successfully (TEST MODE - Google OAuth disabled)');

        // Session'da token var mı kontrol et
        const savedToken = sessionStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
        if (savedToken) {
            const tokenData = JSON.parse(savedToken);

            // Token süresi geçmemiş mi kontrol et
            if (tokenData.expiresAt > Date.now()) {
                accessToken = tokenData.token;
                debugLog('Token restored from session');
                return true;
            } else {
                debugLog('Saved token expired');
                sessionStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
            }
        }

        return false;
    } catch (error) {
        console.error('Auth initialization failed:', error);
        return false;
    }
}

/**
 * Google Identity Services'in yüklenmesini bekle
 * @returns {Promise<void>}
 */
function waitForGoogleIdentityServices() {
    return new Promise((resolve, reject) => {
        if (window.google && window.google.accounts) {
            resolve();
            return;
        }

        let attempts = 0;
        const maxAttempts = 50; // 5 saniye (50 × 100ms)

        const interval = setInterval(() => {
            attempts++;

            if (window.google && window.google.accounts) {
                clearInterval(interval);
                resolve();
            } else if (attempts >= maxAttempts) {
                clearInterval(interval);
                reject(new Error('Google Identity Services yüklenemedi'));
            }
        }, 100);
    });
}

// ========================================
// SIGN IN / SIGN OUT
// ========================================

/**
 * Kullanıcı girişi başlat
 * @returns {Promise<boolean>}
 */
export function signIn() {
    return new Promise((resolve, reject) => {
        // TEST MODE: Google OAuth'u atla, sahte kullanıcı ile giriş yap
        debugLog('Starting sign in process... (TEST MODE - Bypassing Google OAuth)');

        // Sahte token oluştur
        const fakeToken = 'test_token_' + Date.now();
        accessToken = fakeToken;

        // Token'ı session'a kaydet (1 saat geçerli)
        const expiresIn = 3600; // 1 saat
        const expiresAt = Date.now() + (expiresIn * 1000);

        sessionStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, JSON.stringify({
            token: accessToken,
            expiresAt: expiresAt
        }));

        debugLog('Fake token saved to session');

        // Sahte kullanıcı bilgilerini oluştur
        const fakeUserInfo = {
            email: 'test@example.com',
            name: 'Test Kullanıcı',
            picture: 'https://via.placeholder.com/150'
        };

        sessionStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(fakeUserInfo));
        debugLog('Fake user info saved:', fakeUserInfo);

        // Başarılı giriş
        resolve(true);
    });
}

/**
 * Token response'ı işle
 * @param {Object} response - Google'dan gelen token response
 */
function handleTokenResponse(response) {
    debugLog('Token response received:', response);

    if (response.error) {
        console.error('Token error:', response.error);

        if (window._authResolver) {
            window._authResolver.reject(new Error(response.error));
            delete window._authResolver;
        }
        return;
    }

    if (response.access_token) {
        accessToken = response.access_token;

        // Token'ı session'a kaydet (expires_in saniye cinsinden geliyor)
        const expiresIn = response.expires_in || 3600; // Varsayılan 1 saat
        const expiresAt = Date.now() + (expiresIn * 1000);

        sessionStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, JSON.stringify({
            token: accessToken,
            expiresAt: expiresAt
        }));

        debugLog('Token saved to session');

        // Kullanıcı bilgilerini al
        getUserInfo().then(userInfo => {
            sessionStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(userInfo));
            debugLog('User info saved:', userInfo);

            if (window._authResolver) {
                window._authResolver.resolve(true);
                delete window._authResolver;
            }
        }).catch(error => {
            console.error('Failed to get user info:', error);

            if (window._authResolver) {
                window._authResolver.reject(error);
                delete window._authResolver;
            }
        });
    }
}

/**
 * Kullanıcı çıkışı
 */
export function signOut() {
    debugLog('Signing out...');

    // TEST MODE: Google revoke'u atla
    // if (accessToken) {
    //     google.accounts.oauth2.revoke(accessToken, () => {
    //         debugLog('Token revoked');
    //     });
    // }

    // Session'ı temizle
    accessToken = null;
    sessionStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    sessionStorage.removeItem(STORAGE_KEYS.USER_INFO);

    debugLog('Sign out completed');
}

// ========================================
// TOKEN MANAGEMENT
// ========================================

/**
 * Access token'ı al
 * @returns {string|null}
 */
export function getAccessToken() {
    // Memory'den al
    if (accessToken) {
        return accessToken;
    }

    // Session'dan al
    const savedToken = sessionStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    if (savedToken) {
        const tokenData = JSON.parse(savedToken);

        // Token süresi geçmemiş mi kontrol et
        if (tokenData.expiresAt > Date.now()) {
            accessToken = tokenData.token;
            return accessToken;
        } else {
            debugLog('Token expired');
            sessionStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
        }
    }

    return null;
}

/**
 * Kullanıcı giriş yapmış mı kontrol et
 * @returns {boolean}
 */
export function isSignedIn() {
    return getAccessToken() !== null;
}

/**
 * Token'ın süresini kontrol et
 * @returns {boolean} - Token geçerli mi?
 */
export function checkTokenExpiry() {
    const savedToken = sessionStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);

    if (!savedToken) {
        return false;
    }

    const tokenData = JSON.parse(savedToken);
    const isValid = tokenData.expiresAt > Date.now();

    if (!isValid) {
        debugLog('Token expired, clearing...');
        signOut();
    }

    return isValid;
}

/**
 * Token'ı yenile (yeniden giriş iste)
 * @returns {Promise<boolean>}
 */
export async function refreshToken() {
    debugLog('Refreshing token...');

    try {
        signOut(); // Önce eski token'ı temizle
        await signIn(); // Yeniden giriş yap
        return true;
    } catch (error) {
        console.error('Token refresh failed:', error);
        return false;
    }
}

// ========================================
// USER INFO
// ========================================

/**
 * Kullanıcı bilgilerini Google'dan al
 * @returns {Promise<Object>}
 */
export async function getUserInfo() {
    // TEST MODE: Sahte kullanıcı bilgisi döndür
    const cached = getCachedUserInfo();
    if (cached) {
        return cached;
    }

    // Eğer cache'de yoksa sahte bilgi oluştur
    const fakeUserInfo = {
        email: 'test@example.com',
        name: 'Test Kullanıcı',
        picture: 'https://via.placeholder.com/150'
    };

    sessionStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(fakeUserInfo));
    return fakeUserInfo;

    // Orijinal kod (TEST MODE'da kullanılmıyor):
    /*
    const token = getAccessToken();

    if (!token) {
        throw new Error('No access token available');
    }

    try {
        const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to get user info');
        }

        const userInfo = await response.json();
        return {
            email: userInfo.email,
            name: userInfo.name,
            picture: userInfo.picture
        };
    } catch (error) {
        console.error('Get user info error:', error);
        throw error;
    }
    */
}

/**
 * Kaydedilmiş kullanıcı bilgilerini al
 * @returns {Object|null}
 */
export function getCachedUserInfo() {
    const userInfo = sessionStorage.getItem(STORAGE_KEYS.USER_INFO);
    return userInfo ? JSON.parse(userInfo) : null;
}

// ========================================
// API REQUEST HELPER
// ========================================

/**
 * Google API isteği yaparken token kontrolü ve error handling
 * @param {Function} apiFunction - API fonksiyonu
 * @param {Array} args - API fonksiyonuna gönderilecek argümanlar
 * @returns {Promise<any>}
 */
export async function withAuth(apiFunction, ...args) {
    // Token kontrolü
    if (!checkTokenExpiry()) {
        const refreshed = await refreshToken();

        if (!refreshed) {
            throw new Error('Token yenilenemedi. Lütfen tekrar giriş yapın.');
        }
    }

    try {
        return await apiFunction(...args);
    } catch (error) {
        // 401 Unauthorized hatası - token geçersiz
        if (error.status === 401) {
            debugLog('401 Unauthorized, attempting token refresh...');

            const refreshed = await refreshToken();

            if (refreshed) {
                // Yeniden dene
                return await apiFunction(...args);
            } else {
                throw new Error('Oturum süresi doldu. Lütfen tekrar giriş yapın.');
            }
        }

        throw error;
    }
}

// ========================================
// EXPORTS
// ========================================

export default {
    initAuth,
    signIn,
    signOut,
    getAccessToken,
    isSignedIn,
    checkTokenExpiry,
    refreshToken,
    getUserInfo,
    getCachedUserInfo,
    withAuth
};
