// Copies the game into www/ (the folder Capacitor packages into the Android app).
// By default it builds a RELEASE copy with MONETIZATION_MODE = 'off' (no simulated ads / fake purchase).
// Pass --simulated to keep the prototype ads for testing.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const out = path.join(root, 'www');
fs.mkdirSync(out, { recursive: true });
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (!process.argv.includes('--simulated')) {
  const before = html;
  html = html.replace("const MONETIZATION_MODE = 'simulated';", "const MONETIZATION_MODE = 'off';");
  if (html === before) throw new Error('MONETIZATION_MODE switch not found in index.html');
  console.log("Release build: simulated ads/purchases removed (MONETIZATION_MODE = 'off')");
}
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.copyFileSync(path.join(root, 'privacy-policy.html'), path.join(out, 'privacy-policy.html'));
console.log('Wrote www/index.html');
