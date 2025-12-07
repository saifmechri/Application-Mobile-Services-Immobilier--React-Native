# Build and Install App Script

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Appimo - Android Build & Install" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if device is connected
Write-Host "Checking for connected Android devices..." -ForegroundColor Yellow
$devices = adb devices
if ($devices -match "device$") {
    Write-Host "✓ Android device detected!" -ForegroundColor Green
} else {
    Write-Host "✗ No Android device found. Please connect your device and enable USB debugging." -ForegroundColor Red
    Write-Host ""
    Write-Host "To enable USB debugging:" -ForegroundColor Yellow
    Write-Host "1. Go to Settings > About Phone" -ForegroundColor White
    Write-Host "2. Tap 'Build Number' 7 times" -ForegroundColor White
    Write-Host "3. Go to Settings > Developer Options" -ForegroundColor White
    Write-Host "4. Enable 'USB Debugging'" -ForegroundColor White
    exit 1
}

Write-Host ""
Write-Host "Building APK..." -ForegroundColor Yellow
Write-Host "This will create an APK file that you can install directly on your device." -ForegroundColor Gray
Write-Host ""

# Build the APK
npx expo run:android --variant release --no-bundler

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "  ✓ Build Successful!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "The app should now be installed on your device." -ForegroundColor White
    Write-Host "Look for the 'Appimo' app icon." -ForegroundColor White
} else {
    Write-Host ""
    Write-Host "✗ Build failed. Check the errors above." -ForegroundColor Red
}
