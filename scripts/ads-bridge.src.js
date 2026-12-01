// Bridges the game (plain JS) to the native AdMob plugin. Bundled into www/ads-bridge.js by scripts/build-web.js.
import {
  AdMob,
  AdmobConsentStatus,
  BannerAdPosition,
  BannerAdSize,
  InterstitialAdPluginEvents,
  RewardAdPluginEvents
} from '@capacitor-community/admob';
import { Capacitor } from '@capacitor/core';

const cfg = () => window.FLASH_ADS_CONFIG || {};
const isNative = () => Capacitor.isNativePlatform();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let initPromise = null;
let canRequestAds = true;

function init() {
  if (!isNative()) return Promise.resolve(false);
  if (initPromise) return initPromise;
  initPromise = (async () => {
    try {
      // EU/UK consent (Google UMP). Shown only where required.
      let info = await AdMob.requestConsentInfo();
      if (info.status === AdmobConsentStatus.REQUIRED && info.isConsentFormAvailable) {
        info = await AdMob.showConsentForm();
      }
      canRequestAds = info.canRequestAds !== false;
    } catch (e) { /* no consent form configured: continue */ }
    try {
      await AdMob.initialize({ initializeForTesting: !!cfg().testing });
      return canRequestAds;
    } catch (e) {
      return false;
    }
  })();
  return initPromise;
}

async function showBanner() {
  if (!(await init())) return false;
  try {
    await AdMob.showBanner({
      adId: cfg().banner,
      adSize: BannerAdSize.BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
      isTesting: !!cfg().testing
    });
    return true;
  } catch (e) { return false; }
}

async function hideBanner() {
  try { await AdMob.hideBanner(); } catch (e) { /* ignore */ }
}

// Resolves after the interstitial is closed (or fails), so the game can continue either way.
async function showInterstitial() {
  if (!(await init())) return false;
  const handles = [];
  try {
    const closed = new Promise((resolve) => {
      AdMob.addListener(InterstitialAdPluginEvents.Dismissed, () => resolve(true)).then((h) => handles.push(h));
      AdMob.addListener(InterstitialAdPluginEvents.FailedToShow, () => resolve(false)).then((h) => handles.push(h));
    });
    await AdMob.prepareInterstitial({ adId: cfg().interstitial, isTesting: !!cfg().testing });
    await AdMob.showInterstitial();
    return await Promise.race([closed, sleep(120000).then(() => false)]);
  } catch (e) {
    return false;
  } finally {
    handles.forEach((h) => { try { h.remove(); } catch (e) { /* ignore */ } });
  }
}

// Resolves true only if the player earned the reward.
async function showRewarded() {
  if (!(await init())) return false;
  const handles = [];
  let rewarded = false;
  try {
    handles.push(await AdMob.addListener(RewardAdPluginEvents.Rewarded, () => { rewarded = true; }));
    const closed = new Promise((resolve) => {
      AdMob.addListener(RewardAdPluginEvents.Dismissed, () => resolve()).then((h) => handles.push(h));
      AdMob.addListener(RewardAdPluginEvents.FailedToShow, () => resolve()).then((h) => handles.push(h));
    });
    await AdMob.prepareRewardVideoAd({ adId: cfg().rewarded, isTesting: !!cfg().testing });
    AdMob.showRewardVideoAd().then(() => { rewarded = true; }).catch(() => {});
    await Promise.race([closed, sleep(180000)]);
    return rewarded;
  } catch (e) {
    return false;
  } finally {
    handles.forEach((h) => { try { h.remove(); } catch (e) { /* ignore */ } });
  }
}

window.FlashAds = { isNative, init, showBanner, hideBanner, showInterstitial, showRewarded };
