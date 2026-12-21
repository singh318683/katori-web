# Pateela on Google Play

First release of **Pateela** (`com.ikshana.pateela`), published by **Ikshana Solutions LLC**.

This folder is a Capacitor 8 Android wrapper around the static site at the repo root. The Vercel site is unchanged: `npm run build:www` only copies files into `android-app/www`.

| | |
|---|---|
| App name | Pateela |
| Package | `com.ikshana.pateela` |
| versionName | 1.0.0 |
| versionCode | 1 |
| minSdk | 24 |
| targetSdk / compileSdk | 36 |
| Ads | None |
| Health Connect | Not in this version |

Google Play has required **API 36** for new apps and updates since 31 August 2026 (the extension ended 1 November 2026). API 35 is no longer enough for a first upload.

## 1. Build the release `.aab` on Windows

1. Install [Node.js 22 or newer](https://nodejs.org/) and [Android Studio](https://developer.android.com/studio) (current stable). In Android Studio's SDK Manager, install **Android SDK Platform 36** and the matching build tools.
2. Clone this repo and open a terminal in `android-app`.
3. Install and copy the site into the Android project:

   ```bat
   npm install
   npm run sync
   ```

   `build:www` copies the static pages, scripts, fonts, and icons into `www`. It does **not** copy `api/` (that file is a Vercel function, not a page). `cap sync` then copies `www` into the Android assets and refreshes plugins.

4. Android Studio: **File → Open** and choose the `android-app\android` folder (not the repo root). Wait for Gradle sync.
5. **Build → Generate Signed App Bundle / APK → Android App Bundle**.
6. Create a new upload keystore. Keep the `.jks` file and the passwords somewhere safe that is **not** committed. A lost upload keystore cannot be replaced without Play App Signing support.
7. Choose the **release** build type. The signed file is an `.aab`.

You do not need `keystore.properties` for the Android Studio wizard. That file is only for signing from a terminal. Copy `android\keystore.properties.example` to `android\keystore.properties`, fill in the passwords, put the `.jks` next to it (or set `storeFile` to its path), then:

```bat
cd android
gradlew.bat bundleRelease
```

`keystore.properties`, `*.jks`, and `*.keystore` are gitignored. Do not commit them.

The release build stays unsigned until one of those two signing steps. Do not ship a debug build.

## 2. What the wrapper includes

Plugins: App (hardware Back), Share, Filesystem (so a PDF or recipe card can be handed to the share sheet), Browser (links such as WhatsApp open outside the app), Local Notifications (meal reminders the user turns on), and the built-in System Bars API for edge-to-edge insets.

The pages already listen for the hardware Back button: they close a sheet, step back through the app, and ask for a second press before leaving. From Pantry, Back returns to the tab you came from.

Safe area: `MainActivity` calls `EdgeToEdge.enable` before the WebView is created. System Bars uses `insetsHandling: css` and the pages already have `viewport-fit=cover` plus `env(safe-area-inset-*)` padding, including the bottom bar.

Icons and the splash screen were generated from `icon-v2-512.png` (legacy and round) and `icon-v2-maskable-512.png` (adaptive foreground) on background `#F6EEDF`. To regenerate after an icon change:

```bat
npx @capacitor/assets generate --android --iconBackgroundColor "#F6EEDF" --iconBackgroundColorDark "#F6EEDF" --splashBackgroundColor "#F6EEDF" --splashBackgroundColorDark "#F6EEDF"
```

## 3. How the site behaves inside the app

Checked against `index.html`, `pantry.html`, `api/r.js`, and the other scripts.

- **Navigation and storage.** Tabs are in-page. Pantry is `pantry.html`. Meals, recipes, and themes use `localStorage` (`katori.v1` and related keys). That works in the WebView. The key name stays `katori` because it is stored data, not the display name. "Katori" on screen is the bowl measure.
- **PDF and pictures.** Weekly PDF uses the local `vendor/jspdf.umd.min.js`. Sharing a PDF or a recipe card writes it with the Filesystem plugin and opens the Android share sheet. Nothing is uploaded for that.
- **Short links.** `api/r.js` runs only on Vercel. Inside the app the page origin is `https://localhost`, so a share posts the packed code to `https://katori-web-three.vercel.app/api/r` and, if that works, shares `https://katori-web-three.vercel.app/r/<id>`. On the Vercel site itself, the same code posts to that site's own origin. If the upload fails, the message carries the long code and nothing is stored. Opening a short link fetches it back from the same host.
- **Packet lookup.** Typing a barcode calls Open Food Facts. Searching packaged food also calls USDA FoodData Central with the public demo key. The meal log is not sent.
- **Health Connect.** Automatic steps render only when `Capacitor.Plugins.Health` exists (`HC()` in `index.html`). This project does not include that plugin and does not declare Health Connect permissions. Setup → Steps then only offers typed steps, with no Health Connect switch. Typed steps stay on the phone.
- **Camera barcode scanner and receipt OCR.** Not included. Packet scan falls back to typing the numbers. Pantry receipt buttons stay hidden. No `CAMERA` permission.
- **Ads.** No AdMob and no advertising id (the manifest removes `AD_ID` if a library adds it).

## 4. Deploy the privacy policy before you submit

Play Console needs a public HTTPS URL. Ship the updated `privacypolicy.html` to the existing Vercel project first, then use:

**https://katori-web-three.vercel.app/privacypolicy.html**

The same page is inside the app (Setup → About Pateela → Privacy policy), so it also opens offline.

## 5. Play Console: create the app

- App name: **Pateela**
- Default language: English (United States). Add Hindi later if you want; the app already has a Hindi UI.
- App or game: App
- Free
- Declarations: no ads. Not a news app. Not primarily for children (do not opt into Designed for Families).

### App access

All features work without a login. Declare that no special access is required.

### Store listing

**Short description** (80 characters max):

```
Calories and protein for home-cooked Indian food, by the katori.
```

**Full description:**

```
Pateela counts calories and protein for food you cook at home, one katori at a time.

Cook a dish once, weigh the pot, and every serving after that is counted. Log dal, sabzi, roti, rice, and the little extras on the plate. Recipes, a pantry list, and a weekly summary are included.

Your meals stay on this phone. There is no account. This version has no ads and does not read Health Connect. If you want a step count on the day, you type it.

Share a dish with family when you want to. A short link can be created so they can add that dish in Pateela. Packet barcodes can be looked up when you type the numbers.

Pateela gives estimates from food tables (IFCT 2017 and USDA) and from what you enter. It is not medical advice.

Published by Ikshana Solutions LLC.
```

**Category:** Health & Fitness

If the console asks what kind of health app this is: general wellness food log. It does not diagnose, treat, or connect to Health Connect.

**Contact email:** info@ikshana-solutions.com

**Icon:** upload `icon-v2-512.png` from the repo root (512×512).

**You still make in the console** (not in this repo):

- Phone screenshots (at least two)
- A 1024×500 feature graphic
- The countries you want
- Content rating questionnaire (see below)

### Content rating (IARC) — suggested answers

- No violence, fear, sexual content, language, controlled substances, or gambling
- Users can share a recipe or a dish they choose, via a link or the Android share sheet. There is no public feed, no profiles, and no chat inside the app
- No unrestricted web browser
- Not a social networking app
- No location sharing

### Data safety — answers that match this code

**Does the app collect or share any of the required user data types?** Yes. The diary is not uploaded by itself. A few actions send data off the phone.

**Is all of the user data collected by your app encrypted in transit?** Yes (HTTPS).

**Do you provide a way for users to request that their data be deleted?** Yes. Uninstalling or clearing storage removes the on-phone copy. Short links expire after about 30 days. Email info@ikshana-solutions.com with the link to ask for an earlier deletion. There is no account.

**Ads:** No. No advertising ID.

| Data type | Collected? | Shared? | Optional? | Purpose | What actually happens |
|---|---|---|---|---|---|
| Personal info → Name | Yes | No (not with third parties) | Yes | App functionality | Only if the person shares a dish. The name they typed can be inside the short-link code stored on our site for about 30 days. |
| Health and fitness → Health info | Yes | No | Yes | App functionality | Only the dish they choose to share: names, amounts, and calorie/protein estimates. Not the full diary, not weight, not steps. |
| App activity → In-app search history | Yes | Yes, with Open Food Facts and USDA | Yes | App functionality | The barcode or the packaged-food words they type. We do not store the search. |
| Photos, contacts, location, financial, messages, audio, files, device IDs, crash logs, diagnostics | No | No | | | Photos of a scale stay on the phone unless the user shares a picture through the share sheet. A backup file is created only when they export it. |

**Not collected, so do not declare them:** steps, weight, Health Connect, approximate location, advertising ID.

**Ephemeral:** search queries are not stored by Pateela. Short-link codes are stored about 30 days and then deleted (`api/r.js`).

### Permissions Play may ask about

The merged manifest includes:

- `INTERNET` — short links, Open Food Facts, USDA
- `POST_NOTIFICATIONS` — local meal reminders, only after the user allows them
- `RECEIVE_BOOT_COMPLETED` and `WAKE_LOCK` — reschedule those reminders
- `SCHEDULE_EXACT_ALARM` — the reminder plugin schedules a local alarm. If the console asks, the use is a meal reminder the user turned on, not a clock app and not a third-party alarm. There is no `USE_EXACT_ALARM` and no Health Connect permission

### Privacy policy field

```
https://katori-web-three.vercel.app/privacypolicy.html
```

Confirm that URL shows the Pateela policy (Ikshana Solutions LLC, no Health Connect, no ads) before you submit. The old page talked about Katori and Health Connect and must not still be live.

## 6. After the first upload

1. Play App Signing: let Google hold the app signing key. Download the upload certificate only as a backup of your process, and keep your upload keystore yourself.
2. Internal testing track first, then production.
3. On a phone: install the release build, log a meal, open Pantry and come back with the system Back button, share a recipe (airplane mode should fall back to the long code), type a step count and confirm Setup → Steps does not offer Health Connect, open the privacy policy, and generate a weekly PDF.
4. The next release must increase `versionCode` in `android/app/build.gradle`.
