# 🧪 TEST TALİMATLARI

## ÖNEMLİ: Kod düzeltmeleri tamamlandı! ✅

✅ CLIENT_ID güncellendi
✅ STORAGE_KEYS eksik key'ler eklendi
✅ Tüm modüller hazır

---

## 🚀 TEST BAŞLAT

### ADIM 1: Local Sunucu Başlat

**Windows PowerShell / CMD:**
```bash
cd "C:\Users\yigit\OneDrive\Masaüstü\sistem"
python -m http.server 8000
```

**Veya Node.js ile:**
```bash
npx http-server -p 8000
```

**Sunucu başladığında göreceksin:**
```
Serving HTTP on :: port 8000 (http://[::]:8000/) ...
```

---

### ADIM 2: Tarayıcıda Aç

1. **Chrome veya Firefox aç**
2. **Adres çubuğuna yaz:**
   ```
   http://localhost:8000
   ```
3. **F12 tuşuna bas** (Developer Console)
4. **Console sekmesine geç** (hataları görmek için)

---

### ADIM 3: İlk Giriş Testi

#### Beklenen Görünüm:
```
┌─────────────────────────────────────┐
│  📅 Günlük Takip Sistemi            │
│  Namaz, Spor, Çalışma ve Oyun       │
│  Dengeni Yönet                       │
│                                      │
│  [Google ile Giriş Yap]             │
└─────────────────────────────────────┘
```

#### Test Adımları:

**1. "Google ile Giriş Yap" butonuna tıkla**

**Beklenen:** Prompt açılmalı
```
🔐 Google Cloud Client Secret'ınızı girin:
(Bu bilgi sadece tarayıcınızda saklanır)
```

**Gir:**
```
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
```

**2. Google OAuth popup açılmalı**

**EĞER POPUP AÇILMAZSA:**
- Console'da şu hataları ara:
  - ❌ `CLIENT_ID is not defined` → config.js kontrol et
  - ❌ `Failed to load gsi client` → İnternet bağlantısı
  - ❌ `Invalid client` → OAuth credentials yanlış

**3. Google hesabını seç ve izin ver**

**Beklenen:** "Günlük Takip Sistemi bu izinleri istiyor" ekranı

**İzinler:**
- ✅ Google Calendar'ı görüntüle ve düzenle
- ✅ Google Drive'da dosya oluştur

**"İzin Ver" butonuna tıkla**

**4. Takvim Setup ekranı açılmalı**

---

### ADIM 4: Takvim Kurulumu

#### Beklenen Ekran:
```
📝 İlk Kurulum
Google Calendar takvimlerini ayarlayalım

1. Google Calendar'a git
2. 5 yeni takvim oluştur:
   - 🕌 Namaz Takibi
   - 💪 Spor
   - 🎯 Tam Odak
   - 📚 Düz Çalışma
   - ✅ Tamamlanan

[5 input alanı]
[Kaydet ve Başla]
```

#### Test Adımları:

**1. Yeni sekmede Google Calendar aç:**
```
https://calendar.google.com
```

**2. Sol tarafta "Diğer takvimler" yanındaki + tıkla**

**3. "Yeni takvim oluştur" seç**

**4. İlk takvimi oluştur:**
- İsim: `Namaz Takibi`
- Açıklama: (opsiyonel)
- **"Takvim oluştur" tıkla**

**5. Takvim ID'sini al:**
- Sol tarafta "Namaz Takibi" yanındaki 3 nokta
- "Ayarlar ve paylaşım"
- Aşağı kaydır → "Takvimi entegre et"
- **"Takvim Kimliği"** kopyala

**Örnek ID:**
```
abc123xyz@group.calendar.google.com
```

**6. Aynı şekilde diğer 4 takvimi de oluştur:**
- 💪 Spor
- 🎯 Tam Odak
- 📚 Düz Çalışma
- ✅ Tamamlanan

**7. 5 ID'yi de sisteme yapıştır**

**8. "Kaydet ve Başla" tıkla**

