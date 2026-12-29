if (typeof module !== 'undefined') module.exports.session = session;
function session(deck, storage) {
  const scenes = new Map(deck.scenes.map(s => [s.id, s]));
  const key = `questdeck:${deck.version}:${deck.id}`;
  let start = deck.entry, history = [], epoch = 0, preview = false;
  let checkpoint;
  const at = path => path.at(-1)?.to ?? start;
  const allowed = (c, path) => !c.requires || path.some(x => x.id === c.requires);
  function step(path, id) {
    const c = scenes.get(at(path)).choices?.find(x => x.id === id);
    if (!c || !allowed(c, path)) return null;
    const index = [start, ...path.map(x => x.to)].indexOf(c.to);
    return index < 0 ? [...path, c] : path.slice(0, index);
  }
  function commit(path) {
    history = path;
    epoch++;
    try {if (!preview) storage?.().setItem(key, api.export())} catch { /* memory only */ }
    return true;
  }
  const api = {
    get scene() {return scenes.get(at(history))},
    get history() {return history.slice()},
    get epoch() {return epoch},
    get preview() {return preview},
    get complete() {return !preview && !!api.scene.end},
    get score() {return preview ? 0 : history.reduce((n,c) => n+(c.points || 0), 0)},
    available(c) {return allowed(c, history)},
    choose(id, token = epoch) {
      const path = token === epoch && step(history, id);
      return !!path && commit(path);
    },
    back() {return history.length > 0 && commit(history.slice(0,-1))},
    reset() {preview = false; start = deck.entry; commit([])},
    jump(id) {
      if (!deck.presenter || !scenes.has(id)) return false;
      if (!preview) checkpoint = api.export();
      preview = true; start = id;
      return commit([]);
    },
    resume() {return preview && api.restore(checkpoint)},
    export() {return JSON.stringify({key, path:history.map(c => c.id)})},
    restore(text) {
      let saved;
      try { saved = JSON.parse(text) } catch {return false}
      if (saved?.key !== key || !Array.isArray(saved.path) || saved.path.length >= scenes.size) return false;
      const old = start;
      start = deck.entry;
      let path = [];
      for (const id of saved.path) {
        const next = step(path,id);
        if (!next || next.length <= path.length) {start = old; return false}
        path = next;
      }
      preview = false;
      commit(path);
      return true;
    }
  };
  try {if (storage) api.restore(storage().getItem(key))} catch { /* storage unavailable */ }
  return api;
}
