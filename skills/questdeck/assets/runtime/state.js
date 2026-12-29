function session(deck) {
  const scenes = new Map(deck.scenes.map(s => [s.id, s]));
  let current = scenes.get(deck.entry);
  return {
    get scene() {return current},
    choose(id) {
      const c = current.choices?.find(x => x.id === id);
      if (!c) return false;
      current = scenes.get(c.to);
      return true;
    }
  };
}
