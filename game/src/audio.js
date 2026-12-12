// Sound, synthesized live with WebAudio: no audio files, nothing to load. A soft
// crackle under the climb, a thud for hits, a chime for treasure. Browsers only
// allow audio after a gesture, so the context wakes on the first click or key.

let context = null;
let master = null;
let muted = false;

export function wakeAudio() {
  if (context) {
    if (context.state === 'suspended') context.resume();
    return;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return;
  context = new AudioCtor();
  master = context.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(context.destination);
  startCrackle();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freqFrom, freqTo, seconds, type = 'sine', volume = 0.2, delay = 0) {
  if (!context) return;
  const start = context.currentTime + delay;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), start + seconds);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  osc.connect(gain).connect(master);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

function noise(seconds, filterFreq, volume = 0.16, delay = 0) {
  if (!context) return;
  const start = context.currentTime + delay;
  const length = Math.floor(context.sampleRate * seconds);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = context.createGain();
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(master);
  source.start(start);
}

/** The fire under everything: filtered noise pops, very quiet, forever. */
function startCrackle() {
  const pop = () => {
    if (!context) return;
    noise(0.03 + Math.random() * 0.05, 900 + Math.random() * 1600, 0.012 + Math.random() * 0.02);
    setTimeout(pop, 90 + Math.random() * 420);
  };
  pop();
}

/** Named sound effects for the game's moments. */
export function sfx(name) {
  if (!context || muted) return;
  switch (name) {
    case 'click': tone(660, 520, 0.07, 'triangle', 0.1); break;
    case 'play': noise(0.14, 2400, 0.1); tone(392, 587, 0.12, 'triangle', 0.08); break;
    case 'hit': noise(0.16, 700, 0.24); tone(150, 60, 0.18, 'sine', 0.26); break;
    case 'bigHit': noise(0.3, 500, 0.32); tone(110, 42, 0.34, 'sine', 0.34); break;
    case 'block': tone(880, 660, 0.1, 'square', 0.05); noise(0.08, 3200, 0.06); break;
    case 'hurt': tone(220, 110, 0.2, 'sawtooth', 0.12); noise(0.14, 600, 0.16); break;
    case 'heal': tone(523, 784, 0.22, 'sine', 0.12); tone(784, 1046, 0.26, 'sine', 0.09, 0.1); break;
    case 'draw': noise(0.09, 2800, 0.07); break;
    case 'coin': tone(1175, 1175, 0.08, 'square', 0.06); tone(1568, 1568, 0.14, 'square', 0.06, 0.07); break;
    case 'draft': tone(659, 659, 0.1, 'triangle', 0.1); tone(880, 880, 0.16, 'triangle', 0.1, 0.09); break;
    case 'turn': tone(440, 440, 0.09, 'triangle', 0.09); break;
    case 'death': noise(0.4, 420, 0.22); tone(196, 49, 0.45, 'sine', 0.2); break;
    case 'victory': [523, 659, 784, 1046].forEach((freq, i) => tone(freq, freq, 0.34, 'triangle', 0.14, i * 0.13)); break;
    case 'defeat': [392, 330, 262, 196].forEach((freq, i) => tone(freq, freq * 0.94, 0.4, 'triangle', 0.13, i * 0.17)); break;
    default: break;
  }
}
