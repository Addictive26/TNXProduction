import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';

const projDir = path.resolve('.');
const nodeExe = process.execPath;
const viteCli = path.join(projDir, 'node_modules', 'vite', 'bin', 'vite.js');
const skillsDir = path.join(process.env.USERPROFILE, '.gemini', 'config', 'skills');
const vrScript = path.join(skillsDir, 'visual-regression-testing', 'scripts', 'visual-regression.mjs');
const a11yScript = path.join(skillsDir, 'accessibility-testing', 'scripts', 'a11y-audit.mjs');
const outDir = path.join(projDir, 'test-results');

const scssPath = path.join(projDir, 'src', 'styles', 'main.scss');
const appPath = path.join(projDir, 'src', 'App.tsx');
const origScss = fs.readFileSync(scssPath, 'utf8');
const origApp = fs.readFileSync(appPath, 'utf8');

function buildApp() {
  execFileSync(nodeExe, [viteCli, 'build'], { cwd: projDir, stdio: 'pipe' });
}

async function withPreview(fn) {
  const port = 4178;
  const url = `http://127.0.0.1:${port}`;
  const srv = spawn(nodeExe, [viteCli, 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
    cwd: projDir,
    stdio: 'ignore',
  });
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  try {
    return await fn(url);
  } finally {
    srv.kill();
  }
}

function runNodeScript(scriptPath, args) {
  try {
    const out = execFileSync(nodeExe, [scriptPath, ...args], { cwd: projDir, encoding: 'utf8' });
    return { exitCode: 0, stdout: out };
  } catch (err) {
    return { exitCode: err.status ?? 1, stdout: String(err.stdout || ''), stderr: String(err.stderr || '') };
  }
}

const summary = {};
try {
  // 1. Visual Regression Baseline at port 4178
  buildApp();
  await withPreview(async (url) => {
    const vrDir = path.join(outDir, 'visual-regression');
    summary.vrBaseline = runNodeScript(vrScript, ['--url', url, '--mode', 'baseline', '--mask', '.webgl-stage', '--out', vrDir]);

    // 2. Deliberate visual change: change accent color
    fs.writeFileSync(scssPath, origScss.replace('--accent: #38bdf8;', '--accent: #ef4444;'));
    buildApp();
    // preview serves updated dist cleanly (restart server so cache/assets reflect new build)
  });

  await withPreview(async (url) => {
    const vrDir = path.join(outDir, 'visual-regression');
    const res = runNodeScript(vrScript, ['--url', url, '--mode', 'compare', '--mask', '.webgl-stage', '--out', vrDir]);
    fs.copyFileSync(path.join(vrDir, 'report.json'), path.join(outDir, 'vr-defect-report.json'));
    const vrDefectJson = JSON.parse(fs.readFileSync(path.join(vrDir, 'report.json'), 'utf8'));
    summary.vrDefectDetected = {
      exitCode: res.exitCode,
      detected: res.exitCode === 1 && vrDefectJson.passed === false && vrDefectJson.results.some((r) => r.diffPixels > 0),
      results: vrDefectJson.results,
    };
  });

  // 3. Restore original appearance and confirm compare passes
  fs.writeFileSync(scssPath, origScss);
  buildApp();
  await withPreview(async (url) => {
    const vrDir = path.join(outDir, 'visual-regression');
    const res = runNodeScript(vrScript, ['--url', url, '--mode', 'compare', '--mask', '.webgl-stage', '--out', vrDir]);
    fs.copyFileSync(path.join(vrDir, 'report.json'), path.join(outDir, 'vr-restored-report.json'));
    const vrRestoredJson = JSON.parse(fs.readFileSync(path.join(vrDir, 'report.json'), 'utf8'));
    summary.vrRestoredPass = {
      exitCode: res.exitCode,
      passed: res.exitCode === 0 && vrRestoredJson.passed === true,
      results: vrRestoredJson.results,
    };
  });

  // 4. Deliberate accessibility defect
  const badApp = origApp.replace(
    'Initializing GSAP pipeline...',
    'Initializing GSAP pipeline... <button type="button" style={{color:"#3b4252",background:"#151b23",border:"1px solid #222"}}></button>'
  );
  if (badApp === origApp) throw new Error('A11y replacement marker not found');
  fs.writeFileSync(appPath, badApp);
  buildApp();
  await withPreview(async (url) => {
    const res = runNodeScript(a11yScript, [url, path.join(outDir, 'a11y-defect.json')]);
    const defectJson = JSON.parse(fs.readFileSync(path.join(outDir, 'a11y-defect.json'), 'utf8'));
    summary.a11yDefectDetected = {
      exitCode: res.exitCode,
      violationCount: defectJson.violationCount,
      violationIds: defectJson.violations.map((v) => v.id),
    };
  });

  // 5. Restore clean accessible implementation and confirm pass
  fs.writeFileSync(appPath, origApp);
  buildApp();
  await withPreview(async (url) => {
    const res = runNodeScript(a11yScript, [url, path.join(outDir, 'a11y-restored.json')]);
    const cleanJson = JSON.parse(fs.readFileSync(path.join(outDir, 'a11y-restored.json'), 'utf8'));
    summary.a11yRestoredPass = {
      exitCode: res.exitCode,
      violationCount: cleanJson.violationCount,
      passesCount: cleanJson.passesCount,
    };
  });
} finally {
  fs.writeFileSync(scssPath, origScss);
  fs.writeFileSync(appPath, origApp);
}

console.log(JSON.stringify(summary, null, 2));
if (!summary.vrDefectDetected?.detected || !summary.vrRestoredPass?.passed || (summary.a11yDefectDetected?.violationCount ?? 0) === 0 || summary.a11yRestoredPass?.violationCount !== 0) {
  process.exit(1);
}
