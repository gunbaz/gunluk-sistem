# 🚀 Hızlı Başlangıç

## 1. Google Cloud Setup (5 dakika)

1. [Google Cloud Console](https://console.cloud.google.com/) → Yeni Proje
2. **APIs & Services > Library** → Aktif et:
   - Google Calendar API ✓
   - Google Drive API ✓
3. **Credentials > Create Credentials > OAuth client ID**
   - Type: Web application
   - Authorized origins: `https://yourusername.github.io`
   - Authorized redirect URIs: `https://yourusername.github.io/gunluk-sistem/`
4. **Client ID** kopyala

## 2. Kodu Hazırla (1 dakika)

```bash
# js/config.js dosyasını düzenle
export const CLIENT_ID = 'BURAYA_CLIENT_ID_YAPISTIR.apps.googleusercontent.com';
```

## 3. GitHub'a Yükle (2 dakika)

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/KULLANICI_ADIN/gunluk-sistem.git
git push -u origin main
```

## 4. GitHub Pages Aktif Et (1 dakika)

Settings → Pages → Source: **main** branch → Save

Site: `https://KULLANICI_ADIN.github.io/gunluk-sistem/`

## 5. Google Calendar Takvimlerini Oluştur (3 dakika)

[Google Calendar](https://calendar.google.com/) → **+** butonu → 5 takvim oluştur:

1. 🕌 Namaz Takibi
2. 💪 Spor
3. 🎯 Tam Odak
4. 📚 Düz Çalışma
5. ✅ Tamamlanan

Her takvim için: Ayarlar → **Takvimi entegre et** → **Takvim Kimliği** kopyala

## 6. İlk Giriş (2 dakika)

1. Site aç: `https://KULLANICI_ADIN.github.io/gunluk-sistem/`
2. **Google ile Giriş Yap**
3. Client Secret gir (Google Cloud Console'dan)
4. Google'da izin ver
5. 5 takvim ID'sini yapıştır
6. **Kaydet ve Başla** ✅

## ✅ Hazır!

Artık kullanmaya başlayabilirsin:

- ✅ **Namaz işaretle** → Tıkla
- 💪 **Spor planla** → Yarın için planla
- 🎯 **Sabah çalış** → Konu belirle, pomodoro başlat
- 🎮 **Oyun oyna** → Bitti mi? Çalış!

---

**Sorun mu var?** → README.md dosyasındaki "Sorun Giderme" bölümüne bak
