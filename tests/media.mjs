// Exercise the default player with real media, independently of the custom demos.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const browser = await chromium.launch();
const source = mkdtempSync(join(tmpdir(), 'رسانه '));
const delivery = mkdtempSync(join(tmpdir(), 'single file '));
try {
  const deck = JSON.parse(readFileSync('tests/fixtures/valid.json', 'utf8'));
  Object.assign(deck.scenes[0], {image:'square.svg', alt:'Blue square', audio:'silence.wav', body:deck.title});
  writeFileSync(join(source,'square.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="blue"/></svg>');
  const python = process.argv[2] || 'python3';
  execFileSync(python, ['-c', 'import wave\nwith wave.open("silence.wav","wb") as w:\n w.setparams((1,1,8000,0,"NONE","NONE"))\n w.writeframes(bytes([128])*2000)'], {cwd:source});
  const json = join(source,'deck.json'), html = join(delivery,'one.html');
  writeFileSync(json, JSON.stringify(deck));
  execFileSync(python, ['skills/questdeck/scripts/build.py','--input',json,'--output',html]);
  rmSync(source, {recursive:true});

  const url = pathToFileURL(html).href;
  const page = await browser.newPage({offline:true});
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('request', r => {if (r.url() !== url && !r.url().startsWith('data:')) errors.push(r.url())});
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {if (m.type() === 'error') errors.push(m.text())});
  await page.goto(url, {waitUntil:'networkidle'});
  assert.equal(await page.title(), deck.title);
  assert.equal(await page.locator('.lead').textContent(), deck.title);
  assert.equal(await page.getByAltText('Blue square').evaluate(async img => {await img.decode(); return img.naturalWidth}), 64);
  await page.waitForFunction(() => document.querySelector('audio')?.readyState >= 1);
  assert.deepEqual(await page.locator('audio').evaluate(a => [a.paused,a.duration]), [true,0.25]);
  await page.getByRole('button',{name:'Cold'}).click();
  await page.reload(); // Chromium in this context permits file storage.
  assert.equal(await page.locator('h1').textContent(),'Compare');
  await page.evaluate(() => localStorage.setItem('questdeck:1:trial','{'));
  await page.reload();
  assert.equal(await page.locator('h1').textContent(),'Predict');
  assert.deepEqual(errors,[]);
  console.log('Offline SVG, opt-in WAV, literal text, restore and corrupt storage passed');
} finally {
  await browser.close();
  for (const dir of [source,delivery]) rmSync(dir,{recursive:true,force:true});
}
