# Guide pas à pas — Déployer votre app Tauri v2 sur Android & iOS (0 €)

Ce guide couvre toute la chaîne depuis un poste vierge :
0. L’installation complète de l’environnement (**Node.js / pnpm**, **prérequis Tauri v2**, **Rust**, et **Android Studio / JDK / SDK / NDK**).
1. L’activation du **mode développeur** sur Android et iOS.
2. Le build et l’installation d’un **`.apk` Android** (via **GitHub Actions** sans Android Studio, ou **en local par USB**).
3. Le build et l’installation sur **iPhone / iPad gratuitement** (sans payer les 99 $/an du programme Apple Developer).
4. Le dépannage des blocages fréquents en salle.

> **Important avant le premier build :** changez `"identifier"` dans `src-tauri/tauri.conf.json` (ex. `com.prenom.monapp`, uniquement lettres minuscules, chiffres et points). Évitez `com.cefisi.cda.starter` si toute la promotion installe l’app sur iOS.

---

## Configuration assistée par l’agent Antigravity IDE (prompts prêts à copier)

Ouvrez ce dossier dans **Antigravity IDE**, copiez le prompt voulu dans le panneau agent et **validez chaque commande** proposée avant exécution.

### Prompt 1 — Installer Rust & Tauri v2 (Desktop)
```text
Aide-moi à diagnostiquer et installer mon environnement Rust + Tauri v2 (Desktop) avec les dernières versions stables (en français, vouvoiement).
1. Détecte mon OS et mon shell. IMPORTANT : si je suis sous WSL (Linux dans Windows), arrête-toi immédiatement et invite-moi à rouvrir le projet côté Windows natif, via PowerShell ou cmd.exe, pour éviter les blocages WebView2 et USB adb.
2. Vérifie node -v, pnpm -v, rustc -V, cargo -V.
3. Vérifie les prérequis système Tauri v2 selon mon OS : derniers Microsoft C++ Build Tools (charge « Développement Desktop en C++ » avec MSVC x64/x86 et dernier SDK Windows 10/11) + WebView2 sur Windows ; xcode-select -p sur macOS ; paquets libwebkit2gtk-4.1-dev build-essential curl wget file libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev sur Linux natif.
4. Pour chaque élément manquant (Node LTS, pnpm, Build Tools, Rust via rustup), propose la commande ou le lien officiel et demande ma confirmation avant d'exécuter. Indique quand fermer/rouvrir PowerShell, cmd.exe ou Antigravity IDE.
5. Vérifie que src-tauri/icons/icon.ico existe et que src-tauri/src/lib.rs appelle tauri_plugin_store::Builder::new().build(), puis lance pnpm install (ou npm install) et pnpm tauri info.
```

### Prompt 2 — Configurer Android Studio (dernières versions) & variables d’environnement
```text
Configure mon environnement Android local pour Tauri v2 avec les dernières versions stables (en français, vouvoiement).
1. Sous Windows, vérifie que je suis bien dans PowerShell ou cmd.exe natif (sinon demande-moi de quitter WSL).
2. Vérifie si Android Studio est installé ; sinon guide-moi vers sa dernière version stable (et recommande C:\Android\Sdk si mon dossier utilisateur Windows contient un accent ou un espace).
3. Vérifie que j'ai installé dans SDK Manager les dernières versions stables (pas d'ancienne API figée ni de Preview/Beta) : dernière SDK Platform Android stable, Android SDK Build-Tools, NDK (Side by side), Android SDK Command-line Tools (latest) et Android SDK Platform-Tools (adb).
4. Détecte automatiquement : le JDK embarqué jbr d'Android Studio (ou le dernier JDK LTS), le dossier SDK Android et la version la plus récente dans Sdk/ndk/ (tri de version numérique).
5. Avec ma confirmation, définis de façon persistante JAVA_HOME, ANDROID_HOME, NDK_HOME et ajoute platform-tools + cmdline-tools/latest/bin au PATH sans écraser l'existant.
6. Ajoute les cibles rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android, vérifie java -version, adb version et pnpm tauri info (propose sdkmanager --licenses si requis).
```

