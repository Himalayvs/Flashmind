# FlashMind: Memory Trainer

A single-file HTML5 memory game (`index.html`) packaged for Android with Capacitor.

## Play in a browser
Open `index.html` in Chrome (phone-sized window works best). `MONETIZATION_MODE` at the top of the script is `'simulated'` for testing the prototype ads, pop-ups and fake purchase.

## Build for the Play Store
Needs Node 18+, Android Studio (includes the SDK and JDK 17+).

```bash
npm install
npm run android        # builds a RELEASE web copy (no fake ads), syncs, opens Android Studio
```
In Android Studio: **Build > Generate Signed App Bundle / APK > Android App Bundle**, create/choose your upload keystore (back it up, never commit it), choose `release`, then upload the `.aab` in Play Console.

- Package name: `com.flashmind.memorytrainer` (change in `capacitor.config.json` **and** `android/app/build.gradle` before first upload. It can never change later.)
- Bump `versionCode` / `versionName` in `android/app/build.gradle` for every upload.
- `npm run build:web -- --simulated` keeps the prototype ads (testing only, never upload).
- Listing text, console answers and graphics: see `store/`.
- Before publishing: add your contact email to `privacy-policy.html` and host it (e.g. GitHub Pages).

## Adding real ads / purchases later
Wire AdMob (rewarded + interstitial) and Google Play Billing, then set `MONETIZATION_MODE` handling accordingly, update the Data safety form and privacy policy.
