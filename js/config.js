// Google API Ayarları
const CLIENT_ID = '83552491335-jnkoc0bp6tsl25h1fuqitt9f793j0dnl.apps.googleusercontent.com';

// Client Secret'ı güvenli şekilde al
function getClientSecret() {
  let secret = localStorage.getItem('client_secret');
  
  if (!secret) {
    secret = prompt('Google Client Secret\'ı gir (sadece bir kere sorulacak):');
    if (secret) {
      localStorage.setItem('client_secret', secret);
    }
  }
  
  return secret;
}

// API Scope'ları
const SCOPES = [
  'https://www.googleapis.com/auth/calendar',
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/drive.file'
].join(' ');

// Takvim ID'leri (Google Calendar'dan alacaksın)
const CALENDAR_IDS = {
  namaz: '', // Doldurulacak
  spor: '', // Doldurulacak
  tamOdak: '', // Doldurulacak
  duzCalisma: '', // Doldurulacak
  tamamlanan: '' // Doldurulacak
};

// Sabit Değerler
const NAMAZ_LISTESI = ['Sabah', 'Öğle', 'İkindi', 'Akşam', 'Yatsı'];
const SPOR_GUNLERI = ['Pazartesi', 'Salı', 'Perşembe', 'Cuma', 'Cumartesi'];
const SPOR_TURLERI = ['Kardiyo', 'Ağırlık', 'Yoga', 'HIIT', 'Koşu', 'Yüzme'];

// Pomodoro Ayarları
const POMODORO = {
  calismaSuresi: 25 * 60, // 25 dakika (saniye cinsinden)
  molaSuresi: 5 * 60,      // 5 dakika
  uzunMola: 15 * 60        // 15 dakika
};

// Export (diğer dosyalarda kullanmak için)
export {
  CLIENT_ID,
  getClientSecret,
  SCOPES,
  CALENDAR_IDS,
  NAMAZ_LISTESI,
  SPOR_GUNLERI,
  SPOR_TURLERI,
  POMODORO
};
