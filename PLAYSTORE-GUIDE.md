# FlashMind: Play Store guide (every step)

Time needed: about 2 hours of work, plus Google's waiting periods. You need a Windows/Mac/Linux computer (a phone is not enough to build the app).

## PART 1: One-time setup on your computer

### 1.1 Install Node.js
1. Go to https://nodejs.org and download the **LTS** version. Run the installer, click Next until it finishes.
2. Open a terminal (Windows: press the Windows key, type `cmd`, Enter. Mac: Cmd+Space, type `Terminal`, Enter).
3. Type `node -v` and press Enter. You should see a number like `v22.x.x`.

### 1.2 Install Git
1. Go to https://git-scm.com/downloads and install it (defaults are fine).
2. In the terminal, type `git --version`. You should see a version number.

### 1.3 Install Android Studio
1. Go to https://developer.android.com/studio and download it. Install with defaults.
2. Open it. On first launch choose **Standard** setup and accept the licenses. Wait for the SDK download to finish (it can take 10-20 minutes).

## PART 2: Get the project

In the terminal, run these one at a time:

```bash
git clone https://github.com/Himalayvs/Flashmind.git
```
```bash
cd Flashmind
```
```bash
git checkout claude/exciting-allen-x1xv1m
```
```bash
npm install
```

## PART 3: Try it on your phone first (strongly recommended)

1. On your Android phone: Settings > About phone > tap **Build number** 7 times > go back > Developer options > turn on **USB debugging**.
2. Connect the phone to the computer with a USB cable. Accept the "Allow USB debugging" prompt on the phone.
3. In the terminal (inside the Flashmind folder) run:
```bash
npm run android
```
4. Android Studio opens. Wait for the bottom bar to finish "Gradle sync" (first time: several minutes).
5. At the top, pick your phone in the device dropdown and press the green **Run** triangle. The game installs and opens on your phone.
6. Play it: check the menu, a game, timed mode, hints, the shop, the Android back button.

## PART 4: Create the release file (.aab)

1. In Android Studio menu: **Build > Generate Signed App Bundle / APK**.
2. Choose **Android App Bundle**, click Next.
3. Under Key store path click **Create new...**
   - Choose a location you will remember (NOT inside the project), file name `flashmind-upload.jks`.
   - Set a password (write it down), alias `flashmind`, same password for the key.
   - Fill in your name under Certificate. Click OK.
4. **BACK UP the .jks file and both passwords** (email it to yourself, put it in cloud storage). If you lose it you cannot update the app easily.
5. Click Next, choose **release**, click **Create**.
6. When done, click "locate" in the popup. Your file is `app-release.aab` (usually in `android/app/release/`).

## PART 5: Host the privacy policy (Google requires a URL)

1. Go to https://github.com/Himalayvs/Flashmind/settings/pages
2. Under **Source** choose **Deploy from a branch**. Branch: `claude/exciting-allen-x1xv1m`, folder `/ (root)`. Click **Save**.
3. Wait 2 minutes. Your policy URL is: `https://himalayvs.github.io/Flashmind/privacy-policy.html`
4. Open that URL in a browser to make sure it loads. (If the repo is private and Pages is unavailable on your plan, make the repo public in Settings > General > Danger Zone > Change visibility.)

## PART 6: Google Play Console

### 6.1 Create the developer account
1. Go to https://play.google.com/console/signup
2. Sign in with your Google account, choose **Personal** account, pay the one-time **$25** fee, and verify your identity (ID + phone). Approval can take a few days.

### 6.2 Create the app
1. Click **Create app**. App name: `FlashMind: Memory Trainer`. Default language: English. Type: **Game**. **Free**. Tick both declarations. Create.

### 6.3 Fill in the "Set up your app" tasks
Open **Dashboard** and complete each item:
- **Privacy policy**: paste the URL from Part 5.
- **App access**: "All functionality is available without special access".
- **Ads**: choose **No, my app does not contain ads**.
- **Content rating**: start the questionnaire, category Game, answer **No** to violence/sex/drugs/gambling/user-generated content. You should get "Everyone".
- **Target audience**: choose **13+** (not children).
- **Data safety**: "Does your app collect or share any user data?" > **No**. Save and submit.
- **Government apps / Financial features / Health**: choose "No" / "None" for each.
- **Select app category**: Game > Puzzle. Add your contact email: himalaysharma86@gmail.com

