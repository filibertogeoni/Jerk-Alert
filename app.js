'use strict';

// Jerk Alert: watches the rate of change of acceleration (jerk, m/s³) from the
// phone's motion sensor and sounds an alarm when it spikes, e.g. when the phone
// is yanked out of a pocket.

const $ = (id) => document.getElementById(id);
const els = {
  langToggle: $('langToggle'),
  warnings: $('warnings'),
  motionReadout: $('motionReadout'),
  meterFill: $('meterFill'),
  meterThreshold: $('meterThreshold'),
  sensitivity: $('sensitivity'),
  sensitivityValue: $('sensitivityValue'),
  soundName: $('soundName'),
  soundFile: $('soundFile'),
  testSound: $('testSound'),
  resetSound: $('resetSound'),
  delay: $('delay'),
  armBtn: $('armBtn'),
  armedView: $('armedView'),
  armedStatus: $('armedStatus'),
  armedSub: $('armedSub'),
  disarmBtn: $('disarmBtn'),
  alarmView: $('alarmView'),
  stopBtn: $('stopBtn'),
};

// ---------- Language ----------
const STRINGS = {
  it: {
    language: 'Lingua',
    tagline: 'Rileva lo strattone. Ferma il cafone.',
    motion: 'Movimento',
    waiting: 'in attesa del sensore…',
    noSensor: 'nessun sensore',
    tapToEnable: 'tocca Attiva o Prova per abilitare',
    readout: '{j} m/s³ · picco {p}',
    sensitivity: 'Sensibilità',
    sensitivityValue: '{s} · scatta a {t} m/s³',
    sensitivityHint: 'Strattona il telefono come farebbe un borseggiatore: la barra deve superare la linea bianca. L\'uso normale deve restare sotto.',
    alarmSound: 'Suono d\'allarme',
    siren: 'Sirena integrata',
    chooseFile: 'Scegli dal dispositivo',
    test: 'Prova',
    stop: 'Ferma',
    useSiren: 'Usa la sirena',
    armingDelay: 'Ritardo di attivazione',
    none: 'Nessuno',
    delayHint: 'Il tempo per mettere il telefono in tasca prima che inizi il monitoraggio.',
    arm: 'Attiva',
    foot: 'Tieni questa pagina aperta mentre l\'allarme è attivo. Lo schermo resta acceso ma diventa nero; spegnerlo o cambiare app mette in pausa il monitoraggio. Alza il volume.',
    armed: 'Attivo',
    armingIn: 'Attivazione tra {n}…',
    pocket: 'Metti il telefono in tasca.',
    resumed: 'Il monitoraggio era in pausa mentre lo schermo era spento o l\'app in background. Ora è di nuovo attivo.',
    holdToDisarm: 'Tieni premuto per disattivare',
    stopAria: 'Ferma l\'allarme',
    warnNoData: 'Non arrivano dati di movimento. Questo dispositivo o browser non espone un sensore di movimento (i browser desktop di solito no).',
    warnDenied: 'Accesso al sensore di movimento negato. Consentilo per questo sito nelle impostazioni del browser, poi ricarica la pagina.',
    warnCantPlay: 'Questo file audio non può essere riprodotto su questo dispositivo. Verrà usata la sirena integrata.',
    warnBlocked: 'Il browser ha bloccato il suono. Tocca di nuovo Prova.',
    warnCantSave: 'Impossibile salvare il suono sul dispositivo: verrà usato finché non chiudi la pagina.',
    warnHttps: 'Questa pagina va aperta in HTTPS (o da localhost), altrimenti il browser blocca il sensore di movimento.',
    warnUnsupported: 'Questo browser non supporta i sensori di movimento.',
    warnNoWakeLock: 'Questo browser non può tenere lo schermo acceso. Imposta un tempo di spegnimento lungo, altrimenti il monitoraggio si ferma quando lo schermo si spegne.',
  },
  en: {
    language: 'Language',
    tagline: 'Detects the jerk. Stops the jerks.',
    motion: 'Motion',
    waiting: 'waiting for sensor…',
    noSensor: 'no sensor',
    tapToEnable: 'tap Arm or Test to enable',
    readout: '{j} m/s³ · peak {p}',
    sensitivity: 'Sensitivity',
    sensitivityValue: '{s} · triggers at {t} m/s³',
    sensitivityHint: 'Yank the phone the way a pickpocket would: the bar should cross the white line. Normal handling should stay below it.',
    alarmSound: 'Alarm sound',
    siren: 'Built-in siren',
    chooseFile: 'Choose from device',
    test: 'Test',
    stop: 'Stop',
    useSiren: 'Use siren',
    armingDelay: 'Arming delay',
    none: 'None',
    delayHint: 'Time to put the phone in your pocket before monitoring starts.',
    arm: 'Arm',
    foot: 'Keep this page open while armed. The screen stays on but goes black; turning it off or switching apps pauses monitoring. Turn the volume up.',
    armed: 'Armed',
    armingIn: 'Arming in {n}…',
    pocket: 'Put the phone in your pocket.',
    resumed: 'Monitoring was paused while the screen was off or the app was in the background. It is active again.',
    holdToDisarm: 'Hold to disarm',
    stopAria: 'Stop alarm',
    warnNoData: 'No motion data is arriving. This device or browser does not expose a motion sensor (desktop browsers usually don\'t).',
    warnDenied: 'Motion sensor access was denied. Allow it for this site in your browser settings, then reload.',
    warnCantPlay: 'That audio file can\'t be played on this device. Using the built-in siren instead.',
    warnBlocked: 'The browser blocked the sound. Tap Test again.',
    warnCantSave: 'Couldn\'t save the sound on this device; it will be used until you close the page.',
    warnHttps: 'This page must be opened over HTTPS (or localhost), otherwise the browser blocks the motion sensor.',
    warnUnsupported: 'This browser does not support motion sensors.',
    warnNoWakeLock: 'This browser can\'t keep the screen awake. Set a long screen timeout, or monitoring stops when the screen turns off.',
  },
};

