// scripts/pack.js
// Builds a clean Chrome Web Store submission ZIP containing only runtime extension files.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const rootDir = path.join(__dirname, '..');
const manifestPath = path.join(rootDir, 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));

// Verify all manifest-referenced files exist on disk before packaging
const referencedPaths = [
  manifest.background?.service_worker,
  manifest.action?.default_popup,
  ...Object.values(manifest.action?.default_icon || {}),
  ...Object.values(manifest.icons || {})
].filter(Boolean);

for (const relPath of new Set(referencedPaths)) {
  const fullPath = path.join(rootDir, relPath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Manifest references missing file: ${relPath}`);
  }
}

const distDir = path.join(rootDir, 'dist');
const stageDir = path.join(distDir, 'stage');
const zipName = `sort-bookmarks-v${manifest.version}.zip`;
const zipPath = path.join(distDir, zipName);

fs.rmSync(stageDir, { recursive: true, force: true });
fs.rmSync(zipPath, { force: true });
fs.mkdirSync(stageDir, { recursive: true });

function copyRecursive(src, dest, filterFn = () => true) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      const srcEntry = path.join(src, entry);
      const destEntry = path.join(dest, entry);
      if (filterFn(srcEntry)) {
        copyRecursive(srcEntry, destEntry, filterFn);
      }
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

// Stage strictly runtime extension files
copyRecursive(manifestPath, path.join(stageDir, 'manifest.json'));
copyRecursive(path.join(rootDir, 'src'), path.join(stageDir, 'src'));
copyRecursive(path.join(rootDir, '_locales'), path.join(stageDir, '_locales'));
copyRecursive(
  path.join(rootDir, 'assets', 'icons'),
  path.join(stageDir, 'assets', 'icons'),
  (p) => !p.endsWith('.svg')
);

if (process.platform === 'win32') {
  execFileSync(
    'powershell',
    [
      '-NoProfile',
      '-Command',
      `Compress-Archive -Path "${path.join(stageDir, '*')}" -DestinationPath "${zipPath}" -Force`
    ],
    { stdio: 'inherit' }
  );
} else {
  execFileSync('zip', ['-r', '-q', zipPath, '.'], { cwd: stageDir, stdio: 'inherit' });
}

fs.rmSync(stageDir, { recursive: true, force: true });
const sizeKb = (fs.statSync(zipPath).size / 1024).toFixed(1);
console.log(`✅ Created Chrome Web Store package: dist/${zipName} (${sizeKb} KB)`);
