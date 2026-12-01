# FlashMind: Memory Trainer

A single-file HTML5 memory game (`index.html`) packaged for Android with Capacitor.

## Play in a browser
Open `index.html` in Chrome (phone-sized window works best). `MONETIZATION_MODE` at the top of the script is `'simulated'` for testing the prototype ads, pop-ups and fake purchase.

## Build for the Play Store
Needs Node 18+, Android Studio (includes the SDK and a compatible JDK).

```bash
npm install
npm run android        # TEST build: Google's sample test ads (safe to tap, earns nothing)
npm run release        # REAL ads build: use ONLY for the bundle you upload to Google Play
```
Both open Android Studio. Then **Build > Generate App Bundle(s) / APK(s) > Generate Signed App Bundle > Android App Bundle**, choose your upload keystore (back it up, never commit it), pick `release`, and upload the `.aab` in Play Console.

**Never tap real ads on your own phone.** AdMob can ban your account. Always test with `npm run android`.

- Ads: Google AdMob (IDs are in `index.html` and `AndroidManifest.xml`/`strings.xml`). Banner at the bottom, an interstitial every 3rd game over, rewarded videos for hints/coins/revive.
- Package name: `com.flashmind.memorytrainer` (change in `capacitor.config.json` **and** `android/app/build.gradle` before the first upload. It can never change later.)
- Bump `versionCode` / `versionName` in `android/app/build.gradle` for every upload.
- Other build modes: `node scripts/build-web.js --off` (no ads), `--simulated` (fake prototype ads for browser demos only, never upload).
- Listing text, console answers and graphics: see `store/`. Full walkthrough: `PLAYSTORE-GUIDE.md`.
