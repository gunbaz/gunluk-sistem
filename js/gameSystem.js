// ========================================
// OYUN-ÇALIŞMA SİSTEMİ
// ========================================

import {
    OYUNLAR,
    MAX_BORC,
    STORAGE_KEYS,
    getOyunAyarlari,
    getTodayDate,
    debugLog
} from './config.js';

// ========================================
// OYUN EKLEME
// ========================================

/**
 * Oyun kaydı ekle ve borç hesapla
 * @param {string} oyunId - Oyun ID'si (lolArena, lolTFT, deadCells)
 * @param {number} veri - Sıralama veya sayı (oyun türüne göre)
 * @param {string} not - Opsiyonel not
 * @returns {Object} - {oyunId, sure, borcEklendi, toplamBorc}
 */
export function oyunEkle(oyunId, veri, not = '') {
    const oyunAyarlari = getOyunAyarlari(oyunId);

    if (!oyunAyarlari) {
        throw new Error(`Oyun bulunamadı: ${oyunId}`);
    }

    // Çalışma süresini hesapla
    const sure = borcHesapla(oyunId, veri);

    // Oyun kaydını oluştur
    const kayit = {
        oyunId: oyunId,
        oyunAdi: oyunAyarlari.name,
        tarih: getTodayDate(),
        saat: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        veri: veri, // Sıralama veya sayı
        sure: sure, // dakika
        not: not, // Kullanıcı notu
        tamamlandi: false,
        olusturulma: Date.now()
    };

    // Geçmişe ekle
    oyunGecmisiEkle(kayit);

    debugLog('Oyun eklendi:', kayit);

    return {
        oyunId: kayit.oyunId,
        oyunAdi: kayit.oyunAdi,
        sure: kayit.sure,
        kayit: kayit
    };
}

/**
 * Çalışma süresini hesapla
 * @param {string} oyunId - Oyun ID'si
 * @param {number} veri - Sıralama veya sayı
 * @returns {number} - Çalışma süresi (dakika)
 */
export function borcHesapla(oyunId, veri) {
    const oyunAyarlari = getOyunAyarlari(oyunId);

    if (!oyunAyarlari) {
        throw new Error(`Oyun bulunamadı: ${oyunId}`);
    }

    let sure = 0;

    if (oyunAyarlari.type === 'siralama') {
        // Sıralama × çarpan
        sure = veri * oyunAyarlari.carpan;
    } else if (oyunAyarlari.type === 'sayac') {
        // Sabit süre
        sure = oyunAyarlari.sure;
    } else if (oyunAyarlari.type === 'anlik') {
        // Sabit süre
        sure = oyunAyarlari.sure;
    }

    return sure;
}

// ========================================
// BORÇ YÖNETİMİ
// ========================================

/**
 * Aktif borcu getir
 * @returns {Object} - {toplam, liste}
 */
export function aktifBorcGetir() {
    const saved = localStorage.getItem(STORAGE_KEYS.AKTIF_BORC);

    if (!saved) {
        return {
            toplam: 0,
            liste: []
        };
    }

    try {
        return JSON.parse(saved);
    } catch (error) {
        console.error('Borç verisi okunamadı:', error);
        return {
            toplam: 0,
            liste: []
        };
    }
}

/**
 * Borca ekle
 * @param {string} oyunId - Oyun ID'si
 * @param {number} sure - Süre (dakika)
 * @param {Object} metadata - Ek bilgiler
 */
export function borcEkle(oyunId, sure, metadata = {}) {
    const borc = aktifBorcGetir();

    const borcItem = {
        oyunId: oyunId,
        sure: sure,
        tarih: getTodayDate(),
        saat: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        ...metadata
    };

    borc.liste.push(borcItem);
    borc.toplam += sure;

    localStorage.setItem(STORAGE_KEYS.AKTIF_BORC, JSON.stringify(borc));

    debugLog('Borca eklendi:', borcItem);
}

/**
 * Borç öde (belirli bir süre kadar)
 * @param {number} sure - Ödenecek süre (dakika)
 * @returns {Object} - {odenen, kalan}
 */
