# Creates the release signing key for Ngage Connect (Windows PowerShell).
# Run once:  powershell -ExecutionPolicy Bypass -File scripts\generate-keystore.ps1
$ErrorActionPreference = "Stop"
$Keystore = "ngage-connect-release.jks"
$Alias    = "ngageconnect"

if (Test-Path $Keystore) {
    Write-Error "$Keystore already exists. Do not replace it - every app update must be signed with the same key."
}

if (-not (Get-Command keytool -ErrorAction SilentlyContinue)) {
    $studioJdk = "C:\Program Files\Android\Android Studio\jbr\bin"
    if (Test-Path "$studioJdk\keytool.exe") { $env:Path = "$studioJdk;$env:Path" }
    else { Write-Error "keytool not found. Install a JDK (17+) or Android Studio." }
}

Write-Host "You will be asked for a keystore password (min 6 chars). Remember it - you need it for GitHub."
keytool -genkeypair -v `
  -keystore $Keystore `
  -storetype PKCS12 `
  -alias $Alias `
  -keyalg RSA -keysize 2048 `
  -validity 10000 `
  -dname "CN=Ngage Connect, O=Ngage Impex"
if ($LASTEXITCODE -ne 0) { exit 1 }

[Convert]::ToBase64String([IO.File]::ReadAllBytes((Resolve-Path $Keystore))) |
    Set-Content -NoNewline -Path "keystore-base64.txt"

Write-Host ""
Write-Host "Done. Add these 3 secrets in GitHub -> Settings -> Secrets and variables -> Actions:"
Write-Host "  ANDROID_KEYSTORE_BASE64    = (entire contents of keystore-base64.txt)"
Write-Host "  ANDROID_KEYSTORE_PASSWORD  = (the password you just typed)"
Write-Host "  ANDROID_KEY_ALIAS          = $Alias"
Write-Host "Then delete keystore-base64.txt, and back up $Keystore + password offline."
