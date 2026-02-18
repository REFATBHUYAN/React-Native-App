# Match List – Mobile Frontend Assignment

React Native (Expo) app implementing a **Match List** screen with infinite scroll, tournament filters, and live countdown timers, as per the Digiground technical assignment.


---



## Prerequisites

- **Node.js** 18+ ([nodejs.org](https://nodejs.org))
- **npm** or **yarn**
- **Git** (optional, for repo submission)
- For **Android APK (local build):** Android Studio with Android SDK, Java 17, and `ANDROID_HOME` set
- For **EAS APK (cloud build):** Expo account (free); no local Android SDK required

---

## Running the app (development)

### 1. Install dependencies

```bash
cd React-Native-App
npm install
```

2. Restart the dev server (`npx expo start` or `npx expo start --web`). Env vars are read at start time.

If you don’t have a token yet, ask the assignment provider for the API token for `au.testing.smartb.com.au`.

### 3. Start the dev server

```bash
npx expo start
```

### 4. Open on device or simulator

- **Browser (local):** Press **w** in the terminal, or run:
  ```bash
  npx expo start --web
  ```
  The app opens at **http://localhost:8081** (or the port shown). Use this to check the project in the local browser without an emulator.
- **Android emulator:** Press **a** in the terminal (or run `npx expo start --android`).
- **iOS simulator (macOS only):** Press **i** (or run `npx expo start --ios`).
- **Physical device:** Install **Expo Go** from Play Store / App Store, ensure phone and PC are on the same Wi‑Fi, then scan the QR code shown in the terminal.

### 5. Optional: clear cache if something breaks

```bash
npx expo start --clear
```

---

## Building an APK (Android)

You can build the APK in two ways: **EAS Build (cloud)** or **local build (Gradle)**. EAS is simpler if you don’t have Android Studio set up.

---

### Option A: EAS Build (recommended – no Android SDK needed)

EAS runs the build in the cloud and gives you a download link for the APK.

#### 1. Install EAS CLI and log in

```bash
npm install -g eas-cli
eas login
```

(Create a free Expo account at [expo.dev](https://expo.dev) if needed.)

#### 2. Configure the project for EAS

From the project root:

```bash
eas build:configure
```

Choose **All** (Android and iOS). This creates `eas.json`.

#### 3. Build Android APK (preview = APK)

```bash
eas build --platform android --profile preview
```

- If prompted, choose a build profile (e.g. **preview**).
- Wait for the build to finish on Expo’s servers (link appears in terminal and in [expo.dev](https://expo.dev) → your project → Builds).

#### 4. Download the APK

- In the terminal you’ll get a build URL, or go to [expo.dev](https://expo.dev) → your account → project → **Builds**.
- Open the completed Android build and click **Download** to get the `.apk` file.

#### Optional: define a “preview” profile that outputs APK

In `eas.json` (created by `eas build:configure`), you can ensure the preview profile builds an APK (not AAB):

```json
{
  "build": {
    "preview": {
      "android": {
        "buildType": "apk"
      }
    },
    "production": {}
  }
}
```

Then run:

```bash
eas build --platform android --profile preview
```

---

### Option B: Local build (Android Studio + Gradle)

Use this if you prefer to build on your machine and already have the Android SDK.

#### 1. Generate native Android project

```bash
npx expo prebuild --platform android
```

This creates/updates the `android/` folder.

#### 2. Build release APK

```bash
cd android
./gradlew assembleRelease
```

On Windows:

```cmd
cd android
gradlew.bat assembleRelease
```

#### 3. Find the APK

- Path: `android/app/build/outputs/apk/release/app-release.apk`
- Install on a device: copy the file and open it (enable “Install from unknown sources” if prompted), or use `adb install app-release.apk`.

#### Optional: signed APK for Play Store

For a signed release (e.g. for upload to Play Console):

1. Create a keystore (one-time):

   ```bash
   keytool -genkeypair -v -storetype PKCS12 -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
   ```

2. Configure `android/app/build.gradle` with `signingConfigs` and use that config in `buildTypes.release`.
3. Run `./gradlew assembleRelease` again; the APK in `android/app/build/outputs/apk/release/` will be signed.

---

## Deploying and distributing the APK

- **Internal / tester:** Share the APK file (e.g. Google Drive, email, Slack). Recipients install by opening the file on an Android device (unknown sources allowed if needed).
- **Google Play:** Use a signed release build (see “Optional: signed APK” above), then upload the AAB/APK in [Play Console](https://play.google.com/console). For the assignment, a direct APK is usually enough.
- **EAS:** After `eas build`, use the build page link to share the download with reviewers.

---

## Submitting the assignment

As per the task description, please provide:

1. **Code**
   - **Either:** A **GitHub repository** link (make sure the repo is accessible to the reviewer).
   - **Or:** A **zip file** of the project (exclude `node_modules` and, if large, `android/`/`ios/` build outputs).

2. **APK file**
   - One Android APK (from EAS or local build), uploaded to a shared link or attached as requested.

3. **Short README** (this file) describing:
   - How to run the app ✅ (see “Running the app”)
   - How to build the APK ✅ (see “Building an APK”)
   - Assumptions or decisions ✅ (see “Assumptions and decisions”)
   - Any trade-offs ✅ (see “Trade-offs”)

### Quick submission checklist

- [ ] Code: GitHub repo **or** zip (no `node_modules`)
- [ ] APK: built and shared (EAS or local)
- [ ] README: run instructions, APK build steps, assumptions, trade-offs

---

## What’s implemented

- **Match List screen** – List of matches with sport, tournament, teams, and countdown.
- **Pixel-conscious UI** – Spacing, typography, and layout tuned for small to large devices.
- **Infinite scrolling** – `limit`/`offset` pagination; next page at bottom; no duplicates; loading indicator.
- **Tournament filters** – Data from `AllSportsAndLeagues`; multi-select in a bottom sheet; `tournament_ids` sent to API; list refreshes and pagination resets on Apply/Reset.
- **Countdown timers** – One global interval; timezone `Australia/Sydney`; “Live”/“FT” when started/finished.
- **States** – Loading (initial + “load more”), empty message, error with Retry.
- **Performance** – FlashList, single clock for countdowns, pull-to-refresh.

---

## Assumptions and decisions

1. **API response shape** – Both `matchList` and `AllSportsAndLeagues` support either a raw array or an object with a `data` array.
2. **Match model** – Supports `homeTeam`/`awayTeam` and `team1`/`team2`; `tournamentName` or `tournament.name`; images use `media.smartb.com.au` when `imageUrl` is relative.
3. **Design** – Clean dark theme; layout can be adjusted later to match design assets.
4. **Timezone** – Fixed to `Australia/Sydney`; can be made configurable later.
5. **Filters** – Tournaments loaded once (limit 50); filter UI is a bottom sheet with checkboxes and Apply/Reset.

---

## Trade-offs

- **Countdown** – One shared 1s interval for the whole list to avoid N intervals; visible rows re-render every second. For very long lists, a virtualized “tick” could be added.
- **Filter data** – Tournaments in the sheet are not paginated; search or pagination could be added if the API returns many.

---

## Tech stack

- React Native (Expo SDK 52)
- TypeScript
- FlashList (@shopify/flash-list)
- @gorhom/bottom-sheet
- react-native-reanimated, react-native-gesture-handler

---

## Project structure

```
├── App.tsx
├── src/
│   ├── api/client.ts
│   ├── components/
│   │   ├── Countdown.tsx
│   │   ├── MatchCard.tsx
│   │   └── FilterBottomSheet.tsx
│   ├── context/ClockContext.tsx
│   ├── hooks/useCountdown.ts
│   ├── screens/MatchListScreen.tsx
│   ├── types/api.ts
│   └── constants/theme.ts
└── assets/
```

---

## API endpoints

- **Base URL:** `https://au.testing.smartb.com.au/soc-api`
- **Match list:** `GET https://au.testing.smartb.com.au/soc-api/sports/matchList`  
  Params: `timezone` (required), `status`, `todate`, `tournament_ids`, `limit`, `offset`.
- **Sports & tournaments:** `GET https://au.testing.smartb.com.au/soc-api/sports/AllSportsAndLeagues`  
  Params: `search`, `limit`, `offset`.
- **Media base:** `https://media.smartb.com.au/` for team images.
