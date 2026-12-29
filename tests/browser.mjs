import {chromium,firefox,webkit} from 'playwright';
import {copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const sizes=[[1366,768],[360,800],[1920,1080],[1280,720],[1024,768],[768,1024],[390,844]];
const output='artifacts/screens';mkdirSync(output,{recursive:true});
const axe=readFileSync('node_modules/axe-core/axe.min.js','utf8');
let passed=0, audits=0;
async function exercise(browser,engine,name,[width,height]) {
  const temp=mkdtempSync(join(tmpdir(),'بازی offline '));
  const file=join(temp,'deck.html'); copyFileSync(`examples/${name}/index.html`,file);
  const mobile=width<500, audit=engine==='chromium' && [1366,360].includes(width);
  const p=await browser.newPage({offline:true,viewport:{width,height},hasTouch:mobile,reducedMotion:'reduce'});
  p.setDefaultTimeout(4500);
  const errors=[], key=`${engine}-${width}-${name}`;
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error') errors.push(m.text())});
  p.on('request',r=>{if(!/^(data|blob):/.test(r.url()) && r.url()!==pathToFileURL(file).href) errors.push(r.url())});
  await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}));
  const btn=label=>p.getByRole('button',{name:label,exact:true});
  const click=async label=>{await btn(label).click()};
  const text=()=>p.locator('main').innerText();
  async function inspect(tag,check=false) {
    const defects=await p.evaluate(async()=>{
      await document.fonts.ready;
      const problems=[];
      if(document.documentElement.scrollWidth>innerWidth+1) problems.push('overflow');
      if(document.getAnimations().some(a=>a.playState==='running')) problems.push('motion');
      for(const i of document.images) if(!i.naturalWidth) problems.push('image');
      const rects=[];
      for(const item of document.querySelectorAll('button,summary,select,h1,.route li')) {
        const r=item.getBoundingClientRect(); if(!r.width) continue;
        if(r.left< -1||r.right>innerWidth+1||item.scrollWidth>item.clientWidth+2) problems.push(item.textContent);
        if(rects.some(a=>Math.min(a.right,r.right)-Math.max(a.left,r.left)>2 && Math.min(a.bottom,r.bottom)-Math.max(a.top,r.top)>2)) problems.push('overlap:'+item.textContent);
        rects.push(r);
      }
      return problems;
    });
    assert.deepEqual(defects,[],key+' '+tag+': '+defects.join(','));
    if(audit && check){
      await p.screenshot({path:`${output}/${name}-${width}-${tag}.png`,fullPage:true});
      const violations=await p.evaluate(async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
      assert.deepEqual(violations,[],key+' '+tag+' '+JSON.stringify(violations));audits++;
    }
    assert.deepEqual(errors,[]);
  }
  try {
    await p.goto(pathToFileURL(file).href,{waitUntil:'networkidle'});
    if(audit) await p.addScriptTag({content:axe});
    await inspect('opening',true);
    const heading=await p.locator('h1').innerText();
    await p.keyboard.press('Tab');
    assert.ok(await p.evaluate(()=>document.activeElement.matches(':focus-visible')));
    if(name==='lab') {
      await p.keyboard.press('Enter');
      await p.getByRole('heading',{name:'Make the race happen.'}).waitFor();
      assert.ok(await p.locator('h1').evaluate(h=>h===document.activeElement));
      await click('A · Check');await click('A · Insert');await click('B · Check');
      assert.match(await text(),/Serial schedule/);await click('Retry');
      const race=async()=>{for(const op of ['A · Check','B · Check','B · Insert','A · Insert']) await click(op)};
      await race();assert.match(await text(),/2 rows/);await inspect('duplicate',true);
      await click('Add UNIQUE(handle)');await race();assert.match(await text(),/1 row\b/);assert.match(await text(),/409 Conflict/);
      await inspect('constraint',true);await click('Explain the result');assert.match(await text(),/Protect the write/);
      await click('Replay');await click('Two rows');assert.match(await text(),/Both checks/);
    } else if(name==='castle') {
      assert.ok(await p.evaluate(()=>document.dir==='rtl' && document.documentElement.lang==='fa' && [...document.fonts].some(f=>f.family==='Vazirmatn' && f.status==='loaded')));
      const choices=p.locator('.actions button');
      if(mobile) await choices.first().tap();else await click('ورود به قلعه');
      const correct=[0,1,0,1,0,1,0];
      for(const [i,index] of correct.entries()) {
        await inspect('step'+i,i===3);
        if(i===3) assert.equal(await p.locator('bdi[dir=ltr]').filter({hasText:'10.0.0.8'}).count(),1);
        await choices.nth(index).click();
      }
      assert.match(await text(),/امتیاز: ۷/);await inspect('report',true);
      assert.match(await p.locator('.system').innerText(),/فقط خواندن/);
      await click('بازگشت');await choices.nth(1).click();assert.match(await text(),/امتیاز: ۶/);
      await click('بازی دوباره');await click('ورود به قلعه');await choices.nth(1).click();
      assert.match(await text(),/در خطر/);
      assert.match(await p.locator('.system').innerText(),/امکان تغییر/);
    } else {
      assert.ok(await btn('Increase A Reach').isDisabled());
      await btn('Reduce A Reach').dblclick();assert.ok(await btn('Protect both').isDisabled());
      assert.equal(await p.locator('output').first().textContent(),'35');
      await click('Increase A Support');assert.match(await text(),/A: 47/);
      await click('Reduce B Reliability');await click('Increase B Reach');
      await p.locator('main summary').click();await inspect('comparison',true);
      await click('Protect both');assert.match(await text(),/weak link/);await click('Replay');
      await click('Prioritize retention');assert.match(await text(),/repeat visits/);
      await p.locator('select').selectOption('memo');assert.match(await text(),/Preview · unscored/);
      await click('Resume');assert.match(await text(),/repeat visits/);
    }
    const reset=name==='castle'?'شروع از نو':'Reset';
    await p.locator('footer summary').click();const box=p.locator('textarea');
    const saved=await box.inputValue();await box.fill('{');await click(name==='castle'?'بازیابی':'Import');
    assert.ok(await p.getByRole('alert').innerText());await click(reset);
    assert.equal(await p.locator('h1').innerText(),heading);
    if(saved){
      await p.locator('footer summary').click();await box.fill(saved);await click(name==='castle'?'بازیابی':'Import');
      assert.notEqual(await p.locator('h1').innerText(),heading);
    }
    await inspect('finish');passed++;
  } catch(e) {
    await p.screenshot({path:`${output}/failure-${key}.png`,fullPage:true}).catch(()=>{});
    writeFileSync(`${output}/failure-${key}.txt`,[e.stack,...errors].join('\n'));console.error(key,errors);throw e;
  } finally {await p.close();rmSync(temp,{recursive:true,force:true})}
}
for(const type of [chromium,firefox,webkit]) {
  const dir=dirname(webkit.executablePath())+'/minibrowser-wpe';
  const local=type===webkit && process.env.QD_ICU;
  const b=await type.launch(local?{executablePath:dir+'/bin/MiniBrowser',env:{...process.env,WEBKIT_FORCE_COMPLEX_TEXT:'1',LD_LIBRARY_PATH:`${dir}/lib:${dir}/sys/lib:${resolve(process.env.QD_ICU)}`}}:{});
  try {
    for(const size of type===chromium?sizes:[sizes[0]]) {
      for(const name of ['lab','castle','strategy']) await exercise(b,type.name(),name,size);
      console.log(type.name(),b.version(),size.join('x'),'passed');
    }
  } finally {await b.close()}
}
console.log(passed,'isolated journeys;',audits,'axe scans');