**Beklenen:** Dashboard açılmalı

---

### ADIM 5: Dashboard Testi

#### Beklenen Görünüm:
```
┌────────────────────────────────────────────┐
│ 📅 Günlük Takip | Bugün: 12 Ekim 2025    │
│ user@email.com                    [Çıkış]  │
├────────────────────────────────────────────┤
│ 🕌 NAMAZ TAKİBİ                            │
│ [Sabah] [Öğle] [İkindi] [Akşam] [Yatsı]   │
├────────────────────────────────────────────┤
│ 💪 SPOR PROGRAMI                           │
├────────────────────────────────────────────┤
│ 🎯 TAM ODAK ÇALIŞMA                        │
├────────────────────────────────────────────┤
│ 🎮 OYUN-ÇALIŞMA SİSTEMİ                    │
│ Borç: 0/25 dakika                          │
│ [🎮 LoL Arena] [♟️ TFT] [⚔️ Dead Cells]  │
├────────────────────────────────────────────┤
│ 📊 BU HAFTA                                │
└────────────────────────────────────────────┘
```

---

### ADIM 6: Namaz Takibi Testi

**1. Namaz bölümüne bak**

**Beklenen:** 5 namaz kartı görmeli:
- Sabah (06:00)
- Öğle (13:00)
- İkindi (16:30)
- Akşam (19:00)
- Yatsı (21:00)

**2. "Sabah" namazında "✅ Kılındı" butonuna tıkla**

**Beklenen:**
- Buton disabled olmalı
- Kart yeşil renk almalı
- Console'da: `Event updated: ...`

**3. Google Calendar'ı kontrol et**

**Yeni sekmede:**
```
https://calendar.google.com
```

**Sol tarafta "Namaz Takibi" takvimini bul**

**Bugün için "🕌 Sabah Namazı" etkinliği görmeli**

**Etkinliğe tıkla:**
- Açıklama: `✅ Kılındı - 12:07` (şu anki saat)

**4. "Öğle" namazında "🕌 Kaza" butonuna tıkla**

**Beklenen:**
- Kart sarı renk almalı
- Google Calendar'da açıklama: `🕌 Kaza`

**✅ TEST BAŞARILI: Namaz takibi çalışıyor!**

---

### ADIM 7: Spor Programı Testi

**1. Spor bölümüne bak**

**Beklenen mesaj:**
```
Bugün spor günü mü? (Cumartesi)
[Evet] [Hayır]
```

**2. "Evet" checkbox'ını işaretle**

**Beklenen:** Form açılmalı:
```
Saat: [17:00]
Spor Türü: [Kardiyo ▼]
Süre (dakika): [60]
Notlar: [____________]
[Planla]
```

**3. Formu doldur:**
- Saat: `18:00`
- Tür: `Ağırlık`
- Süre: `90`
- Notlar: `Üst vücut`

**4. "Planla" butonuna tıkla**

**Beklenen:**
- Alert: "Spor planlandı! ✅"
- Form kapanmalı
- Durum: "✅ Bugün için spor planlandı"

**5. Google Calendar kontrol et**

**"Spor" takviminde bugün:**
- 18:00 - 19:30
- 💪 Ağırlık
- Notlar: Üst vücut

**✅ TEST BAŞARILI: Spor planlama çalışıyor!**

---

### ADIM 8: Tam Odak Çalışma Testi

**1. Tam Odak bölümüne git**

**Beklenen:**
```
Bugün için tam odak henüz planlanmadı.
[Tam Odak Planla]
```

**2. "Tam Odak Planla" butonuna tıkla**

**Beklenen:** Modal açılmalı:
```
Tam Odak Planla
─────────────────
Bu 2 saatte ne çalışacaksın?
[_____________________________]
⚠️ Konu belirlenmeden başlayamazsın!

Başlangıç Saati: [07:00]

[İptal] [Planla ve Başla]
```

**3. Konu girmeden "Planla" butonuna tıkla**