let lang = STRINGS[localStorage.getItem('ja.lang')] ? localStorage.getItem('ja.lang') : 'it';

function t(key, vars) {
  const s = STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
  return vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '') : s;
}

// Sets an element's text by key and remembers the key, so switching language re-renders it.
function setText(el, key, vars) {
  el.dataset.i18n = key;
  if (vars) el.dataset.i18nVars = JSON.stringify(vars);
  else delete el.dataset.i18nVars;
  el.textContent = t(key, vars);
}

// Sets literal text (e.g. a file name) that must not be translated.
function setRawText(el, text) {
  delete el.dataset.i18n;
  delete el.dataset.i18nVars;
  el.textContent = text;
}

function applyLanguage() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n, el.dataset.i18nVars ? JSON.parse(el.dataset.i18nVars) : undefined);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });
  els.langToggle.querySelectorAll('button').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  });
  renderSensitivity();
}

function setLanguage(next) {
  if (!STRINGS[next] || next === lang) return;
  lang = next;
  localStorage.setItem('ja.lang', lang);
  applyLanguage();
}

// ---------- Tuning ----------
const THRESHOLD_LOW_SENS = 800; // m/s³ at sensitivity 1
const THRESHOLD_HIGH_SENS = 30; // m/s³ at sensitivity 10
const METER_MAX = 1500;         // m/s³ at the right end of the meter (log scale)
const LOWPASS_HZ = 8;           // smooths sensor noise before differentiating
const LOWPASS_RC = 1 / (2 * Math.PI * LOWPASS_HZ);
const HOLD_MS = 1500;           // hold time for "Hold to disarm"
const SETTLE_MS = 600;          // ignore motion right after arming/resuming

// ---------- Settings ----------
const settings = {
  sensitivity: clampInt(localStorage.getItem('ja.sensitivity'), 1, 10, 6),
  delay: clampInt(localStorage.getItem('ja.delay'), 0, 60, 5),
};

function clampInt(v, min, max, fallback) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

function threshold() {
  const k = (settings.sensitivity - 1) / 9;
  return THRESHOLD_LOW_SENS * Math.pow(THRESHOLD_HIGH_SENS / THRESHOLD_LOW_SENS, k);
}

function meterPos(j) {
  return Math.min(1, Math.log1p(Math.max(0, j)) / Math.log1p(METER_MAX));
}

// ---------- App state ----------
const state = { mode: 'idle' }; // idle | arming | armed | alarm
const timers = { countdown: null, vibrate: null, test: null };

