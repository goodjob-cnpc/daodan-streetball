#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const getArg = (flag, fallback) => {
  const idx = args.indexOf(flag);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
};

const configPath = path.resolve(process.cwd(), getArg('--config', 'publish.config.json'));
const onlyTarget = getArg('--target', null);
const skipZip = args.includes('--no-zip');

if (!fs.existsSync(configPath)) {
  console.error(`[build-targets] Config not found: ${configPath}`);
  process.exit(1);
}

const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const rootDir = path.dirname(configPath);
const srcDir = path.resolve(rootDir, cfg.sourceDir || 'prototype');
const outDir = path.resolve(rootDir, cfg.outDir || 'dist');

if (!fs.existsSync(srcDir)) {
  console.error(`[build-targets] Source directory not found: ${srcDir}`);
  process.exit(1);
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === '.DS_Store' || entry.name === 'Thumbs.db') continue;
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function dirSizeBytes(dir) {
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) total += dirSizeBytes(p);
    else total += fs.statSync(p).size;
  }
  return total;
}

function buildInjectSnippet(platformName, pCfg) {
  const buildMeta = {
    platform: platformName,
    defaultLang: pCfg.defaultLang || 'en',
    offlineOnly: Boolean(pCfg.offlineOnly),
    gdGameId: pCfg.gameId || '',
    version: cfg.version || '0.1.0'
  };
  const lines = [
    `<script>window.__GAME_BUILD__=${JSON.stringify(buildMeta)};</script>`
  ];
  if (pCfg.injectSdkUrl) {
    lines.push(`<script src="${pCfg.injectSdkUrl}"></script>`);
  }
  if (platformName === 'gamedistribution' && pCfg.gameId && !pCfg.gameId.startsWith('REPLACE_')) {
    lines.push(
      `<script>(function(d,s,id){var js,fjs=d.getElementsByTagName(s)[0];if(d.getElementById(id))return;js=d.createElement(s);js.id=id;js.src='https://html5.api.gamedistribution.com/main.min.js';fjs.parentNode.insertBefore(js,fjs);}(document,'script','gamedistribution-jssdk'));</script>`
    );
  }
  return lines.join('\n');
}

function createZip(folderDir, zipFilePath) {
  if (fs.existsSync(zipFilePath)) fs.unlinkSync(zipFilePath);
  try {
    execFileSync('zip', ['-r', '-q', zipFilePath, '.'], { cwd: folderDir, stdio: 'inherit' });
  } catch (err) {
    // Fallback to python3 zipfile if zip binary is unavailable
    execFileSync(
      'python3',
      [
        '-c',
        `import os,sys,zipfile; root,out=sys.argv[1],sys.argv[2]
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
  for r,_,fs in os.walk(root):
    for f in fs:
      fp=os.path.join(r,f)
      z.write(fp, os.path.relpath(fp, root))`,
        folderDir,
        zipFilePath
      ],
      { stdio: 'inherit' }
    );
  }
}

function runComplianceChecks(platformName, pCfg, targetDir, zipPath) {
  const warnings = [];
  const errors = [];

  const indexPath = path.join(targetDir, 'index.html');
  if (!fs.existsSync(indexPath)) errors.push('Missing index.html at package root');

  const rawMB = dirSizeBytes(targetDir) / (1024 * 1024);
  const zipMB = zipPath && fs.existsSync(zipPath) ? fs.statSync(zipPath).size / (1024 * 1024) : rawMB;
  const limitMB = pCfg.maxZipMB || 50;
  if (zipMB > limitMB) {
    errors.push(`Package size ${zipMB.toFixed(2)} MB exceeds ${platformName} limit (${limitMB} MB)`);
  }

  if (platformName === 'gamedistribution' && (!pCfg.gameId || pCfg.gameId.startsWith('REPLACE_'))) {
    warnings.push('gamedistribution.gameId is still a placeholder in publish.config.json');
  }
  if (platformName === 'itch' && (!pCfg.itchUser || pCfg.itchUser.startsWith('REPLACE_'))) {
    warnings.push('itch.itchUser is still a placeholder in publish.config.json (set before deploy:itch)');
  }

  return { rawMB, zipMB, warnings, errors };
}

fs.mkdirSync(outDir, { recursive: true });
const platforms = Object.entries(cfg.platforms || {}).filter(([name, pCfg]) => {
  if (!pCfg || !pCfg.enabled) return false;
  if (onlyTarget && name !== onlyTarget) return false;
  return true;
});

if (!platforms.length) {
  console.error(`[build-targets] No enabled platforms matched (target=${onlyTarget || 'all'}).`);
  process.exit(1);
}

console.log(`\n=== Building ${cfg.metadata?.shortTitle || cfg.slug} v${cfg.version} (${platforms.length} targets) ===`);

let hasError = false;
const summary = [];

for (const [name, pCfg] of platforms) {
  const targetDir = path.join(outDir, name);
  fs.rmSync(targetDir, { recursive: true, force: true });
  copyDir(srcDir, targetDir);

  const indexPath = path.join(targetDir, 'index.html');
  let html = fs.readFileSync(indexPath, 'utf8');
  const snippet = buildInjectSnippet(name, pCfg);
  if (html.includes('<!-- PLATFORM_SDK_INJECT -->')) {
    html = html.replace('<!-- PLATFORM_SDK_INJECT -->', snippet);
  } else {
    html = html.replace('</body>', `${snippet}\n</body>`);
  }

  if (pCfg.defaultLang === 'zh') {
    html = html.replace(/<html lang="[^"]*">/, '<html lang="zh-CN">');
    html = html.replace(/<title>[^<]*<\/title>/, '<title>捣蛋街头篮球 · 热血街球版</title>');
  } else if (pCfg.defaultLang === 'en') {
    html = html.replace(/<html lang="[^"]*">/, '<html lang="en">');
    if (cfg.metadata?.title) {
      html = html.replace(/<title>[^<]*<\/title>/, `<title>${cfg.metadata.title}</title>`);
    }
  }
  fs.writeFileSync(indexPath, html, 'utf8');

  const zipName = `${cfg.slug}-${name}-v${cfg.version}.zip`;
  const zipPath = path.join(outDir, zipName);
  if (!skipZip) createZip(targetDir, zipPath);

  const check = runComplianceChecks(name, pCfg, targetDir, skipZip ? null : zipPath);
  if (check.errors.length) hasError = true;

  summary.push({ name, zipName: skipZip ? '(no-zip)' : zipName, ...check });
}

for (const item of summary) {
  const status = item.errors.length ? 'FAIL' : (item.warnings.length ? 'WARN' : 'PASS');
  console.log(`  [${status}] ${item.name.padEnd(17)} | raw ${item.rawMB.toFixed(2)} MB | zip ${item.zipMB.toFixed(2)} MB -> ${item.zipName}`);
  for (const w of item.warnings) console.log(`         ! warn: ${w}`);
  for (const e of item.errors) console.error(`         x err : ${e}`);
}

console.log(`\nOutput directory: ${outDir}`);
if (hasError) process.exit(1);
