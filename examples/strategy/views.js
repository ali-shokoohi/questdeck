function model([reach, reliability, support]) {
  const left=100-reach-reliability-support;
  if (left<0 || [reach,reliability,support].some(x=>!Number.isFinite(x)||x<0||x%5)) throw Error('Invalid budget');
  const adopt=20+.6*reach+.2*support, retain=20+.5*reliability+.4*support;
  return {left,adopt,retain,floor:Math.min(adopt,retain)};
}

views.portfolio = ({root,scene,choose,button,el}) => {
  const plans=[[40,35,25],[25,45,30]], labels=['Reach','Reliability','Support'];
  root.append(el('style',`.folios{display:grid;grid-template-columns:1fr 1fr;gap:6vw;font-variant-numeric:tabular-nums}.folios h2{font-size:28px;margin:0}.line{display:grid;grid-template-columns:1fr 44px 52px 44px;align-items:center;border-block-end:1px solid #ccc;padding:5px 0}.line button{padding:0;border-radius:50%;font-size:22px}.line output{text-align:center;font-size:20px}.band{display:flex;height:16px;gap:2px;margin-block:12px}.band div{transition:width .24s}.figures{display:flex;gap:32px}.figures strong{font:32px Georgia;display:block}.ruling{border-block:2px solid;padding:17px 0;margin-block:24px 12px}.decide{display:flex;gap:12px;flex-wrap:wrap}@media(max-width:834px){.folios{grid-template-columns:1fr;gap:24px}.figures{gap:17px}}`));
  const folios=el('div',null,'folios'), verdict=el('p',null,'ruling'), decide=el('div',null,'decide');
  verdict.setAttribute('role','status');
  const decisions=scene.choices.map(c=>button(c.label,()=>choose(c.id),'choice'));
  decide.append(...decisions);
  const updates=plans.map((plan,index)=>{
    const letter='AB'[index], section=el('section'), title=el('h2'), band=el('div',null,'band'), figures=el('div',null,'figures');
    section.append(title,band);folios.append(section);
    const lines=labels.map((label,i)=>{
      const row=el('div',null,'line'), units=el('output'), bar=el('div');
      bar.style.background=['#0066cc','#1d1d1f','#ccc'][i];band.append(bar);
      function control(delta) {
        const b=button(delta<0?'−':'+',()=>{plan[i]+=delta;draw()});
        b.setAttribute('aria-label',`${delta<0?'Reduce':'Increase'} ${letter} ${label}`);
        return b;
      }
      const minus=control(-5), plus=control(5);
      row.append(el('span',label),minus,units,plus);section.append(row);
      return left=>{
        units.value=plan[i]; minus.disabled=!plan[i];plus.disabled=!left;
        bar.style.width=`calc(${plan[i]}% - 2px)`;
      };
    });
    section.append(figures);
    return ({left,adopt,retain})=>{
      title.textContent=`Plan ${letter}   /   ${left} left`;
      lines.forEach(fn=>fn(left));figures.replaceChildren();
      for(const [label,value] of [['Adoption',adopt],['Retention',retain]]) {
        const figure=el('div',label);figure.append(el('strong',value));figures.append(figure);
      }
    };
  });
  function draw(){
    const [a,b]=plans.map(model);updates[0](a);updates[1](b);
    const pending=a.left+b.left;
    const comparison=a.floor===b.floor?'Tie':`Plan ${a.floor>b.floor?'A':'B'} leads`;
    verdict.textContent=pending ? `Allocate the remaining ${pending} units across the two plans before deciding.` :
      `${comparison} on the weaker customer outcome (A: ${a.floor}, B: ${b.floor}). ${a.adopt>b.adopt?'A wins more first visits.':a.adopt<b.adopt?'B wins more first visits.':'First visits match.'} ${a.retain>b.retain?'A keeps more customers.':a.retain<b.retain?'B keeps more customers.':'Return visits match.'}`;
    decisions.forEach(b=>b.disabled=!!pending);
  }
  const method=el('details');
  method.append(el('summary','How the fictional indices work'),el('p','Adoption = 20 + 0.6 × Reach + 0.2 × Support. Retention = 20 + 0.5 × Reliability + 0.4 × Support. We compare the lower of each pair. Constant returns, independent channels and a single quarter are simplifying assumptions. Index points, not percentages or predictions.'));
  root.append(folios,verdict,method,el('h2','Which priority will guide your decision?'),decide);
  draw();return true;
};
