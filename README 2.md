# Ngage Connect – Android APK

Wraps https://ngageimpex-ngage-connect.vercel.app in a native Android app (Capacitor 8 WebView)
and builds a **signed release APK** with GitHub Actions.

Because the app loads the live Vercel site, any change you deploy to Vercel shows up in the app
immediately. You only need a new APK to change the icon, name, package ID or native settings.

## 1. Create the signing key (once, on your own computer)

Needs `keytool` (comes with any JDK 17+ or Android Studio).

Windows:
```
powershell -ExecutionPolicy Bypass -File scripts\generate-keystore.ps1
```
macOS / Linux / Git Bash:
```
./scripts/generate-keystore.sh
```

This creates `ngage-connect-release.jks` and `keystore-base64.txt`.

**Back up the .jks file and its password.** If you lose them you cannot ship updates to users
who already installed the app – they would have to uninstall first.

## 2. Add GitHub secrets

Repo → Settings → Secrets and variables → Actions → New repository secret

| Secret | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | full contents of `keystore-base64.txt` |
| `ANDROID_KEYSTORE_PASSWORD` | the password you typed |
| `ANDROID_KEY_ALIAS` | `ngageconnect` |

(`ANDROID_KEY_PASSWORD` is optional; only needed if your key password differs from the keystore password.)

Then delete `keystore-base64.txt`. Never commit the `.jks` (it's in `.gitignore`).

## 3. Build

- **Manual:** Actions → *Build Android APK* → Run workflow → enter a version (e.g. `1.0.0`).
  The APK is under the run's **Artifacts** (downloads as a zip containing the .apk).
- **Release:** push a tag, e.g. `git tag v1.0.0 && git push origin v1.0.0`.
  The APK is attached to a GitHub Release automatically.

`versionCode` = the workflow run number, so every build installs as an update over the previous one.

## Optional

- **App icon:** add a square PNG (≥1024×1024) at `assets/logo.png` and re-run the workflow.
- **Package ID / name:** edit `capacitor.config.json` *before* the first public build.
  Changing `appId` later creates a different app.
- **Status bar overlap:** the site uses `viewport-fit=cover`, so the app draws edge-to-edge.
  If the header sits under the status bar, add this to the site's CSS:
  ```css
  body { padding-top: var(--safe-area-inset-top, env(safe-area-inset-top, 0px)); }
  ```