export function borcOde(sure) {
    const borc = aktifBorcGetir();

    if (borc.toplam === 0) {
        debugLog('Borç yok');
        return {
            odenen: 0,
            kalan: 0
        };
    }

    let kalanOdeme = sure;
    const yeniListe = [];

    // FIFO (First In First Out) - İlk borçtan başla
    for (const item of borc.liste) {
        if (kalanOdeme <= 0) {
            yeniListe.push(item);
            continue;
        }

        if (item.sure <= kalanOdeme) {
            // Bu borcu tamamen öde
            kalanOdeme -= item.sure;
        } else {
            // Kısmi ödeme
            item.sure -= kalanOdeme;
            kalanOdeme = 0;
            yeniListe.push(item);
        }
    }

    const yeniBorc = {
        toplam: Math.max(0, borc.toplam - sure),
        liste: yeniListe
    };

    localStorage.setItem(STORAGE_KEYS.AKTIF_BORC, JSON.stringify(yeniBorc));

    debugLog('Borç ödendi:', {
        odenen: sure,
        kalan: yeniBorc.toplam
    });

    return {
        odenen: sure,
        kalan: yeniBorc.toplam
    };
}

/**
 * Borcu manuel ayarla
 * @param {number} yeniBorc - Yeni borç değeri (dakika)
 */
export function borcManuelAyarla(yeniBorc) {
    if (yeniBorc < 0 || yeniBorc > MAX_BORC) {
        throw new Error(`Geçersiz borç değeri: ${yeniBorc}`);
    }

    const borc = {
        toplam: yeniBorc,
        liste: yeniBorc > 0 ? [{
            oyunId: 'manuel',
            sure: yeniBorc,
            tarih: getTodayDate(),
            notlar: { oyunAdi: 'Manuel Düzenleme' }
        }] : []
    };

    localStorage.setItem(STORAGE_KEYS.AKTIF_BORC, JSON.stringify(borc));

    debugLog('Borç manuel ayarlandı:', yeniBorc);

    return borc;
}

/**
 * Borç limitini kontrol et
 * @returns {boolean} - Limit aşıldı mı?
 */
export function borcLimitKontrol() {
    const borc = aktifBorcGetir();
    return borc.toplam >= MAX_BORC;
}

/**
 * Borç oranını hesapla (0-1 arası)
 * @returns {number}
 */
export function borcOraniHesapla() {
    const borc = aktifBorcGetir();
    return Math.min(borc.toplam / MAX_BORC, 1);
}

/**
 * Tüm borcu temizle
 */
export function borcTemizle() {
    localStorage.removeItem(STORAGE_KEYS.AKTIF_BORC);
    debugLog('Borç temizlendi');
}

// ========================================
// OYUN GEÇMİŞİ
// ========================================

/**
 * Oyun geçmişini getir
 * @param {number} gunSayisi - Kaç günlük geçmiş (varsayılan 30)
 * @returns {Array}
 */
export function oyunGecmisiGetir(gunSayisi = 30) {
    const saved = localStorage.getItem(STORAGE_KEYS.OYUN_GECMISI);

    if (!saved) {
        return [];
    }

    try {
        const gecmis = JSON.parse(saved);

        // Eski kayıtları filtrele
        const cutoffDate = Date.now() - (gunSayisi * 24 * 60 * 60 * 1000);
        return gecmis.filter(kayit => kayit.olusturulma > cutoffDate);
    } catch (error) {
        console.error('Geçmiş okunamadı:', error);
        return [];
    }
}

/**
 * Bugünkü oyun kayıtlarını getir
 * @returns {Array}
 */
export function bugunOyunlariGetir() {
    const gecmis = oyunGecmisiGetir(1);
    const bugun = getTodayDate();

    return gecmis.filter(kayit => kayit.tarih === bugun);
}

/**
 * Oyun geçmişine ekle
 * @param {Object} kayit - Oyun kaydı
 */
export function oyunGecmisiEkle(kayit) {
    let gecmis = oyunGecmisiGetir(30); // Son 30 günü tut

    gecmis.push(kayit);

    // En fazla 1000 kayıt tut
    if (gecmis.length > 1000) {
        gecmis = gecmis.slice(-1000);
    }

    localStorage.setItem(STORAGE_KEYS.OYUN_GECMISI, JSON.stringify(gecmis));
}

/**
 * Oyun kaydını güncelle
 * @param {number} olusturulma - Kayıt timestamp'i
 * @param {Object} updates - Güncellenecek alanlar
 */