function setMode(mode) {
  state.mode = mode;
  document.body.dataset.mode = mode;
  els.armedView.hidden = !(mode === 'arming' || mode === 'armed');
  els.alarmView.hidden = mode !== 'alarm';
}

const shownWarnings = new Set();
function warn(key) {
  if (shownWarnings.has(key)) return;
  shownWarnings.add(key);
  const div = document.createElement('div');
  div.className = 'warn';
  setText(div, key);
  els.warnings.appendChild(div);
}

// ---------- Motion sensing ----------
const motion = {
  listening: false,
  gotData: false,
  filtered: null,
  lastStamp: 0,
  jerk: 0,
  display: 0,
  peak: 0,
  peakAt: 0,
  ignoreUntil: 0,
};

function resetFilter() {
  motion.filtered = null;
  motion.lastStamp = 0;
  motion.ignoreUntil = performance.now() + SETTLE_MS;
}

function onMotion(e) {
  const a = e.accelerationIncludingGravity;
  if (!a || a.x == null || a.y == null || a.z == null) return;
  motion.gotData = true;

  // Sample interval in seconds. Spec says ms; some old browsers reported seconds.
  let dt = e.interval;
  if (!(dt > 0)) dt = motion.lastStamp ? (e.timeStamp - motion.lastStamp) / 1000 : 1 / 60;
  else if (dt > 1) dt /= 1000;
  motion.lastStamp = e.timeStamp;
  dt = Math.min(0.1, Math.max(0.004, dt));

  const prev = motion.filtered;
  if (!prev) {
    motion.filtered = { x: a.x, y: a.y, z: a.z };
    return;
  }

  // Low-pass the acceleration, then differentiate it to get jerk.
  const k = dt / (LOWPASS_RC + dt);
  const next = {
    x: prev.x + k * (a.x - prev.x),
    y: prev.y + k * (a.y - prev.y),
    z: prev.z + k * (a.z - prev.z),
  };
  motion.filtered = next;
  const jerk = Math.hypot(next.x - prev.x, next.y - prev.y, next.z - prev.z) / dt;
  motion.jerk = jerk;

  const now = performance.now();
  if (jerk > motion.peak || now - motion.peakAt > 3000) {
    motion.peak = jerk;
    motion.peakAt = now;
  }

  if (state.mode === 'armed' && now >= motion.ignoreUntil && jerk >= threshold()) {
    triggerAlarm();
  }
}

function startListening() {
  if (motion.listening) return;
  motion.listening = true;
  resetFilter();
  window.addEventListener('devicemotion', onMotion);
  setTimeout(() => {
    if (!motion.gotData) {
      warn('warnNoData');
      setText(els.motionReadout, 'noSensor');
    }
  }, 3000);
}

// Must be called synchronously from a tap: iOS only grants motion access inside a user gesture.
function requestMotionAccess() {
  if (typeof DeviceMotionEvent === 'undefined') return Promise.resolve(false);
  if (typeof DeviceMotionEvent.requestPermission === 'function') {
    return DeviceMotionEvent.requestPermission()
      .then((r) => r === 'granted')
      .catch(() => false);
  }
  return Promise.resolve(true);
}

function renderMeter() {
  motion.display = Math.max(motion.jerk, motion.display * 0.9);
  motion.jerk *= 0.5; // let the bar fall back if events stop
  if (state.mode === 'idle' && motion.gotData) {
    els.meterFill.style.width = `${meterPos(motion.display) * 100}%`;
    els.meterFill.classList.toggle('over', motion.display >= threshold());
    setText(els.motionReadout, 'readout', { j: Math.round(motion.display), p: Math.round(motion.peak) });
  }
  requestAnimationFrame(renderMeter);
}

function renderSensitivity() {
  els.sensitivity.value = settings.sensitivity;
  setText(els.sensitivityValue, 'sensitivityValue', { s: settings.sensitivity, t: Math.round(threshold()) });
  els.meterThreshold.style.left = `${meterPos(threshold()) * 100}%`;
}

// ---------- Audio ----------
const audio = new Audio();
audio.loop = true;
audio.preload = 'auto';
audio.setAttribute('playsinline', '');
let audioUnlocked = false;
let customUrl = null;
const sirenUrl = makeSirenUrl();

// Lets audio ignore the iOS silent switch where supported.
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}

