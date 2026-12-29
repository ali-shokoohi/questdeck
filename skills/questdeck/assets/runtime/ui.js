const deck = JSON.parse(document.querySelector('#source').textContent);
const game = session(deck, () => localStorage);
const main = document.querySelector('main'), footer = document.querySelector('footer');
const fa = deck.lang === 'fa';
const t = (en, ir) => fa ? ir : en;
const number = n => n.toLocaleString(deck.lang);
let controller;

function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text != null) {
    if (fa && tag !== 'style' && typeof text === 'string') {
      for (const piece of text.split(/([A-Za-z0-9][A-Za-z0-9:._/@-]*(?: [A-Za-z0-9:._/@-]+)*)/g)) {
        if (/^[A-Za-z0-9]/.test(piece)) {
          const iso = document.createElement('bdi');
          iso.dir = 'ltr'; iso.textContent = piece; node.append(iso);
        } else node.append(piece);
      }
    } else node.textContent = text;
  }
  if (cls) node.className = cls;
  return node;
}

function render(focus = true) {
  controller?.abort();
  controller = new AbortController();
  const {signal} = controller;
  const {scene, history, epoch} = game;
  const choose = id => {
    if (!signal.aborted && game.choose(id, epoch)) render();
  };
  function button(label, fn, cls = 'utility') {
    const b = el('button', label, cls);
    b.addEventListener('click', event => {if (event.detail < 2) fn()}, {signal});
    return b;
  }
  const heading = el('h1',scene.title);
  heading.tabIndex = -1;
  main.replaceChildren(); footer.replaceChildren();
  if (game.preview) main.append(el('strong',t('Preview · unscored','پیش‌نمایش بدون امتیاز')));
  const feedback = el('div', null, 'feedback');
  feedback.setAttribute('role','status');
  main.append(heading, feedback);
  const last = history.at(-1);
  if (last?.why) feedback.append(el('strong',last.label), ' — ', el('span',last.why));
  if (scene.body) main.append(el('p', scene.body,'lead'));
  if (scene.image) {
    const img = el('img'); img.alt = scene.alt; img.src = scene.image; main.append(img);
  }
  if (scene.audio) {
    const audio = el('audio'); audio.controls = true; audio.src = scene.audio;
    signal.addEventListener('abort', () => audio.pause()); main.append(audio);
  }
  if (scene.hint) {
    const hint = el('details');
    hint.append(el('summary', t('Hint','راهنمایی')), el('p', scene.hint)); main.append(hint);
  }
  const root = el('div',null,'experiment'); main.append(root);
  const override = scene.view && views[scene.view]({root,scene,deck,history,signal,choose,el,number,button});
  const actions = el('div', null, 'actions');
  if (override !== true) for (const c of scene.choices || []) {
    const b = button(c.label, () => choose(c.id), 'choice');
    if (!game.available(c)) {b.disabled = true; b.append(t(' · Locked',' · قفل'))}
    actions.append(b);
  }
  if (game.complete && deck.scenes.some(s => s.choices?.some(c => c.points))) {
    main.append(el('strong',t('Score: ','امتیاز: ')+number(game.score),'score'));
  }
  if (game.complete) actions.append(button(t('Replay','بازی دوباره'), () => {game.reset(); render()},'choice'));
  main.append(actions);
  if (history.length) footer.append(button(t('Back','بازگشت'), () => {game.back(); render()}));
  if (override === true && !scene.end) footer.append(button(t('Retry','تلاش دوباره'), () => render()));
  footer.append(button(t('Reset','شروع از نو'), () => {game.reset(); render()}));
  if (deck.presenter) {
    if (game.preview) footer.append(button(t('Resume','ادامه'), () => {if (game.resume()) render()}));
    const select = el('select'); select.setAttribute('aria-label', t('Preview scene','پیش‌نمایش صحنه'));
    select.add(new Option(t('Preview…','پیش‌نمایش…'), ''));
    for (const s of deck.scenes) select.add(new Option(s.title, s.id));
    select.onchange = () => {if (game.jump(select.value)) render()}; footer.append(select);
  }
  const transfer = el('details'), box = el('textarea'), error = el('div');
  const label = t('Progress','ذخیره و بازیابی');
  error.setAttribute('role','alert');
  box.dir = 'ltr'; box.setAttribute('aria-label',label);
  box.value = game.preview ? '' : game.export();
  transfer.append(el('summary', label), el('p',t('Copy to save, or paste to resume.','برای ذخیره کپی کنید یا برای ادامه اینجا بچسبانید.')),box,
    button(t('Import','بازیابی'), () => {
      if (game.restore(box.value)) render();
      else error.textContent = t('Invalid progress','ذخیره معتبر نیست');
    }),error);
  footer.append(transfer);
  if (focus) {heading.focus({preventScroll:true}); window.scrollTo(0,0)}
}
render(false);
