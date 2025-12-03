# 📅 Günlük Takip Sistemi

Namaz, spor, çalışma ve oyun dengesini yöneten kişisel takip sistemi. Google Calendar API ile entegre, GitHub Pages üzerinde çalışır.

## 🎯 Özellikler

- **🕌 Namaz Takibi:** Günlük 5 vakit namaz otomatik oluşturma ve takip
- **💪 Spor Programı:** Haftalık spor planlama ve takip
- **🎯 Tam Odak Çalışma:** Pomodoro tekniği ile 2 saatlik sabah çalışması
- **🎮 Oyun-Çalışma Sistemi:** Her oyun için belirli süre çalışma zorunluluğu
  - LoL Arena/TFT: Sıralama × 5 dakika
  - Dead Cells: Her kapı için 5 dakika
  - Borç sistemi (max 25 dakika)
- **📊 İstatistikler:** Haftalık performans takibi

## 🚀 Kurulum

### 1. Google Cloud Project Oluştur

1. [Google Cloud Console](https://console.cloud.google.com/) adresine git
2. Yeni proje oluştur: "Günlük Takip Sistemi"
3. **APIs & Services > Library** menüsünden şu API'leri aktif et:
   - Google Calendar API
   - Google Drive API

### 2. OAuth 2.0 Credentials Oluştur

1. **APIs & Services > Credentials** menüsüne git
2. **Create Credentials > OAuth client ID** seç
3. Application type: **Web application**
4. Name: "Günlük Takip Web Client"
5. **Authorized JavaScript origins** ekle:
   ```
   https://yourusername.github.io
   http://localhost:8000 (test için)
   ```
6. **Authorized redirect URIs** ekle:
   ```
   https://yourusername.github.io/gunluk-sistem/
   http://localhost:8000 (test için)
   ```
7. **Create** butonuna tıkla
8. **Client ID** ve **Client Secret** değerlerini kaydet

### 3. Kodu Düzenle

`js/config.js` dosyasını aç ve CLIENT_ID'yi güncelle:

```javascript
export const CLIENT_ID = 'YOUR_CLIENT_ID_HERE.apps.googleusercontent.com';
```

### 4. GitHub'a Yükle

```bash
git init
git add .
git commit -m "Initial commit: Günlük takip sistemi"
git branch -M main
git remote add origin https://github.com/yourusername/gunluk-sistem.git
git push -u origin main
```

### 5. GitHub Pages Aktif Et

1. GitHub repository'de **Settings > Pages** menüsüne git
2. Source: **Deploy from a branch**
3. Branch: **main** / **/ (root)**
4. **Save** butonuna tıkla
5. Site yayınlanacak: `https://yourusername.github.io/gunluk-sistem/`

### 6. Google Calendar Takvimlerini Oluştur

1. [Google Calendar](https://calendar.google.com/) adresine git
2. Sol menüden **+** butonuna tıklayarak 5 yeni takvim oluştur:
   - 🕌 Namaz Takibi
   - 💪 Spor
   - 🎯 Tam Odak
   - 📚 Düz Çalışma
   - ✅ Tamamlanan

3. Her takvim için:
   - Takvime tıkla
   - **Ayarlar ve Paylaşım** menüsüne git
   - **Takvimi entegre et** bölümündeki **Takvim Kimliği**'ni kopyala
   - Örnek: `abc123@group.calendar.google.com`

### 7. İlk Giriş

1. Sistemi aç: `https://yourusername.github.io/gunluk-sistem/`
2. **Google ile Giriş Yap** butonuna tıkla
3. Client Secret gir (ilk açılışta sorulur)
4. Google'da izin ver
5. 5 takvim ID'sini yapıştır
6. **Kaydet ve Başla** butonuna tıkla

## 📖 Kullanım

### Namaz Takibi

- Sistem her gün otomatik 5 namaz oluşturur
- **✅ Kılındı** veya **🕌 Kaza** butonlarına bas
- Google Calendar'da otomatik güncellenir

### Spor Programı

- Spor günleri: Pazartesi, Salı, Perşembe, Cuma, Cumartesi
- Bir gün önceden spor planla
- Saat, tür, süre ve notları belirle

### Tam Odak Çalışma

- Her sabah 2 saat (4 pomodoro)
- Konu belirlenmeden başlamaz
- 25dk çalış + 5dk mola × 4

### Oyun-Çalışma Sistemi

#### LoL Arena/TFT:
1. Oyun bitince **LoL Arena** butonuna bas
2. Kaçıncı olduğunu seç (1-8)
3. Sıralama × 5 dakika çalışma
4. Tam ekran modal açılır
5. **BAŞLA** butonuna bas ve çalış
6. Süre dolana kadar oyuna dönemezsin

#### Dead Cells:
1. Kapıya geldiğinde **Dead Cells** butonuna bas
2. 5 dakika çalışma ekle
3. **Sonra Çalışacağım** seçersen borca eklenir

#### Borç Sistemi:
- Maksimum borç: **25 dakika**
- Borç 25dk'ya ulaşırsa yeni oyun eklenemez
- **Borç Öde** butonuna basarak çalış
- Borç ödendikten sonra yeni oyun ekleyebilirsin

## 🛠️ Teknik Detaylar

### Teknoloji Stack
- **Frontend:** Vanilla JavaScript (ES6 Modules)
- **API:** Google Calendar API v3
- **Auth:** Google Identity Services (OAuth 2.0)
- **Hosting:** GitHub Pages
- **Storage:** localStorage + sessionStorage

### Dosya Yapısı
```
gunluk-sistem/
├── index.html
├── js/
│   ├── config.js       # Konfigürasyon ve sabitler
│   ├── auth.js         # Google OAuth authentication
│   ├── calendar.js     # Google Calendar API
│   ├── timer.js        # Pomodoro ve Oyun timer'ları
│   ├── gameSystem.js   # Oyun borç sistemi
│   └── ui.js           # UI rendering ve DOM manipulation
└── css/
    └── styles.css      # Responsive ve dark mode
```

### Veri Yönetimi

**sessionStorage:**
- `access_token`: OAuth token
- `user_info`: Kullanıcı bilgileri
- `timer_state`: Aktif timer durumu

**localStorage:**
- `client_secret`: Google Client Secret
- `calendar_ids`: 5 takvim ID'si
- `oyun_ayarlari`: Oyun çarpanları
- `aktif_borc`: Mevcut borç
- `oyun_gecmisi`: Oyun kayıtları (30 gün)

**Google Calendar:**
- Tüm namaz, spor, çalışma etkinlikleri
- Geçmiş kayıtlar
- İstatistik verisi

## 🔒 Güvenlik

- **Client Secret:** localStorage'da saklanır, kullanıcıdan alınır
- **Access Token:** sessionStorage'da, oturum boyunca
- **Token Expiry:** Otomatik yenileme
- **Scope Limiti:** Sadece takvim ve dosya erişimi

## 🎨 Özelleştirme

### Namaz Saatlerini Değiştir

`js/config.js` dosyasında:

```javascript
export const NAMAZ_LISTESI = [
    { id: 'sabah', name: 'Sabah', defaultTime: '06:00' }, // Buradan değiştir
    ...
];
```

### Oyun Çarpanlarını Değiştir

UI üzerinden **Ayarlar** (gelecekte eklenecek) veya `localStorage` üzerinden:

```javascript
localStorage.setItem('gunluk_sistem_oyun_ayarlari', JSON.stringify({
    lolArena: { carpan: 10 } // 10 dakika/sıra
}));
```

### Yeni Oyun Ekle

```javascript
gameSystem.yeniOyunEkle({
    id: 'yeniOyun',
    name: 'Valorant',
    emoji: '🎯',
    type: 'siralama',
    carpan: 5,
    minSira: 1,
    maxSira: 8
});
```

## 🐛 Sorun Giderme

### "Giriş yapılamadı" hatası:
- Client ID doğru mu kontrol et
- Authorized JavaScript origins ekli mi?
- Tarayıcı console'da hata var mı?

### "Namaz oluşturulamadı" hatası:
- Calendar ID'leri doğru mu?
- Google Calendar API aktif mi?
- OAuth scope'ları yeterli mi?

### Token süresi doldu:
- Sayfa yenilendiğinde otomatik yenilenir
- Manuel yenilemek için: Çıkış yap > Giriş yap

### Borç sıfırlanamıyor:
- Console aç: `F12`
- Şunu çalıştır: `localStorage.removeItem('gunluk_sistem_aktif_borc')`
- Sayfayı yenile

## 📝 Lisans

MIT License - İstediğin gibi kullan, değiştir, paylaş!

## 🤝 Katkıda Bulun

1. Fork yap
2. Feature branch oluştur (`git checkout -b feature/AmazingFeature`)
3. Commit at (`git commit -m 'Add some AmazingFeature'`)
4. Push yap (`git push origin feature/AmazingFeature`)
5. Pull Request aç

## 📧 İletişim

Sorular için: GitHub Issues kullan

---

**Not:** Bu sistem kişisel kullanım içindir. Tüm veriler Google Calendar'ında saklanır, hiçbir dış sunucuya gönderilmez.