**Beklenen:** Alert: "Lütfen çalışma konusu girin!"

**4. Konu gir:**
```
React Hooks öğrenme
```

**5. "Planla ve Başla" tıkla**

**Beklenen:**
- Modal kapanmalı
- Alert: "Tam odak planlandı!"
- Pomodoro timer görünmeli:
```
25:00
Çalışma
Pomodoro: 0/4
[Başla]
```

**6. "Başla" butonuna tıkla**

**Beklenen:**
- Timer başlamalı: `24:59` → `24:58` ...
- Durum: "Çalışma"
- Buton: "Devam Ediyor..." (disabled)

**7. 10 saniye bekle ve kontrol et:**
- Timer: `24:50` olmalı
- Her saniye güncellenmeli

**✅ TEST BAŞARILI: Pomodoro timer çalışıyor!**

**NOT:** 25dk beklemek zorunda değilsin, bir sonraki teste geç.

---

### ADIM 9: Oyun Sistemi Testi (ÖNEMLİ!)

#### Test 9.1: LoL Arena - Sıralama Bazlı

**1. "🎮 LoL Arena" butonuna tıkla**

**Beklenen:** Modal açılmalı:
```
🎮 LoL Arena
─────────────
Kaçıncı oldun?
[1. Sıra (5 dakika) ▼]

[İptal] [Ekle]
```

**2. Dropdown'dan "3" seç**

**Beklenen:** `3. Sıra (15 dakika)` seçili

**3. "Ekle" butonuna tıkla**

**Beklenen:** TAM EKRAN MODAL AÇILMALI:
```
┌────────────────────────────────────────────┐
│                                             │
│         🎮 LoL Arena                        │
│         Sıra 3 → 15 dakika                  │
│                                             │
│              ┌─────────┐                    │
│              │  15:00  │  ← Timer ring      │
│              └─────────┘                    │
│                                             │
│     [▶ BAŞLA]  [⏸ PAUSE]  [Sonra]         │
│                                             │
│  ⚠️ Süre dolmadan oyuna dönemezsiniz        │
│                                             │
└────────────────────────────────────────────┘
```

**4. ESC tuşuna bas**

**Beklenen:** Modal KAPANMAMALI (engellendi!)

**5. Modal dışına tıkla**

**Beklenen:** Modal KAPANMAMALI

**6. "▶ BAŞLA" butonuna tıkla**

**Beklenen:**
- Timer başlamalı: `15:00` → `14:59` → `14:58` ...
- "▶ BAŞLA" butonu kaybolmalı
- "⏸ PAUSE" butonu görünmeli
- Timer ring animasyon yapmalı (yeşil çember)

**7. "⏸ PAUSE" tıkla**

**Beklenen:**
- Timer durmalı (örn: `14:52` kalmalı)
- Buton: "▶ DEVAM" olmalı

**8. "▶ DEVAM" tıkla**

**Beklenen:**
- Timer devam etmeli: `14:51` → `14:50` ...

**9. "Sonra Çalışacağım" butonuna tıkla**

**Beklenen:**
- Modal kapanmalı
- Alert: "15 dakika borca eklendi."
- Borç göstergesi: `15 / 25 dakika`
- Progress bar %60 dolu

**✅ TEST BAŞARILI: Oyun timer modal çalışıyor!**

---

#### Test 9.2: Dead Cells - Sayaç Bazlı

**1. "⚔️ Dead Cells" butonuna tıkla**

**Beklenen:** Modal direkt açılmalı (dropdown yok):
```
⚔️ Dead Cells
Kapı → 5 dakika

Timer: 5:00
[▶ BAŞLA] [Sonra]
```

**2. "Sonra" butonuna tıkla**

**Beklenen:**
- Modal kapanmalı
- Alert: "5 dakika borca eklendi."
- Borç: `20 / 25 dakika` (%80)

**3. Tekrar "⚔️ Dead Cells" tıkla → "Sonra"**

**Beklenen:**
- Borç: `25 / 25 dakika` (%100)
- Progress bar kırmızı

