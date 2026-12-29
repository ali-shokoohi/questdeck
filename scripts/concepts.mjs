import {chromium} from 'playwright';
import {mkdirSync} from 'node:fs';
const browser = await chromium.launch();
const page = await browser.newPage({viewport:{width:720,height:405},offline:true});
mkdirSync('artifacts/concepts',{recursive:true});
for(const [name,style] of Object.entries({
  studio:'body{background:#06c;color:white;display:grid;grid-template-columns:1fr 1fr}aside{background:white;color:#06c;padding:32px;display:grid;align-content:center}h1{font:600 46px/1 system-ui}',
  folio:'main{border-top:3px double;padding-bottom:0}body{margin:24px}h1{font:58px/1 Georgia;margin:20px 0}aside{border-top:1px solid;margin:0 32px;padding-top:12px;display:flex;justify-content:space-between}',
  ledger:'body{background:#1d1d1f;color:white;font:18px monospace}h1{font:600 42px system-ui}aside{margin:0 32px;padding:18px;border-block:1px dashed}'
})){
  await page.setContent(`<style>body{margin:0;font:17px system-ui;color:#1d1d1f;height:405px}main{padding:32px}strong{font-size:32px}${style}</style><main>PRODUCT STRATEGY SIMULATOR<h1>Growth has a price.</h1>Where will your next 100 units go?</main><aside><strong>40 / 35 / 25</strong><p>Reach · Reliability · Support</p></aside>`);
  await page.screenshot({path:`artifacts/concepts/${name}.png`});
}
await browser.close();