// A 2-second up/down siren sweep as a WAV, so no audio file has to ship with the app.
function makeSirenUrl() {
  const rate = 22050;
  const n = rate * 2;
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const str = (off, s) => { for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE');
  str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  str(36, 'data'); v.setUint32(40, n * 2, true);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const time = i / rate;
    const sweep = time < 1 ? time : 2 - time;
    phase += (2 * Math.PI * (700 + 900 * sweep)) / rate;
    const s = Math.tanh(4 * Math.sin(phase)) * 0.9; // harsh, nearly square tone
    v.setInt16(44 + i * 2, Math.round(s * 32767), true);
  }
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

function setSource(url) {
  if (state.mode !== 'alarm') stopAudio();
  if (customUrl && customUrl !== url) URL.revokeObjectURL(customUrl);
  audio.src = url;
  audio.load();
}

function useSiren() {
  setSource(sirenUrl);
  customUrl = null;
  setText(els.soundName, 'siren');
  els.resetSound.hidden = true;
}

function useCustomSound(url, name) {
  setSource(url);
  customUrl = url;
  setRawText(els.soundName, name);
  els.resetSound.hidden = false;
}

// Browsers only allow sound started by a tap. Playing (muted) once during the
// Arm tap lets the same element play later when the sensor fires.
function unlockAudio() {
  if (audioUnlocked) return;
  audio.muted = true;
  const p = audio.play();
  if (!p) return;
  p.then(() => {
    audioUnlocked = true;
    if (state.mode !== 'alarm') {
      audio.pause();
      audio.currentTime = 0;
    }
    audio.muted = false;
  }).catch(() => { audio.muted = false; });
}

function playAudio() {
  audio.muted = false;
  audio.volume = 1;
  audio.currentTime = 0;
  return audio.play();
}

function stopAudio() {
  clearTimeout(timers.test);
  audio.pause();
  try { audio.currentTime = 0; } catch {}
}

audio.addEventListener('play', () => { if (!audio.muted) setText(els.testSound, 'stop'); });
audio.addEventListener('pause', () => { setText(els.testSound, 'test'); });
audio.addEventListener('error', () => {
  if (customUrl && audio.src === customUrl) {
    warn('warnCantPlay');
    idbDel('sound').catch(() => {});
    useSiren();
  }
});

// ---------- Saved sound (IndexedDB) ----------
function idbOpen() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('jerk-alert', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('kv');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
function idbTx(mode, fn) {
  return idbOpen().then((db) => new Promise((resolve, reject) => {
    const tx = db.transaction('kv', mode);
    const req = fn(tx.objectStore('kv'));
    tx.oncomplete = () => { db.close(); resolve(req.result); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  }));
}
const idbGet = (key) => idbTx('readonly', (s) => s.get(key));
const idbSet = (key, val) => idbTx('readwrite', (s) => s.put(val, key));
const idbDel = (key) => idbTx('readwrite', (s) => s.delete(key));

async function loadSavedSound() {
  try {
    const saved = await idbGet('sound');
    if (saved && saved.data) {
      const blob = new Blob([saved.data], { type: saved.type || 'audio/mpeg' });
      useCustomSound(URL.createObjectURL(blob), saved.name);
    }
  } catch {
    // Storage unavailable (e.g. private mode): keep the siren.
  }
}

// ---------- Screen wake lock ----------
let wakeLock = null;
async function acquireWakeLock() {
  if (!('wakeLock' in navigator) || wakeLock) return;
  try {
    wakeLock = await navigator.wakeLock.request('screen');
    wakeLock.addEventListener('release', () => { wakeLock = null; });
  } catch {
    // Denied (e.g. battery saver); the screen may turn off and pause monitoring.
  }
}
function releaseWakeLock() {
  if (wakeLock) wakeLock.release().catch(() => {});
  wakeLock = null;
}

// ---------- Arm / disarm / alarm ----------
async function arm() {
  if (state.mode !== 'idle') return;
  const access = requestMotionAccess(); // both of these must start inside the tap
  unlockAudio();
  if (!(await access)) {
    warn('warnDenied');
    return;
  }
  startListening();
  acquireWakeLock();
  setText(els.armedSub, 'pocket');

  clearInterval(timers.countdown);
  let left = settings.delay;
  if (left <= 0) return goArmed();
  setMode('arming');
  setText(els.armedStatus, 'armingIn', { n: left });
  timers.countdown = setInterval(() => {
    left -= 1;
    if (left <= 0) goArmed();
    else setText(els.armedStatus, 'armingIn', { n: left });
  }, 1000);
}

function goArmed() {
  clearInterval(timers.countdown);
  resetFilter();
  setMode('armed');
  setText(els.armedStatus, 'armed');
}

function disarm() {
  clearInterval(timers.countdown);
  setMode('idle');
  releaseWakeLock();
}

function triggerAlarm() {
  if (state.mode === 'alarm') return;
  setMode('alarm');
  playAudio().catch((err) => {
    // A custom file that fails to decode: fall back to the siren.
    if (err && err.name !== 'NotAllowedError' && customUrl) {
      useSiren();
      playAudio().catch(() => {});
    }
  });
  if (navigator.vibrate) {
    const buzz = () => navigator.vibrate([700, 200, 700, 200]);
    buzz();
    timers.vibrate = setInterval(buzz, 1800);
  }
}

function stopAlarm() {
  stopAudio();
  clearInterval(timers.vibrate);
  if (navigator.vibrate) navigator.vibrate(0);
  disarm();
}

// ---------- Hold-to-disarm ----------
let holdTimer = null;
function cancelHold() {
  clearTimeout(holdTimer);
  holdTimer = null;
  els.disarmBtn.classList.remove('holding');
}
els.disarmBtn.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  cancelHold();
  els.disarmBtn.classList.add('holding');
  holdTimer = setTimeout(() => { cancelHold(); disarm(); }, HOLD_MS);
});
['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => els.disarmBtn.addEventListener(ev, cancelHold));
document.documentElement.style.setProperty('--hold-ms', `${HOLD_MS}ms`);
document.addEventListener('contextmenu', (e) => { if (state.mode !== 'idle') e.preventDefault(); });

// ---------- UI wiring ----------
els.langToggle.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-lang]');
  if (btn) setLanguage(btn.dataset.lang);
});

