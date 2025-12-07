# Quick Start Script - Use this if Expo Go doesn't work

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Appimo - Quick Start Guide" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Choose an option:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Try Expo Go (requires Expo Go app on phone)" -ForegroundColor White
Write-Host "2. Build APK for direct installation (requires Android device connected)" -ForegroundColor White
Write-Host "3. Run in web browser (easiest for testing)" -ForegroundColor White
Write-Host ""

$choice = Read-Host "Enter your choice (1, 2, or 3)"

switch ($choice) {
    "1" {
        Write-Host ""
        Write-Host "Starting Expo Go server..." -ForegroundColor Yellow
        Write-Host "Scan the QR code with your Expo Go app" -ForegroundColor Gray
        Write-Host ""
        npx expo start
    }
    "2" {
        Write-Host ""
        Write-Host "This will build an APK and install it on your device." -ForegroundColor Yellow
        Write-Host "Make sure your Android device is connected via USB." -ForegroundColor Gray
        Write-Host ""
        $confirm = Read-Host "Continue? (y/n)"
        if ($confirm -eq "y") {
            .\build-android.ps1
        }
    }
    "3" {
        Write-Host ""
        Write-Host "Starting web version..." -ForegroundColor Yellow
        Write-Host "The app will open in your default browser" -ForegroundColor Gray
        Write-Host ""
        npx expo start --web
    }
    default {
        Write-Host "Invalid choice. Please run the script again." -ForegroundColor Red
    }
}
