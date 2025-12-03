@echo off
chcp 65001 >nul
echo ========================================
echo   Günlük Takip Sistemi - Sunucu Başlatıcı
echo ========================================
echo.

REM Python'un yüklü olup olmadığını kontrol et
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [HATA] Python bulunamadı!
    echo.
    echo Python'u yüklemek için: https://www.python.org/downloads/
    echo.
    pause
    exit /b 1
)

echo [OK] Python bulundu
python --version
echo.

REM Port 8000'in kullanımda olup olmadığını kontrol et
netstat -an | findstr ":8000" >nul 2>&1
if %errorlevel% equ 0 (
    echo [UYARI] Port 8000 zaten kullanımda!
    echo.
    echo Mevcut sunucuyu kapatmak için Ctrl+C tuşlarına basın.
    echo.
    pause
    exit /b 1
)

echo [OK] Port 8000 kullanılabilir
echo.

REM Sunucuyu başlat ve tarayıcıyı aç
echo [BAŞLATILIYOR] HTTP sunucusu başlatılıyor...
echo [AÇILIYOR] Tarayıcı açılıyor...

REM Tarayıcıyı arka planda aç (sunucu başlamadan önce)
start http://localhost:8000

REM Sunucuyu başlat (bu pencereyi açık tutacak)
echo.
echo ========================================
echo   ✓ Sunucu başlatıldı!
echo   ✓ Tarayıcı açıldı
echo.
echo   Sunucu adresi: http://localhost:8000
echo.
echo   ⚠️  Bu pencereyi kapatmayın!
echo   Sunucuyu durdurmak için Ctrl+C tuşlarına basın.
echo ========================================
echo.

python -m http.server 8000

