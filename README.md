# Starter Kit CEFISI CDA — Vite + React 19 + Tauri v2

Dépôt prêt à l’emploi contenant :
- Front-end **Vite + React 19 + TypeScript** (`src/`) avec repli automatique `plugin-store` ↔ `localStorage`.
- Coque **Rust / Tauri v2** (`src-tauri/`) avec icônes RGBA complètes (`icon.ico`, `icon.icns`, `32x32.png`, `128x128.png`, `128x128@2x.png`, `icon.png`, `app-icon.png`).
- Les 4 plugins natifs pré-enregistrés : `fs`, `store`, `notification`, `dialog` (`src-tauri/capabilities/default.json`).
- Les workflows **GitHub Actions** corrigés : `.github/workflows/build-android.yml` (APK debug auto-signé installable) et `.github/workflows/build-ios.yml` (IPA non signé pour signature gratuite via Sideloadly / AltStore).

> **Installation complète & déploiement mobile (Android & iOS gratuit) :** consultez le guide pas à pas **[`DEPLOIEMENT-MOBILE.md`](./DEPLOIEMENT-MOBILE.md)** (installation Node.js/pnpm, **Rust**, **prérequis Tauri v2**, **Android Studio / SDK / NDK**, activation du mode développeur, build GitHub Actions ou local USB, installation APK `arm64-v8a`, signature iOS gratuite sans payer 99 $/an à Apple, dépannage).

> **Astuce Antigravity IDE :** ouvrez ce dossier dans Antigravity IDE et copiez l’un des **4 prompts de configuration guidée** situés en tête de **[`DEPLOIEMENT-MOBILE.md`](./DEPLOIEMENT-MOBILE.md)** (Rust/Tauri v2, Android Studio dernières versions, build APK `arm64-v8a` + `adb`, iOS gratuit 0 €).

## 1. 90 % du développement dans le navigateur

```bash
npm install
npm run dev
```

Ouvrez `http://localhost:1420` avec les DevTools en vue mobile (`375 px`) pour développer rapidement sans attendre la compilation Rust.

## 2. Lancer la fenêtre Desktop / aperçu Tauri (Windows, macOS, Linux)

Si **Rust**, les **Build Tools C++** (Windows) ou les bibliothèques **WebKitGTK** (Linux) ne sont pas encore installés, suivez d’abord la **Partie 0 de [`DEPLOIEMENT-MOBILE.md`](./DEPLOIEMENT-MOBILE.md)**.

```bash
pnpm tauri info    # Vérifie que tout l'environnement est détecté
pnpm tauri dev     # Équivalent npm : npm run tauri dev
```

## 3. Personnaliser l’identifiant et l’icône de votre application

1. Dans `src-tauri/tauri.conf.json`, modifiez `productName` et **`identifier`** en valeur unique (ex. `com.votre-prenom.monapp` — indispensable sur iOS gratuit).
2. Remplacez `src-tauri/icons/app-icon.png` par votre propre PNG carré **1024×1024 RGBA**, puis lancez :

```bash
npm run icons:generate
```

## 4. Commandes rapides mobiles

```bash
# Android (en local — sous Windows, utilisez cmd.exe ou PowerShell, pas WSL)
pnpm tauri android init
pnpm tauri android build --target aarch64 --debug --apk   # Rapide (99 % des téléphones récents)
pnpm tauri android build --debug --apk                    # Universel (toutes architectures)
adb devices
adb install -r src-tauri/gen/android/app/build/outputs/apk/arm64-v8a/debug/app-arm64-v8a-debug.apk

# Équivalent avec npm : remplacez `pnpm tauri` par `npx tauri`
# (ou utilisez `npm run android:apk:arm64` / `npm run android:apk`)

# iOS (uniquement sur macOS avec Xcode gratuit)
pnpm tauri ios init
pnpm tauri ios dev --open   # Ouvre Xcode pour signer gratuitement (Personal Team)
```

Pas d’Android Studio ou pas de Mac ? Utilisez les workflows **GitHub Actions** décrits dans [`DEPLOIEMENT-MOBILE.md`](./DEPLOIEMENT-MOBILE.md).
