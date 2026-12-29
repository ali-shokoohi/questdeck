# Deck v1

One locale per file. Start with this JSON:

```json
{"version":1,"id":"ice-v1","lang":"en","theme":"paper","title":"Breaking point","entry":"guess","scenes":[
{"id":"guess","title":"Which melts first?","body":"Equal ice cubes in warm water and still air at the same temperature.","hint":"Think heat transfer.","choices":[{"id":"water","label":"Water","to":"end","points":1,"why":"Moving water typically supplies heat more effectively."},{"id":"air","label":"Air","to":"end","why":"Air transfers heat poorly. Try water."}]},
{"id":"end","title":"The medium matters","body":"Equal temperature need not mean equal heat flow.","end":true}]}
```

Use ASCII stable IDs (letters first, then letters, digits, hyphen or underscore; globally unique scene and choice IDs). `lang`: en/fa. `theme`: paper/console/atlas/editorial. Optional `presenter:true` enables unscored scene jumps. Each non-end has choices with target `to`; optional `why` feedback, integer `points` 0–100 and `requires` (a prior active choice ID). Provide unconditional exit routes; all scenes must be reachable and escapable. A cycle can return to a decision: re-answering replaces its previous result and drops everything downstream. Back undoes one transition; retry reopens the current experiment. Bump deck ID for incompatible edits. Optional scene `image` + `alt`, `audio`: relative local PNG/JPEG/WebP/SVG or MP3/WAV paths beside or below JSON. No markup in text.

Trusted extensions only: add `"view":"heat"` to guess and pass `--custom "$WORK/views.js"` to build. Example views.js:

```js
views.heat = ({root, signal, el}) => {
  const readout = el('output', 'One cube: 10 g');
  const double = el('button', 'Double the ice');
  double.addEventListener('click', () => {
    readout.textContent = 'Two cubes: 20 g. Twice the energy to melt both.';
    double.disabled = true;
  }, {signal});
  root.append(double, readout);
};
```

Build DOM with `el(tag,text,className)` and append under root. Also receives `scene`, `deck`, active `history` choice objects, `choose(id)`, `button(label,fn,className)` and `number(value)`. To replace default actions return `true` and provide accessible equivalents. Keep experiments transient; commit outcomes via choose only. Abort timers, listeners and animations on signal. Never evaluate imported code.

Returning to an ancestor immediately erases decisions from that scene onward. Every reachable non-ending state must also offer a forward exit (not just a return); validation caps exploration at 100,000 states. Progress stores accepted choices only. Preview never saves or scores; use Resume to return to the original path, Reset to clear.
