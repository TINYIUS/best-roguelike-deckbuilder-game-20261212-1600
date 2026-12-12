// Juice: floating damage numbers, ember bursts and screen shake. Pure decoration —
// the rules never wait on it — but it is what makes a hit feel like a hit.

/** A number or word that rises from an element and fades. */
export function floatText(stage, anchor, text, kind = 'damage') {
  if (!anchor) return;
  const stageBox = stage.getBoundingClientRect();
  const box = anchor.getBoundingClientRect();
  const scale = stageBox.width / 1280;
  const el = document.createElement('div');
  el.className = `float-text float-${kind}`;
  el.textContent = text;
  el.style.left = `${(box.left - stageBox.left + box.width / 2) / scale}px`;
  el.style.top = `${(box.top - stageBox.top + box.height * 0.28) / scale}px`;
  stage.appendChild(el);
  if (!stage.classList.contains('shot-mode')) setTimeout(() => el.remove(), 1150);
}

/** A spray of embers from an element's centre. */
export function emberBurst(stage, anchor, count = 14) {
  if (!anchor) return;
  const stageBox = stage.getBoundingClientRect();
  const box = anchor.getBoundingClientRect();
  const scale = stageBox.width / 1280;
  const cx = (box.left - stageBox.left + box.width / 2) / scale;
  const cy = (box.top - stageBox.top + box.height / 2) / scale;
  for (let i = 0; i < count; i += 1) {
    const spark = document.createElement('div');
    spark.className = 'spark';
    const angle = Math.random() * Math.PI * 2;
    const distance = 40 + Math.random() * 110;
    spark.style.left = `${cx}px`;
    spark.style.top = `${cy}px`;
    spark.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
    spark.style.setProperty('--dy', `${Math.sin(angle) * distance - 46}px`);
    spark.style.animationDelay = `${Math.random() * 0.08}s`;
    stage.appendChild(spark);
    setTimeout(() => spark.remove(), 900);
  }
}

/** Shake the whole stage a little, or a lot for the big hits. */
export function shakeStage(stage, strength = 1) {
  stage.classList.remove('shake-small', 'shake-big');
  void stage.offsetWidth;
  stage.classList.add(strength > 1 ? 'shake-big' : 'shake-small');
  setTimeout(() => stage.classList.remove('shake-small', 'shake-big'), 420);
}

/** Flash an element white-hot for a beat when it takes a hit. */
export function flashHit(el) {
  if (!el) return;
  el.classList.remove('hit-flash');
  void el.offsetWidth;
  el.classList.add('hit-flash');
  setTimeout(() => el.classList.remove('hit-flash'), 380);
}

/** The slow rain of embers behind every screen. */
export function startEmberRain(stage) {
  const layer = document.createElement('div');
  layer.className = 'ember-rain';
  for (let i = 0; i < 42; i += 1) {
    const mote = document.createElement('span');
    mote.style.left = `${Math.random() * 100}%`;
    mote.style.animationDuration = `${7 + Math.random() * 9}s`;
    mote.style.animationDelay = `${-Math.random() * 14}s`;
    mote.style.width = mote.style.height = `${2 + Math.random() * 3.5}px`;
    layer.appendChild(mote);
  }
  stage.prepend(layer);
  return layer;
}
