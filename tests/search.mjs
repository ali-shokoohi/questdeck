import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {copyFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const browser=await chromium.launch();
const tmp=mkdtempSync(join(tmpdir(),'درس '));
try {
  const file=join(tmp,'تک فایل.html');
  copyFileSync('artifacts/search.html',file);
  const url=pathToFileURL(file).href;
  const page=await browser.newPage({offline:true,viewport:{width:360,height:800}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text())});
  page.on('request',r=>{if(r.url()!==url && !r.url().startsWith('data:')) errors.push(r.url())});
  await page.goto(url,{waitUntil:'networkidle'});
  const pick=name=>page.getByRole('button',{name,exact:true}).click({timeout:3000});
  const title=()=>page.locator('h1').innerText();
  await pick('۲، ۴، ۶');assert.equal(await title(),'پاسخ از دست رفت');
  await pick('بازگشت');await pick('۱۰، ۱۲، ۱۴');await pick('۱۴');
  assert.equal(await title(),'دوباره به ترتیب نگاه کنید');
  await pick('بازگشت');await pick('۱۲');assert.equal(await title(),'پیدا شد');
  assert.ok(await page.evaluate(()=>document.dir==='rtl' && document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:'artifacts/search.png',fullPage:true});
  await pick('بازی دوباره');assert.equal(await title(),'۱۲ کجا پنهان شده؟');
  assert.deepEqual(errors,[]);console.log('Offline lesson: two recoveries, completion and replay passed');
} finally {await browser.close();rmSync(tmp,{recursive:true,force:true})}
