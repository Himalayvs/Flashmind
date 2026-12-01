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
const withTimeout = (promise, ms, label) =>
  Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error(label + ' timed out')), ms))]);

let lastError = '';
function fail(where, e) {
  const detail = e && (e.message || e.errorMessage || (typeof e === 'string' ? e : JSON.stringify(e)));
  lastError = where + ': ' + (detail || 'unknown error');
  try { console.error('FlashAds ' + lastError); } catch (x) { /* ignore */ }
}

let initPromise = null;
let canRequestAds = true;

function init() {
  if (!isNative()) return Promise.resolve(false);
  if (initPromise) return initPromise;
  initPromise = (async () => {
    try {
      // EU/UK consent (Google UMP). Shown only where required.
      let info = await withTimeout(AdMob.requestConsentInfo(), 8000, 'consent check');
      if (info.status === AdmobConsentStatus.REQUIRED && info.isConsentFormAvailable) {
        info = await AdMob.showConsentForm();
      }
      canRequestAds = info.canRequestAds !== false;
    } catch (e) { fail('consent', e); /* continue without consent info */ }
    try {
      await withTimeout(AdMob.initialize({ initializeForTesting: !!cfg().testing }), 15000, 'AdMob initialize');
      if (!canRequestAds) fail('consent', 'ads not allowed (consent)');
      return canRequestAds;
    } catch (e) {
      fail('initialize', e);
      initPromise = null; // allow a retry next time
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
  } catch (e) { fail('banner', e); return false; }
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
    await withTimeout(AdMob.prepareInterstitial({ adId: cfg().interstitial, isTesting: !!cfg().testing }), 15000, 'interstitial load');
    await AdMob.showInterstitial();
    return await Promise.race([closed, sleep(120000).then(() => false)]);
  } catch (e) {
    fail('interstitial', e);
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
    await withTimeout(AdMob.prepareRewardVideoAd({ adId: cfg().rewarded, isTesting: !!cfg().testing }), 20000, 'rewarded load');
    AdMob.showRewardVideoAd().then(() => { rewarded = true; }).catch(() => {});
    await Promise.race([closed, sleep(180000)]);
    return rewarded;
  } catch (e) {
    fail('rewarded', e);
    return false;
  } finally {
    handles.forEach((h) => { try { h.remove(); } catch (e) { /* ignore */ } });
  }
}

window.FlashAds = { isNative, init, showBanner, hideBanner, showInterstitial, showRewarded, getLastError: () => lastError };