### Prompt 3 — Builder l’APK debug `arm64-v8a` et installer en USB (`adb`)
```text
Aide-moi à builder et installer l'APK debug Android de ce projet Tauri v2 sur mon téléphone branché en USB (en français, vouvoiement).
1. Vérifie identifier dans src-tauri/tauri.conf.json : s'il vaut encore com.cefisi.cda.starter, demande-moi mon identifiant personnalisé (ex. com.prenom.monapp).
2. Si src-tauri/gen/android n'existe pas, lance pnpm tauri android init (ou npx tauri android init).
3. Lance pnpm tauri android build --target aarch64 --debug --apk (ou demande-moi si je préfère le build universel sans --target aarch64).
4. Vérifie adb devices : si aucun appareil n'apparaît ou si le statut est unauthorized, guide-moi pour activer le mode développeur et le débogage USB sur mon téléphone.
5. Installe l'APK avec adb install -r src-tauri/gen/android/app/build/outputs/apk/arm64-v8a/debug/app-arm64-v8a-debug.apk.
```

### Prompt 4 — Tester sur iOS gratuitement (0 €)
```text
Aide-moi à préparer l'installation gratuite (sans compte Apple Developer payant à 99 $/an) de cette app Tauri v2 sur iPhone (en français, vouvoiement).
1. Vérifie que identifier dans src-tauri/tauri.conf.json est bien unique (ex. com.prenom.monapp).
2. Sur macOS : vérifie Xcode, xcode-select -p, cocoapods et les cibles Rust aarch64-apple-ios et aarch64-apple-ios-sim ; lance pnpm tauri ios init puis pnpm tauri ios dev --open et guide la signature gratuite Personal Team (7 jours, 3 apps max) + validation dans Réglages > Général > VPN et gestion de l'appareil.
3. Sur Windows / Linux : vérifie .gitignore et .github/workflows/build-ios.yml, aide-moi à pousser sur GitHub (après confirmation) pour récupérer app-ios-unsigned.ipa, puis guide la signature USB gratuite via Sideloadly ou AltStore/AltServer (ou le repli PWA Netlify dans Safari).
```

---

## Partie 0 — Installer l’environnement Rust, Tauri v2 & Android Studio

> **Windows & WSL :** sur un PC Windows (même si vous utilisez habituellement WSL), installez et lancez **tout côté Windows natif via `PowerShell` ou `cmd.exe`** — **évitez WSL** pour Tauri v2 et Android (accès WebView2, fenêtres desktop et ports USB `adb devices` beaucoup plus simples et builds nettement plus rapides).
>
> **Choix rapide selon votre PC :** si vous ne compilez pas en local (méthode **GitHub Actions** uniquement), seuls **Node.js (LTS)**, **`pnpm`** (ou `npm`) et **Git** suffisent. Pour lancer `tauri dev` sur ordinateur, suivez **0A** (~6 Go sous Windows). Pour compiler et pousser l’APK en local par USB, suivez **0A + 0B** (~10 à 15 Go au total).

### 0A. Node.js / pnpm, prérequis système Tauri v2 & Rust

1. **Node.js (LTS) & `pnpm`** :
   - Installez la dernière version LTS de Node.js depuis <https://nodejs.org> (Windows : `winget install OpenJS.NodeJS.LTS` ; macOS : `brew install node`).
   - Installez `pnpm` : `npm install -g pnpm`.
   - *Windows PowerShell* : si `pnpm` renvoie *« l’exécution de scripts est désactivée »*, exécutez `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` (ou utilisez `cmd.exe`).
