// Builds the web app into www/ (the folder Capacitor packages into the Android app).
//
//   node scripts/build-web.js              -> AdMob TEST ads (safe for testing, never earns money)
//   node scripts/build-web.js --real-ads   -> AdMob REAL ads (use only for the build you upload to Google Play)
//   node scripts/build-web.js --off        -> no ads at all
//   node scripts/build-web.js --simulated  -> prototype fake ads (browser demo only)
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const out = path.join(root, 'www');
const args = process.argv.slice(2);

const mode = args.includes('--simulated') ? 'simulated' : args.includes('--off') ? 'off' : 'admob';
const testing = !args.includes('--real-ads');

fs.mkdirSync(out, { recursive: true });
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

function swap(from, to) {
  if (!html.includes(from)) throw new Error('Marker not found in index.html: ' + from);
  html = html.replace(from, to);
}
swap("const MONETIZATION_MODE = 'simulated';", `const MONETIZATION_MODE = '${mode}';`);
swap('const ADS_TESTING = true;', `const ADS_TESTING = ${testing};`);

if (mode === 'admob') {
  swap('<!--ADS_BRIDGE-->', '<script src="ads-bridge.js"></script>');
  require('esbuild').buildSync({
    entryPoints: [path.join(__dirname, 'ads-bridge.src.js')],
    bundle: true,
    minify: true,
    format: 'iife',
    target: 'es2019',
    outfile: path.join(out, 'ads-bridge.js')
  });
} else {
  try { fs.unlinkSync(path.join(out, 'ads-bridge.js')); } catch (e) { /* none */ }
}

fs.writeFileSync(path.join(out, 'index.html'), html);
fs.copyFileSync(path.join(root, 'privacy-policy.html'), path.join(out, 'privacy-policy.html'));
console.log(`Built www/: ads mode = ${mode}${mode === 'admob' ? (testing ? ' (TEST ads)' : ' (REAL ads)') : ''}`);