export function oyunKayitGuncelle(olusturulma, updates) {
    const gecmis = oyunGecmisiGetir(30);

    const index = gecmis.findIndex(k => k.olusturulma === olusturulma);

    if (index === -1) {
        debugLog('Kayıt bulunamadı:', olusturulma);
        return;
    }

    gecmis[index] = {
        ...gecmis[index],
        ...updates
    };

    localStorage.setItem(STORAGE_KEYS.OYUN_GECMISI, JSON.stringify(gecmis));

    debugLog('Kayıt güncellendi:', gecmis[index]);
}

/**
 * Oyun kaydını sil
 * @param {number} olusturulma - Kayıt timestamp'i
 */
export function oyunKayitSil(olusturulma) {
    let gecmis = oyunGecmisiGetir(30);

    const index = gecmis.findIndex(k => k.olusturulma === olusturulma);

    if (index === -1) {
        debugLog('Silinecek kayıt bulunamadı:', olusturulma);
        return;
    }

    // Kayıtı sil
    gecmis.splice(index, 1);

    localStorage.setItem(STORAGE_KEYS.OYUN_GECMISI, JSON.stringify(gecmis));

    debugLog('Kayıt silindi:', olusturulma);
}

/**
 * Tamamlanmamış oyun kayıtlarını getir
 * @returns {Array}
 */
export function tamamlanmamisOyunlariGetir() {
    const bugun = bugunOyunlariGetir();
    return bugun.filter(kayit => !kayit.tamamlandi);
}

// ========================================
// İSTATİSTİKLER
// ========================================

/**
 * Bugünkü oyun istatistiklerini hesapla
 * @returns {Object}
 */
export function bugunIstatistikleri() {
    const bugun = bugunOyunlariGetir();

    const toplamOyun = bugun.length;
    const tamamlanan = bugun.filter(k => k.tamamlandi).length;
    const toplamSure = bugun.reduce((acc, k) => acc + k.sure, 0);
    const tamamlananSure = bugun.filter(k => k.tamamlandi).reduce((acc, k) => acc + k.sure, 0);

    return {
        toplamOyun,
        tamamlanan,
        bekleyen: toplamOyun - tamamlanan,
        toplamSure,
        tamamlananSure,
        kalanSure: toplamSure - tamamlananSure
    };
}

/**
 * Haftalık oyun istatistiklerini hesapla
 * @returns {Object}
 */
export function haftalikIstatistikler() {
    const gecmis = oyunGecmisiGetir(7);

    const toplamOyun = gecmis.length;
    const toplamSure = gecmis.reduce((acc, k) => acc + k.sure, 0); // dakika
    const tamamlananSure = gecmis.filter(k => k.tamamlandi).reduce((acc, k) => acc + k.sure, 0);

    // Oyun türlerine göre dağılım
    const oyunDagilimi = {};
    gecmis.forEach(k => {
        if (!oyunDagilimi[k.oyunId]) {
            oyunDagilimi[k.oyunId] = {
                oyunAdi: k.oyunAdi,
                sayi: 0,
                sure: 0
            };
        }
        oyunDagilimi[k.oyunId].sayi++;
        oyunDagilimi[k.oyunId].sure += k.sure;
    });

    return {
        toplamOyun,
        toplamSure, // dakika
        toplamSaat: (toplamSure / 60).toFixed(1), // saat
        tamamlananSure, // dakika
        tamamlananSaat: (tamamlananSure / 60).toFixed(1), // saat
        oyunDagilimi
    };
}

// ========================================
// OYUN AYARLARI YÖNETİMİ
// ========================================

/**
 * Yeni oyun ekle (kullanıcı tanımlı)
 * @param {Object} oyunData - Oyun verisi
 */
export function yeniOyunEkle(oyunData) {
    const { id, name, emoji, type, carpan, sure, minSira, maxSira } = oyunData;

    if (!id || !name || !type) {
        throw new Error('Eksik oyun verisi');
    }

    const savedAyarlar = localStorage.getItem(STORAGE_KEYS.OYUN_AYARLARI);
    const ayarlar = savedAyarlar ? JSON.parse(savedAyarlar) : {};

    ayarlar[id] = {
        id,
        name,
        emoji: emoji || '🎮',
        type, // 'siralama' | 'anlik' | 'sayac'
        carpan: carpan || 5,
        sure: sure || 5,
        minSira: minSira || 1,
        maxSira: maxSira || 8,
        custom: true // Kullanıcı tarafından eklendi
    };

    localStorage.setItem(STORAGE_KEYS.OYUN_AYARLARI, JSON.stringify(ayarlar));

    debugLog('Yeni oyun eklendi:', ayarlar[id]);
}

