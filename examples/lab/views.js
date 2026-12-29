function model(schedule, guarded) {
  const rows=[], trace=[], phase={A:0,B:0};
  let conflict;
  for (const id of schedule) {
    if (phase[id]===2) continue;
    let result;
    if (!phase[id]) {
      phase[id]=rows.length ? 2 : 1;
      result=rows.length ? 'CHECK → taken · stop' : 'CHECK → available';
    } else {
      phase[id]=2;
      if (guarded && rows.length) {
        conflict=id; result='INSERT → no ID · 409 Conflict';
      } else {
        rows.push(id); result='INSERT → committed';
      }
    }
    trace.push(`${id}  ${result}`);
  }
  return {rows,trace,phase,conflict};
}

views.forecast = ({root,el}) => {
  root.append(el('p','DETERMINISTIC SIMULATION   /   READ COMMITTED'));
  const graphic = el('div');
  graphic.innerHTML = `<svg viewBox="0 0 720 146" role="img" aria-label="Requests A and B both see zero rows for nova">
    <g stroke="#2997ff" stroke-width="3" fill="none"><path d="M160 35 H330 L390 73 H490 M160 111 H330 L390 73"/><circle cx="390" cy="73" r="7" fill="#2997ff"/></g>
    <g fill="#272729" stroke="#ccc"><rect x="1" y="6" width="159" height="58" rx="8"/><rect x="1" y="82" width="159" height="58" rx="8"/><rect x="490" y="22" width="229" height="102" rx="8"/></g>
    <g fill="white" font-size="24"><text x="18" y="43">A · @nova</text><text x="18" y="119">B · @nova</text><text x="516" y="65">handles</text><text x="516" y="98" fill="#ccc">0 rows</text></g></svg>`;
  graphic.style.maxWidth='840px';root.append(graphic);
};

views.trace = ({scene,root,el,button,choose}) => {
  const guarded=scene.id==='guard';
  let schedule='';
  const style=el('style',`.bench{display:grid;grid-template-columns:3fr 2fr;gap:24px}.db{padding:17px;background:#272729;border-inline-start:4px solid #2997ff}.db p{margin:8px 0}.bench li{padding-block:5px}.bench button{min-width:145px}.bench h2{font:600 17px system-ui;margin-block-start:0}.timeline{line-height:1.55;padding-inline-start:32px}@media(max-width:834px){.bench{grid-template-columns:1fr;gap:12px}}`);
  const bench=el('div',null,'bench'), lane=el('div'), keys=el('div',null,'row');
  const log=el('ol',null,'timeline'), db=el('div',null,'db'), result=el('p');
  result.setAttribute('role','status');
  const action=scene.choices[0], next=button(action.label,()=>choose(action.id),'choice');
  const controls=['A','B'].map(id=>button(id,()=>{schedule+=id;draw()},'choice'));
  keys.append(...controls); lane.append(el('h2','01   /   Request timeline'),keys,log);
  bench.append(lane,db);root.append(style,bench,result,next);
  function draw() {
    const {phase,trace,rows,conflict}=model(schedule,guarded);
    controls.forEach((b,i)=>{
      const id='AB'[i];b.disabled=phase[id]===2;
      b.textContent=`${id} · ${['Check','Insert','Done'][phase[id]]}`;
    });
    log.replaceChildren(...trace.map(line=>el('li',line)));
    db.replaceChildren(el('h2',`02   /   handles · ${rows.length} ${rows.length===1?'row':'rows'}`),el('p',guarded?'UNIQUE(handle)':'No unique constraint'));
    if (!rows.length) db.append(el('p','∅  empty table'));
    rows.forEach((id,i)=>db.append(el('p',`0${i+1}   @nova   owner ${id}`)));
    const done=phase.A===2 && phase.B===2;
    next.hidden=!(guarded ? conflict : rows.length===2);
    result.textContent=done ? (next.hidden ? 'Serial schedule: the later check saw the committed row. Retry with overlapping checks.' :
      conflict ? `${conflict} lost the race. Return 409 and ask for another handle.` : 'Duplicate! Both transactions committed from a stale observation.') : trace.at(-1) || 'Choose the first request.';
    if(done && !next.hidden) next.focus({preventScroll:true});
  }
  draw();return true;
};