**4. Tekrar "⚔️ Dead Cells" tıkla**

**Beklenen:**
- Buton **DISABLED** olmalı (gri, tıklanamaz)
- Alert: "Borç limiti aşıldı! Önce 25 dakikalık borcu ödemen gerekiyor."

**✅ TEST BAŞARILI: Borç limit sistemi çalışıyor!**

---

#### Test 9.3: Borç Ödeme

**1. "Borç Öde" bölümüne git**

**Beklenen:**
```
Borç Öde:
[Çalışmaya Başla (25dk)]
```

**2. "Çalışmaya Başla" butonuna tıkla**

**Beklenen:** Tam ekran modal:
```
Borç Ödeme
25 dakika

Timer: 25:00
[▶ BAŞLA]
```

**NOT:** "Sonra" butonu YOK (borç ödemede erteleme yok!)

**3. "▶ BAŞLA" tıkla**

**4. 5 saniye bekle**

**5. Console'u aç (F12) ve şunu yaz:**
```javascript
// Timer'ı hızlı bitir (test için)
if (window.currentOyunTimer) {
    window.currentOyunTimer.kalanSure = 0;
}
```

**Beklenen:**
- Modal kapanmalı
- Alert: "🎉 Borç ödendi! Artık yeni oyun ekleyebilirsin!"
- Borç: `0 / 25 dakika`
- Oyun butonları **AKTİF** olmalı

**✅ TEST BAŞARILI: Borç ödeme çalışıyor!**

---

### ADIM 10: İstatistikler Testi

**1. "📊 Bu Hafta" bölümüne git**

**Beklenen:**
```
🕌 Namaz: 2/35 █░░░░░░░░ 6%
   ✅ 1 Kılındı, 🕌 1 Kaza

💪 Spor: 1/5 ██░░░░░░░ 20%

🎯 Tam Odak: 0 saat
   0/7 gün

🎮 Oyun/Çalışma Dengesi: 0.3s oyun → 0.4s çalışma
```

**2. Birkaç namaz daha işaretle**

**3. Sayfa yenile (F5)**

**Beklenen:** İstatistikler güncellenmiş olmalı

**✅ TEST BAŞARILI: İstatistikler çalışıyor!**

---

### ADIM 11: Dark Mode Testi

**1. Windows ayarlarına git:**
- Settings → Personalization → Colors
- Choose your color: **Dark**

**2. Sayfayı yenile (F5)**

**Beklenen:**
- Arka plan: Koyu siyah
- Yazılar: Beyaz
- Kartlar: Koyu gri
- Tüm renkler dark mode'a uygun

**3. Light mode'a geri dön**

**Beklenen:** Aydınlık tema

**✅ TEST BAŞARILI: Dark mode çalışıyor!**

---

### ADIM 12: Responsive Testi

**1. Tarayıcı genişliğini daralt**

**Veya F12 → Device toolbar (Ctrl+Shift+M)**

**2. Mobil görünümü seç (iPhone SE veya Galaxy S8)**

**Beklenen:**
- Kartlar tek sütun
- Butonlar tam genişlik
- Yazılar okunabilir
- Timer modal tam ekran
- Kaydırmalar çalışıyor

**✅ TEST BAŞARILI: Responsive tasarım çalışıyor!**

---

## 📋 TEST CHECKLIST

Tüm testleri yaptıktan sonra işaretle:

```
☐ Local sunucu başladı
☐ Sayfa açıldı, console temiz
☐ Client Secret girişi başarılı
☐ Google OAuth popup açıldı
☐ Giriş başarılı
☐ Takvim setup ekranı açıldı
☐ 5 takvim oluşturuldu
☐ 5 takvim ID'si girildi
☐ Dashboard göründü
☐ Namaz işaretleme çalışıyor
☐ Google Calendar'da namaz görünüyor
☐ Spor planlama çalışıyor
☐ Google Calendar'da spor görünüyor
☐ Tam odak konu girişi zorunlu
☐ Pomodoro timer başlıyor
☐ Timer saniye saniye sayıyor
☐ LoL Arena sıralama alıyor
☐ Tam ekran modal açılıyor
☐ ESC tuşu engelleniyor
☐ Modal dışı tıklama engelleniyor
☐ Timer pause/resume çalışıyor
☐ "Sonra" butonu borca ekliyor
☐ Dead Cells direkt ekliyor
☐ Borç 25dk'da limit çalışıyor
☐ Oyun butonları disable oluyor
☐ Borç ödeme çalışıyor
☐ Borç ödenince butonlar aktif
☐ İstatistikler doğru hesaplanıyor
☐ Dark mode çalışıyor
☐ Responsive tasarım çalışıyor
```

---

## ❌ SORUN GİDERME

### Sorun: Google popup açılmıyor

**Console'da ne yazıyor?**

**Hata 1:** `Uncaught ReferenceError: google is not defined`
- **Çözüm:** Google GSI script yüklenmedi
- **Kontrol:** `index.html`'de `<script src="https://accounts.google.com/gsi/client">` var mı?
- **Bekle:** 2-3 saniye sonra tekrar dene

**Hata 2:** `Invalid client`
- **Çözüm:** CLIENT_ID yanlış
- **Kontrol:** `js/config.js`'de CLIENT_ID doğru mu?

**Hata 3:** `redirect_uri_mismatch`
- **Çözüm:** OAuth Authorized JavaScript origins eksik
- **Git:** Google Cloud Console → Credentials
- **Ekle:** `http://localhost:8000`

---

### Sorun: Namaz oluşturmuyor

**Console'da ne yazıyor?**

**Hata 1:** `401 Unauthorized`
- **Çözüm:** Token alınmamış
- **Kontrol:** sessionStorage'da `gunluk_sistem_access_token` var mı?
- **F12 → Application → Session Storage**

**Hata 2:** `403 Forbidden`
- **Çözüm:** Calendar API enabled değil
- **Git:** Google Cloud Console → APIs & Services → Library
- **Aktif et:** Google Calendar API

**Hata 3:** `404 Not Found (calendarId)`
- **Çözüm:** Takvim ID'si yanlış
- **Kontrol:** localStorage'da `gunluk_sistem_calendar_ids`
- **Düzelt:** Çıkış yap → Tekrar gir → ID'leri yeniden gir

---

### Sorun: Timer çalışmıyor

**Console'da ne yazıyor?**

**Hata 1:** `setInterval is not defined`
- **Çözüm:** JavaScript hatası
- **Kontrol:** `timer.js` import edildi mi?

**Hata 2:** Timer görünüyor ama saymıyor
- **Çözüm:** Timer başlatılmamış
- **Kontrol:** "BAŞLA" butonuna bastın mı?

---

### Sorun: Borç sıfırlanamıyor

**Manuel sıfırlama:**

**1. Console aç (F12)**

**2. Şunu yaz:**
```javascript
localStorage.removeItem('gunluk_sistem_aktif_borc');
location.reload();
```

---

## 🎯 SON KONTROL

**Tüm testler başarılıysa:**

✅ Sistem tamamen çalışıyor!
✅ GitHub'a yüklemeye hazır!
✅ GitHub Pages deploy edilebilir!

**NEXT STEP: GitHub'a Yükle**

```bash
git init
git add .
git commit -m "Initial commit: Günlük takip sistemi"
git branch -M main
git remote add origin https://github.com/KULLANICI_ADIN/gunluk-sistem.git
git push -u origin main
```

**Sonra:**
- GitHub → Settings → Pages
- Source: main branch
- Save
- Site: `https://KULLANICI_ADIN.github.io/gunluk-sistem/`

---

## 📞 DESTEK

**Hata bulursan:**
1. Console screenshot al
2. Hangi adımda olduğunu belirt
3. Ne beklediğini, ne gördüğünü yaz

**Ben yardımcı olurum!** 🚀