/**
 * Oyunu sil (sadece custom oyunlar)
 * @param {string} oyunId - Oyun ID'si
 */
export function oyunSil(oyunId) {
    const savedAyarlar = localStorage.getItem(STORAGE_KEYS.OYUN_AYARLARI);
    const ayarlar = savedAyarlar ? JSON.parse(savedAyarlar) : {};

    if (!ayarlar[oyunId]) {
        throw new Error('Oyun bulunamadı');
    }

    if (!ayarlar[oyunId].custom) {
        throw new Error('Varsayılan oyunlar silinemez');
    }

    delete ayarlar[oyunId];
    localStorage.setItem(STORAGE_KEYS.OYUN_AYARLARI, JSON.stringify(ayarlar));

    debugLog('Oyun silindi:', oyunId);
}

/**
 * Tüm oyunları getir (varsayılan + custom)
 * @returns {Array}
 */
export function tumOyunlariGetir() {
    const savedAyarlar = localStorage.getItem(STORAGE_KEYS.OYUN_AYARLARI);
    const customAyarlar = savedAyarlar ? JSON.parse(savedAyarlar) : {};

    const tumOyunlar = [];

    // Varsayılan oyunlar
    Object.values(OYUNLAR).forEach(oyun => {
        const customAyar = customAyarlar[oyun.id];
        tumOyunlar.push(customAyar || oyun);
    });

    // Custom oyunlar
    Object.values(customAyarlar).forEach(oyun => {
        if (oyun.custom && !OYUNLAR[oyun.id]) {
            tumOyunlar.push(oyun);
        }
    });

    return tumOyunlar;
}

// ========================================
// VALIDATION
// ========================================

/**
 * Oyun verisi validasyonu
 * @param {string} oyunId - Oyun ID'si
 * @param {number} veri - Sıralama veya sayı
 * @returns {boolean}
 */
export function validateOyunVerisi(oyunId, veri) {
    const oyunAyarlari = getOyunAyarlari(oyunId);

    if (!oyunAyarlari) {
        return false;
    }

    if (oyunAyarlari.type === 'siralama') {
        return veri >= (oyunAyarlari.minSira || 1) && veri <= (oyunAyarlari.maxSira || 8);
    }

    if (oyunAyarlari.type === 'sayac' || oyunAyarlari.type === 'anlik') {
        return veri > 0;
    }

    return false;
}

/**
 * Oyun ekleme yapılabilir mi kontrol et (borç limiti)
 * @returns {Object} - {yapilabilir, mesaj}
 */
export function oyunEklenebilirMi() {
    const limitAsimi = borcLimitKontrol();

    if (limitAsimi) {
        const borc = aktifBorcGetir();
        return {
            yapilabilir: false,
            mesaj: `Borç limiti aşıldı! Önce ${borc.toplam} dakikalık borcu ödemen gerekiyor.`
        };
    }

    return {
        yapilabilir: true,
        mesaj: ''
    };
}

// ========================================
// EXPORTS
// ========================================

export default {
    // Oyun ekleme
    oyunEkle,
    borcHesapla,

    // Borç yönetimi
    aktifBorcGetir,
    borcEkle,
    borcOde,
    borcManuelAyarla,
    borcLimitKontrol,
    borcOraniHesapla,
    borcTemizle,

    // Geçmiş
    oyunGecmisiGetir,
    bugunOyunlariGetir,
    oyunGecmisiEkle,
    oyunKayitGuncelle,
    oyunKayitSil,
    tamamlanmamisOyunlariGetir,

    // İstatistikler
    bugunIstatistikleri,
    haftalikIstatistikler,

    // Oyun yönetimi
    yeniOyunEkle,
    oyunSil,
    tumOyunlariGetir,

    // Validation
    validateOyunVerisi,
    oyunEklenebilirMi
};