2. **Compilateur C/C++ et Webview requis par Tauri v2** :
   - **Windows 10 / 11** :
     - Téléchargez **Microsoft C++ Build Tools** (<https://visualstudio.microsoft.com/visual-cpp-build-tools/> ou `winget install Microsoft.VisualStudio.2022.BuildTools`).
     - Dans *Visual Studio Installer*, cochez **« Développement Desktop en C++ »** (*Desktop development with C++*), vérifiez que la **dernière version des outils MSVC C++ x64/x86** et le **dernier SDK Windows 10/11** sont cochés, puis installez.
     - **WebView2** est déjà préinstallé sur Windows 11 et Windows 10 à jour (sinon : *Evergreen Bootstrapper* sur Microsoft Edge WebView2).
   - **macOS** : `xcode-select --install` (et pour iOS, installez **Xcode** complet gratuit via le Mac App Store + `brew install cocoapods`).
   - **Linux (Ubuntu / Debian natif)** :
     ```bash
     sudo apt update
     sudo apt install -y libwebkit2gtk-4.1-dev build-essential curl wget file \
       libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev
     ```
3. **Rust (`rustup`, `rustc`, `cargo`)** :
   - **Windows** : téléchargez et lancez `rustup-init.exe` sur <https://rustup.rs/> (ou `winget install Rustlang.Rustup`), appuyez sur **Entrée** (option `1` : `x86_64-pc-windows-msvc`).
   - **macOS / Linux** :
     ```bash
     curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
     source "$HOME/.cargo/env"
     ```
   - **Fermez puis rouvrez** tous vos terminaux (`PowerShell` / `cmd.exe` sous Windows) ainsi qu’Antigravity IDE pour charger le `PATH`.
4. **CLI Tauri v2** : rien à installer globalement — `@tauri-apps/cli` est déjà dans `package.json`. Après `pnpm install`, utilisez `pnpm tauri ...` (ou `npx tauri ...`).

### 0B. Android Studio, JDK, SDK & NDK (uniquement pour compiler l’APK en local)

1. Téléchargez et installez **Android Studio** (<https://developer.android.com/studio> · Windows : `winget install Google.AndroidStudio` · macOS : `brew install --cask android-studio`), puis lancez l’assistant **Standard**.
   - *Astuce accents sous Windows* : si votre dossier `C:\Users\<vous>` contient un accent ou un espace, choisissez `C:\Android\Sdk` comme *Android SDK Location* pour éviter les erreurs Gradle/NDK.
2. Ouvrez **More Actions → SDK Manager** (*Settings → Languages & Frameworks → Android SDK*). **Prenez toujours la dernière version stable disponible** (évitez les versions *Preview / Beta / RC* ainsi que les anciennes API) :
   - **SDK Platforms** : cochez **la dernière version stable d’Android**.
   - **SDK Tools** : cochez **la dernière version stable** de **Android SDK Build-Tools**, **NDK (Side by side)**, **Android SDK Command-line Tools (latest)** et **Android SDK Platform-Tools** (`adb`).
   - Cliquez sur **Apply → OK** et acceptez les licences (~3 à 5 Go).
3. **JDK** : réutilisez directement le JDK embarqué d’Android Studio (`jbr`), toujours synchronisé avec Gradle (ou installez la **dernière version LTS d’Eclipse Temurin** sur <https://adoptium.net/>).
4. **Déclarez les variables d’environnement** puis **rouvrez `PowerShell` / `cmd.exe` et Antigravity IDE** :
   - **Windows — via `PowerShell` natif (détecte automatiquement le dernier NDK ; toutes vos commandes suivantes marchent ensuite dans `PowerShell` et `cmd.exe`)** :
     ```powershell
     [Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Android\Android Studio\jbr", "User")
     $sdk = "$env:LOCALAPPDATA\Android\Sdk"   # ou "C:\Android\Sdk"
     [Environment]::SetEnvironmentVariable("ANDROID_HOME", $sdk, "User")
     $ndk = (Get-ChildItem "$sdk\ndk" -Directory | Sort-Object { [version]($_.Name -replace '-.*','') } -Descending | Select-Object -First 1).FullName
     [Environment]::SetEnvironmentVariable("NDK_HOME", $ndk, "User")
     $curPath = [Environment]::GetEnvironmentVariable("Path", "User")
     foreach ($dir in @("$sdk\platform-tools", "$sdk\cmdline-tools\latest\bin")) {
       if ((Test-Path $dir) -and ($curPath -notlike "*$dir*")) { $curPath = "$curPath;$dir" }
     }
     [Environment]::SetEnvironmentVariable("Path", $curPath, "User")
     ```
   - **macOS (`~/.zshrc`)** :
     ```bash
     export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
     export ANDROID_HOME="$HOME/Library/Android/sdk"
     export NDK_HOME="$(ls -d "$ANDROID_HOME"/ndk/* | sort -V | tail -n 1)"
     export PATH="$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin"
     ```
   - **Linux natif (`~/.bashrc` ou `~/.zshrc`)** :
     ```bash
     export JAVA_HOME="$HOME/android-studio/jbr"
     export ANDROID_HOME="$HOME/Android/Sdk"
     export NDK_HOME="$(ls -d "$ANDROID_HOME"/ndk/* | sort -V | tail -n 1)"
     export PATH="$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin"
     ```
5. **Ajoutez les cibles Rust Android** (une seule fois) :
   ```bash
   rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
   ```
6. **Vérifiez l’installation** dans un nouveau terminal (et si Gradle demande les licences : `sdkmanager --licenses`) :
   ```powershell
   # PowerShell natif (dans cmd.exe / macOS / Linux, remplacez `;` par `&&`)
   node -v; pnpm -v; rustc -V; cargo -V; java -version; adb version
   rustup target list --installed
   pnpm tauri info
   ```

---

## Partie 1 — Passer son téléphone en mode développeur

### 1A. Android (USB + installation d’APK)

1. Ouvrez **Paramètres → À propos du téléphone**.
   - **Samsung Galaxy** : *Paramètres → À propos du téléphone → Informations sur le logiciel*.
   - **Xiaomi / Redmi / POCO (HyperOS / MIUI)** : *Paramètres → À propos de l’appareil → Version de l’OS / Version MIUI*.
   - **Google Pixel / Motorola / Nothing** : *Paramètres → À propos du téléphone* (en bas).
2. Appuyez **7 fois de suite** sur **Numéro de build** (ou *Version de l’OS*), puis saisissez votre code PIN. Le message *« Vous êtes maintenant développeur »* apparaît.
3. Revenez dans **Paramètres → Système → Options pour les développeurs** (sur Samsung : tout en bas des *Paramètres* ; sur Xiaomi : *Paramètres supplémentaires → Options développeur*).
4. Activez **Débogage USB**.
   - *Bonus Xiaomi* : activez aussi **Installer via USB** et **Débogage USB (paramètres de sécurité)**.
   - *Android 11+ sans câble* : vous pouvez aussi activer **Débogage sans fil** (`adb pair IP:PORT` puis `adb connect IP:PORT`).
5. Branchez le téléphone au PC avec un **câble de transfert de données** (certains câbles bon marché ne font que la charge) → acceptez la fenêtre *« Autoriser le débogage USB ? »* en cochant *Toujours autoriser*.
6. Si vous installez l’`.apk` directement depuis le téléphone (téléchargement navigateur / Drive / Discord), Android demandera une seule fois d’activer **Autoriser cette source** (*Installer des applis inconnues*).

### 1B. iPhone / iPad (iOS 16+)

Sur iOS 16 et versions suivantes, le menu **Mode développeur** est **masqué par défaut** tant que l’iPhone n’a pas été branché une première fois à un outil de développement (Xcode sur Mac, ou **Sideloadly** / **AltServer** sur Windows/macOS).

1. Connectez l’iPhone au PC/Mac en USB et touchez **Se fier** (*Faire confiance à cet ordinateur*) puis entrez le code de déverrouillage.
2. Lancez Xcode (Mac) ou installez/lancez une première signature Sideloadly / AltServer.
3. Sur l’iPhone, ouvrez **Réglages → Confidentialité et sécurité → Mode développeur** (tout en bas).
4. Activez **Mode développeur** → confirmez le **redémarrage** de l’iPhone.
5. Après redémarrage, touchez **Activer** dans la boîte de dialogue de confirmation et saisissez votre code.
6. **Juste après l’installation de votre application** (si iOS affiche *« Développeur non approuvé »*) : ouvrez **Réglages → Général → VPN et gestion de l’appareil**, touchez votre adresse Apple puis **Se fier à « … »**.

---

## Partie 2 — Android : construire et pousser l’APK

### Option A — Via GitHub Actions (recommandée, rien à installer en local)

1. Initialisez Git et poussez le dossier sur un dépôt GitHub (le fichier `.gitignore` exclut déjà `node_modules/` et `src-tauri/target/`) :
   ```bash
   git init
   git add .
   git commit -m "chore: init starter kit tauri v2"
   git branch -M main
   git remote add origin https://github.com/<votre-compte>/<votre-depot>.git
   git push -u origin main
   ```
2. Sur GitHub, ouvrez l’onglet **Actions → Build Android Debug (APK)**.
3. Cliquez sur **Run workflow**, laissez **`aarch64`** (99 % des smartphones récents, beaucoup plus rapide que `universal`), puis lancez.
4. À la fin du job (~5 à 10 min la première fois), descendez dans **Artifacts** et téléchargez **`app-android-debug-apk.zip`**, puis décompressez le fichier **`app-arm64-v8a-debug.apk`** (cible `aarch64`) ou **`app-universal-debug.apk`** (cible `universal`).
   - *Pourquoi un APK **debug** ?* Android **refuse** d’installer un APK *release* non signé (*« Application non installée »*). L’APK *debug* est automatiquement signé avec une clé de test standard.
5. Installez-le sur le téléphone :
   - **Méthode simple** : envoyez le `.apk` sur votre téléphone (câble USB → dossier `Download`, Google Drive, etc.) puis touchez-le et autorisez la source.
   - **Méthode terminal (`adb`)** :
     ```bash
     adb devices
     adb install -r app-arm64-v8a-debug.apk
     ```

### Option B — En local (Windows `cmd.exe` / `PowerShell`, macOS, Linux)

Assurez-vous d’avoir terminé la **Partie 0A (Rust & Tauri v2)** et la **Partie 0B (Android Studio avec les dernières versions stables du SDK/NDK, variables d’environnement et cibles Rust)**, puis branchez votre téléphone Android en USB (sur Windows, utilisez **`PowerShell`** ou **`cmd.exe`**, pas WSL) :

   ```bash
   # Une seule fois : crée src-tauri/gen/android/
   pnpm tauri android init

   # Build rapide ARM64 (recommandé : 99 % des téléphones Android récents)
   pnpm tauri android build --target aarch64 --debug --apk

   # Ou build universel (toutes architectures : plus lent et APK plus lourd)
   pnpm tauri android build --debug --apk

   # Vérifier la détection USB puis installer (ou remplacer avec -r) l’APK sur le téléphone
   adb devices
   adb install -r src-tauri/gen/android/app/build/outputs/apk/arm64-v8a/debug/app-arm64-v8a-debug.apk
   ```
   - *Avec `npm` (si vous n’avez pas `pnpm`)* : remplacez simplement `pnpm tauri` par **`npx tauri`** (ou utilisez `npm run android:apk:arm64` / `npm run android:apk`).
   - *Attention Windows* : les antislashs fonctionnent aussi depuis PowerShell / `cmd.exe` :
     ```powershell
     adb install -r .\src-tauri\gen\android\app\build\outputs\apk\arm64-v8a\debug\app-arm64-v8a-debug.apk
     ```
   - *Build universel* : le fichier généré se trouve dans `src-tauri/gen/android/app/build/outputs/apk/universal/debug/app-universal-debug.apk`.
   - *Mode live reload en USB (optionnel)* : `pnpm tauri android dev` (ou `npx tauri android dev`).

> **Publication Google Play (plus tard)** : un build *release* signé nécessite une clé privée générée avec `keytool -genkey -v -keystore release.jks ...` (ne **jamais** la commiter dans Git !).

---

## Partie 3 — iOS : tester sur iPhone gratuitement (sans payer 99 $/an)

Apple permet d’installer ses propres applications sur son propre iPhone avec un **identifiant Apple standard gratuit (*Personal Team*)**, avec trois limites techniques imposées par Apple :

| Critère | Compte Apple gratuit (0 €) | Apple Developer (99 $/an) |
| --- | --- | --- |
| Durée de validité sur l’iPhone | **7 jours** (re-signature requise) | 1 an |
| Apps signées actives simultanément | **3 maximum** (10 App IDs / semaine) | Illimité |
| TestFlight / App Store / Push APNs | Non | Oui |

### Option A — Vous avez accès à un Mac (Xcode gratuit, méthode officielle la plus fiable)

1. Installez **Xcode** (gratuit sur le Mac App Store), ouvrez-le une fois pour installer le composant **iOS Platform SDK**, puis dans un terminal :
   ```bash
   sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
   rustup target add aarch64-apple-ios aarch64-apple-ios-sim
   brew install cocoapods
   ```
2. Dans le dossier du projet, initialisez et ouvrez Xcode :
   ```bash
   npm install
   npm run ios:init
   npm run ios:dev
   ```
3. Dans **Xcode** :
   - Menu **Xcode → Settings → Accounts → `+` → Apple ID** : connectez votre identifiant Apple gratuit.
   - Cliquez sur le projet racine dans la barre gauche → onglet **Signing & Capabilities**.
   - Cochez **Automatically manage signing** et sélectionnez **Votre Nom (Personal Team)**.
   - Si *Bundle Identifier* est refusé, rendez-le unique (ex. `com.prenom.monapp2026`).
4. Branchez votre iPhone en USB, sélectionnez-le dans la barre du haut de Xcode (à la place du simulateur) et cliquez sur **Play (▶)**.
5. Au premier lancement, allez sur l’iPhone : **Réglages → Général → VPN et gestion de l’appareil → Se fier** à votre profil, puis relancez l’app.

### Option B — Vous êtes uniquement sous Windows ou Linux (GitHub Actions + sideloading gratuit)

Xcode ne tourne pas sous Windows/Linux, mais **GitHub Actions `macos-15`** peut compiler le binaire iOS **non signé**, que vous signez ensuite gratuitement en USB avec votre identifiant Apple :

1. Poussez votre projet sur GitHub.
2. Ouvrez **Actions → Build iOS Debug (Unsigned IPA) → Run workflow**.
3. Téléchargez l’artefact **`app-ios-unsigned-ipa.zip`** et décompressez **`app-ios-unsigned.ipa`**.
4. Installez sur votre PC l’un de ces deux outils gratuits (ainsi qu’**iTunes** + **iCloud** en version installateur officiel Apple *hors Microsoft Store* si demandé sous Windows) :
   - **[Sideloadly](https://sideloadly.io/)** *(le plus direct en TP)* : branchez l’iPhone en USB → glissez `app-ios-unsigned.ipa` → saisissez votre identifiant Apple gratuit → cliquez **Start**.
   - **[AltStore / AltServer](https://altstore.io/)** : un peu plus long à installer la première fois, mais renouvelle automatiquement la signature de 7 jours en Wi-Fi dès que le PC est allumé sur le même réseau.
   - *Conseil hygiène en salle* : vous pouvez créer un identifiant Apple secondaire dédié uniquement à vos tests de développement.
5. Activez le **Mode développeur** (Partie 1B) puis approuvez le profil dans **Réglages → Général → VPN et gestion de l’appareil**.

### Option C — Repli immédiat 100 % gratuit sans câble ni limite de 7 jours : la PWA

Pour une démonstration immédiate en classe ou devant un jury sur n’importe quel iPhone : déployez le dossier `dist/` (`npm run build`) en **HTTPS** sur **Netlify**, ouvrez l’URL dans **Safari**, puis touchez **Partager → Sur l’écran d’accueil**.

---

## Partie 4 — Dépannage express

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| `adb devices` vide ou erreur WebView2 sous WSL | Pas d’accès natif direct USB / WebView2 dans WSL | Passez directement côté **Windows natif** (`PowerShell` ou `cmd.exe`). |
| `link.exe not found` (Windows) | Charge C++ MSVC non installée | Ouvrez *Visual Studio Installer* → cochez **Développement Desktop en C++** (Partie 0A) et redémarrez le terminal. |
| `rustc`, `cargo` ou `adb` introuvable | Terminal non redémarré après install | Fermez et rouvrez PowerShell ainsi qu’Antigravity IDE. |
| PowerShell bloque `pnpm` | Politique d’exécution par défaut | Lancez `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`. |
| `NDK_HOME` introuvable / erreur accent | Mauvais dossier NDK ou accent dans `C:\Users\…` | Relancez le script auto-NDK (Partie 0B) ou placez le SDK dans `C:\Android\Sdk`. |
| Licences Android SDK non acceptées | Licences Gradle en attente | Lancez `sdkmanager --licenses` et répondez `y`. |
| `src-tauri\icons/icon.ico not found` | Ancienne archive ou icône supprimée | Téléchargez la v2 du starter kit ou lancez `npm run icons:generate`. |
| `adb devices` affiche `unauthorized` | Autorisation RSA non confirmée | Déverrouillez le téléphone, acceptez la pop-up ou lancez `adb kill-server && adb start-server`. |
| `adb devices` reste vide | Câble « charge seule » ou pilote USB | Changez de câble USB et passez la notification Android sur *Transfert de fichiers (MTP)*. |
| Android affiche `Application non installée` | APK *release* non signé ou conflit de signature | Utilisez l’APK **`debug`**, et désinstallez toute ancienne version portant le même `identifier`. |
| Menu *Mode développeur* absent sur iOS | Appareil non encore sollicité en dev | Branchez l’iPhone à Xcode ou lancez une première passe Sideloadly / AltServer, puis rouvrez *Réglages*. |
| iOS affiche *Développeur non approuvé* | Profil *Personal Team* non validé | *Réglages → Général → VPN et gestion de l’appareil → Se fier*. |
| Xcode : *Failed to register bundle identifier* | `com.cefisi.cda.starter` déjà réservé | Modifiez `identifier` dans `src-tauri/tauri.conf.json` (ex. `com.prenom.monapp`). |
| iOS : l’app se ferme après 7 jours | Expiration du certificat gratuit Apple | Re-signez depuis Xcode (`▶`), Sideloadly ou AltStore (vos données locales sont conservées si même `identifier`). |