### 6.4 Store listing (Grow > Store presence > Main store listing)
Copy texts from `store/LISTING.md`:
- App name, Short description, Full description.
- App icon: upload `store/play-icon-512.png`
- Feature graphic: upload `store/feature-graphic-1024x500.png`
- Phone screenshots: upload all 5 files from `store/screenshots/`
Click Save.

### 6.5 Testing requirement for new personal accounts
New personal accounts must run a **closed test** before going to production: at least **12 testers for 14 days in a row**.
1. **Testing > Closed testing > Create track** (name `Testers`).
2. Create an email list with 12+ friends' Gmail addresses. They must join through the opt-in link and install the app.
3. **Create new release**: upload `app-release.aab`. Release name `1.0`. Save > Review > **Start rollout to Closed testing**.
4. Send the opt-in link to your testers. Ask them to install it and open it at least a few times.
5. After 14 days: **Dashboard > Apply for production** and answer the short questions.

### 6.6 Go to production
1. **Production > Create new release**. Upload the same `.aab` (or a newer one, see below).
2. Add release notes: "First release".
3. **Review release > Start rollout to Production**. Review usually takes a few days.

## PART 7: Updating the app later
1. Open `android/app/build.gradle`, raise `versionCode` by 1 (2, 3, ...) and change `versionName`.
2. Run `npm run android`, then repeat Part 4 (use the SAME keystore).
3. Upload the new `.aab` in Play Console under a new release.

## Troubleshooting
- "Gradle sync failed": File > Invalidate Caches > Restart, then File > Sync Project with Gradle Files.
- "JDK not found": Android Studio > Settings > Build Tools > Gradle > Gradle JDK > choose the bundled "jbr".
- Phone not listed: try another USB cable/port, make sure USB debugging is on, set USB mode to File transfer.
- App name/package change: do it BEFORE the first upload (see README).


## Ads (AdMob)

### Test build vs real build
- `npm run android` builds with Google's TEST ads. Use it for all testing. You can tap these safely.
- `npm run release` builds with your REAL ads. Use it ONLY for the file you upload to Google Play.
- Never tap real ads on your own device. AdMob can permanently ban your account.

### AdMob console to-do
1. **Payments:** finish your payment profile (the pink banner).
2. **Privacy & messaging:** create a **GDPR** message (EEA/UK consent) and publish it. Without it, ads may not serve in Europe.
3. **Apps > FlashMind:** after the app is live on Google Play, click **Link app to store listing** so earnings and checks work.
4. New ad units can take up to an hour or so to start serving real ads. A new account can take a day or two.

### Play Console declarations for the ads build
1. **App content > Ads:** **Yes, my app contains ads**.
2. **App content > Advertising ID:** the app **uses** the advertising ID, purpose **Advertising or marketing**.
3. **App content > Target audience:** only **16-17** and **18 and over**.
4. **App content > Data safety:** see next section.

### Ads: Data safety answers
Choose **Yes** (the app collects or shares data). Then, for the Google AdMob SDK, declare these (check Google's own page "Google Mobile Ads SDK data disclosure for Play" if a screen differs):
- **Location > Approximate location:** collected and shared. Purposes: Advertising or marketing, Analytics, Fraud prevention.
- **App activity > App interactions:** collected and shared. Purposes: Advertising or marketing, Analytics.
- **App info and performance > Crash logs and Diagnostics:** collected and shared. Purposes: Analytics.
- **Device or other IDs > Device or other IDs:** collected and shared. Purposes: Advertising or marketing, Analytics, Fraud prevention.
- **Is all of the user data collected by your app encrypted in transit?** Yes.
- **Do you provide a way for users to request data deletion?** No (the app has no accounts or server data).
- Data is **not optional** to share (it is part of showing ads), and you collect nothing yourself.
Then open **Privacy policy** and make sure it is `https://himalayvs.github.io/Flashmind/privacy-policy.html` (updated for ads).