els.armBtn.addEventListener('click', arm);
els.stopBtn.addEventListener('click', stopAlarm);

els.sensitivity.addEventListener('input', () => {
  settings.sensitivity = clampInt(els.sensitivity.value, 1, 10, 6);
  localStorage.setItem('ja.sensitivity', settings.sensitivity);
  renderSensitivity();
});

els.delay.value = String(settings.delay);
if (els.delay.value !== String(settings.delay)) els.delay.value = '5';
els.delay.addEventListener('change', () => {
  settings.delay = clampInt(els.delay.value, 0, 60, 5);
  localStorage.setItem('ja.delay', settings.delay);
});

els.testSound.addEventListener('click', () => {
  if (!audio.paused && !audio.muted) { stopAudio(); return; }
  playAudio().then(() => { audioUnlocked = true; }).catch(() => warn('warnBlocked'));
  clearTimeout(timers.test);
  timers.test = setTimeout(stopAudio, 4000);
  // A tap is also a chance to start the sensor where permission is needed.
  requestMotionAccess().then((ok) => { if (ok) startListening(); });
});

els.soundFile.addEventListener('change', async () => {
  const file = els.soundFile.files && els.soundFile.files[0];
  els.soundFile.value = '';
  if (!file) return;
  useCustomSound(URL.createObjectURL(file), file.name);
  try {
    await idbSet('sound', { name: file.name, type: file.type, data: await file.arrayBuffer() });
  } catch {
    warn('warnCantSave');
  }
});

els.resetSound.addEventListener('click', () => {
  useSiren();
  idbDel('sound').catch(() => {});
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  if (state.mode === 'armed' || state.mode === 'arming') {
    acquireWakeLock();
    resetFilter();
    setText(els.armedSub, 'resumed');
  }
});

// ---------- Startup ----------
function init() {
  setMode('idle');
  applyLanguage();
  useSiren();
  loadSavedSound();

  if (!window.isSecureContext) warn('warnHttps');
  if (typeof DeviceMotionEvent === 'undefined') {
    warn('warnUnsupported');
    setText(els.motionReadout, 'noSensor');
  } else if (typeof DeviceMotionEvent.requestPermission === 'function') {
    setText(els.motionReadout, 'tapToEnable');
  } else {
    startListening();
  }
  if (!('wakeLock' in navigator)) warn('warnNoWakeLock');

  requestAnimationFrame(renderMeter);

  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

init();
