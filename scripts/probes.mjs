import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';

const engines = {
  reveal: ['reveal.js/dist/reveal.js','reveal.js/LICENSE',`
    <div class="reveal"><div class="slides"><section>One</section><section>Two</section></div></div>`, `
    const slides = new Reveal({controls:false,keyboard:false,hash:false,transition:'none'});
    slides.initialize().then(()=>{
      slides.on('slidechanged', e=>{if(e.indexh===1) finish()});
      ready(()=>slides.next());
    })`],
  gsap: ['gsap/dist/gsap.min.js',null,'<div id="dot">●</div><div id="line">━━</div>',`
    ready(()=>gsap.timeline({onComplete(){if(gsap.getProperty('#dot','x')===90) finish()}})
      .to('#dot',{x:90,duration:.3}).to('#line',{scaleX:2,transformOrigin:'left',duration:.3},0))`],
  phaser: ['phaser/dist/phaser.min.js','phaser/LICENSE.md','<div id="board"></div>',`
    new Phaser.Game({type:Phaser.CANVAS,width:240,height:120,parent:'board',audio:{noAudio:true},
      scene:{create(){
        const ball=this.add.circle(20,60,10,0xffffff);
        this.add.rectangle(200,60,6,44,0x0099ff);
        ready(()=>this.tweens.add({targets:ball,x:200,duration:400,onComplete(){if(ball.x===200) finish()}}));
      }}})`]
};
const name = process.argv[2];
if (name && !Object.hasOwn(engines,name)) throw Error('Choose reveal, gsap or phaser');
function vendor(path) {
  try {return readFileSync('node_modules/'+path,'utf8')}
  catch {throw Error(`Missing ${path}: run npm ci --ignore-scripts`)}
}
const browser = await chromium.launch();
try {
  for (const [id,[js,license,body,code]] of Object.entries(engines)) {
    if (name && id!==name) continue;
    const assets = (id==='reveal'?`<style>${vendor('reveal.js/dist/reveal.css')}</style>`:'') +
      `<script>${vendor(js)}\n</script>` + (license ? `<template>${vendor(license)}</template>`:'');
    const base = `<!doctype html><meta charset="utf-8"><title>${id} probe</title>
      <div style="position:fixed;top:0;z-index:999"><button disabled>Run</button><output></output></div>${body}`;
    const logic = `<script>const control=document.querySelector('button');
      function ready(fn){control.disabled=false;control.onclick=()=>{control.disabled=true;fn()}}
      function finish(){document.querySelector('output').textContent='Complete'}${code}\n</script>`;
    const file = `artifacts/probes/${id}.html`;
    mkdirSync('artifacts/probes',{recursive:true}); writeFileSync(file,base+assets+logic);
    const page = await browser.newPage({offline:true});
    const errors = [];
    page.on('request',r=>{if (!/^(file|data|blob):/.test(r.url())) errors.push(r.url())});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error') errors.push(m.text())});
    await page.goto(pathToFileURL(file).href);
    await page.getByRole('button',{name:'Run'}).click({timeout:5000});
    await page.getByText('Complete',{exact:true}).waitFor({timeout:5000});
    assert.deepEqual(errors,[]); await page.close();
    console.log(id,Buffer.byteLength(base+assets+logic),'bytes; vendor delta',Buffer.byteLength(assets));
  }
} finally {await browser.close()}
