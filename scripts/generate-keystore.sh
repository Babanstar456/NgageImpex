#!/usr/bin/env bash
# Creates the release signing key for Ngage Connect (macOS / Linux / Git Bash).
# Run ONCE, then back up the .jks file and password somewhere safe.
set -euo pipefail

KEYSTORE="ngage-connect-release.jks"
ALIAS="ngageconnect"

if [ -f "$KEYSTORE" ]; then
  echo "ERROR: $KEYSTORE already exists. Do not replace it - every app update must be signed with the same key."
  exit 1
fi

# macOS ships a /usr/bin/keytool stub that fails without Java, so look for a real JDK first
for dir in \
  "/Applications/Android Studio.app/Contents/jbr/Contents/Home/bin" \
  "/opt/homebrew/opt/openjdk/bin" \
  "/usr/local/opt/openjdk/bin"; do
  if [ -x "$dir/keytool" ]; then PATH="$dir:$PATH"; break; fi
done

if ! keytool -help >/dev/null 2>&1; then
  echo "ERROR: Java not found. On macOS run:  brew install --cask temurin"
  echo "       (or install the macOS .pkg from https://adoptium.net), then run this script again."
  exit 1
fi

echo "You will be asked for a keystore password (min 6 chars). Remember it - you need it for GitHub."
keytool -genkeypair -v \
  -keystore "$KEYSTORE" \
  -storetype PKCS12 \
  -alias "$ALIAS" \
  -keyalg RSA -keysize 2048 \
  -validity 10000 \
  -dname "CN=Ngage Connect, O=Ngage Impex"

base64 < "$KEYSTORE" | tr -d '\n' > keystore-base64.txt

cat << MSG

Done. Add these 3 secrets in GitHub -> Settings -> Secrets and variables -> Actions:

  ANDROID_KEYSTORE_BASE64    = (entire contents of keystore-base64.txt)
  ANDROID_KEYSTORE_PASSWORD  = (the password you just typed)
  ANDROID_KEY_ALIAS          = $ALIAS

Then delete keystore-base64.txt, and back up $KEYSTORE + password offline.
MSG
