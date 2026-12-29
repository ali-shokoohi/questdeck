const deck = JSON.parse(document.querySelector('#source').textContent);
const game = session(deck);
const main = document.querySelector('main');
function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function render() {
  const s = game.scene;
  main.replaceChildren(el('h1', s.title));
  for (const c of s.choices || []) {
    const button = el('button', c.label);
    button.onclick = () => {if (game.choose(c.id)) render()};
    main.append(button);
  }
}
render();
