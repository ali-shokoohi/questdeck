views.map = ({root,scene,history,el,number}) => {
  root.append(el('style',`.fort{display:block;width:100%;max-height:25vh;margin:auto}.route{display:grid;grid-template-columns:repeat(6,1fr);list-style:none;padding:0;gap:8px;position:relative;margin-block:17px}.route:before{content:'';position:absolute;inset-inline:8%;top:21px;height:2px;background:#777;z-index:-1}.route li{text-align:center;font-size:15px}.route b{display:grid;place-items:center;margin:auto;width:44px;height:44px;border-radius:50%;border:2px solid #555;background:white}.route .current b{border:4px double white;background:#0066cc;color:white}.route .safe b{background:#1d1d1f;color:white}.route span{display:block;font-weight:600}.route em{font-style:normal;font-size:14px}.archive li{padding:12px;border-block-end:1px solid #ccc}@media(max-width:640px){.route{grid-template-columns:repeat(3,1fr);row-gap:17px}.route:before{display:none}.route li{border-block-end:2px solid #777}}`));
  if (scene.id==='gate') {
    const art=el('div');
    art.innerHTML=`<svg class="fort" viewBox="0 0 720 190" role="img" aria-label="قلعه‌ای با شش برج و یک دروازه">
      <defs><g id="tower"><path d="M0 0h12v12h12V0h12v12h12V0h12v26l-6 6v94H6V32l-6-6Z" fill="white" stroke="#1d1d1f" stroke-width="3"/><path d="M25 62V46a5 5 0 0 1 10 0v16Z" fill="#0066cc"/></g></defs>
      <path d="M20 176H700M80 162L215 44l80 84L430 28l192 144" fill="none" stroke="#ccc" stroke-width="2"/>
      <path d="M150 170v-65h420v65M270 170V66h180v104" stroke="#1d1d1f" stroke-width="3" fill="white"/>
      <g transform="translate(0 48)"><use href="#tower" x="118"/><use href="#tower" x="542"/><use href="#tower" x="187"/><use href="#tower" x="473"/></g>
      <use href="#tower" x="255" y="22"/><use href="#tower" x="405" y="22"/>
      <path d="M360 66V5l39 12-39 14M330 175v-48a30 30 0 0 1 60 0v48" fill="#0066cc" stroke="#0066cc" stroke-width="3"/>
      <path d="M90 175H630" stroke="#1d1d1f" stroke-width="4"/></svg>`;
    root.append(art);
  }
  const route=el('ol',null,'route');route.setAttribute('aria-label','مسیر دفاع از سامانه');
  const results=history.slice(1);
  ['دسترسی','محیط اجرا','کلید API','شبکه','تأیید انسانی','پایش'].forEach((label,i)=>{
    const c=results[i], now=history.length===i+1;
    const item=el('li',null,now?'current':c?.points?'safe':'');
    if(now) item.setAttribute('aria-current','step');
    item.append(el('b',number(i+1)),el('span',label),el('em',now?'نوبت شما':c?(c.points?'محافظت شد':'در خطر'):'پیش رو'));
    route.append(item);
  });
  root.append(route);
  if (results.length) {
    const flow=el('ol',null,'system');
    flow.setAttribute('aria-label','وضعیت مسیر گزارش باران');
    root.append(el('style',`.system{display:flex;list-style:none;padding:12px 0;border-block:1px solid #aaa;gap:12px}.system li{flex:1}.system strong{display:block}.system li+li{border-inline-start:2px solid #0066cc;padding-inline-start:12px}@media(max-width:640px){.system{display:block}.system li+li{margin-block-start:8px}.system strong{display:inline;margin-inline-end:8px}}`));
    const impact=(i,safe,risk)=>results[i] ? (results[i].points?safe:risk) : 'در انتظار تصمیم';
    const pipeline=[
      ['فروش',impact(0,'فقط خواندن','امکان تغییر سفارش')],
      ['باران',impact(1,'محیط جدا','محیط مشترک')+(results[2]?'، '+impact(2,'کلید در خزانه','کلید در گفت‌وگو'):'')],
      ['مقصد',impact(3,'فقط API داخلی','خروج آزاد')+(results[4]?'، '+impact(4,'با بازبینی','ارسال خودکار'):'')],
      ['نگهبان',impact(5,'هشدار فعال','بدون هشدار')]
    ];
    for (const [name,state] of pipeline) {
      const node=el('li');node.append(el('strong',name),el('span',state));flow.append(node);
    }
    root.append(flow);
  }
  if(scene.end) {
    const archive=el('ol',null,'archive');
    for(const c of results) archive.append(el('li',`${c.label} (${number(c.points||0)}) — ${c.why}`));
    root.append(archive);
  }
};
