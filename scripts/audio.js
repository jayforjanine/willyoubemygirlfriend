/**
 * Gentle generative Web Audio music box + star chimes + celebration chord.
 * Supports an optional customAudioUrl from config.js if supplied.
 */
(function () {
  const PENTATONIC_FREQS = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

  // Gentle romantic music-box progression (warm Fmaj7 -> Dm7 -> Bbmaj7 -> Csus4/C)
  const LULLABY_SEQ = [
    [349.23, 523.25], [440.0], [523.25], [659.25], [587.33], [523.25],
    [293.66, 440.0], [349.23], [440.0], [587.33], [523.25], [440.0],
    [233.08, 466.16], [349.23], [466.16], [587.33], [523.25], [466.16],
    [261.63, 523.25], [392.0], [523.25], [659.25], [587.33], [523.25]
  ];

  let ctx = null;
  let masterGain = null;
  let customAudio = null;
  let timerId = null;
  let stepIndex = 0;
  let isPlaying = false;
  let listeners = [];

  function notify() {
    listeners.forEach((fn) => fn(isPlaying));
  }

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.24;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playBellNote(freq, duration, volume) {
    const audioCtx = ensureContext();
    if (!audioCtx || !masterGain) return;

    const now = audioCtx.currentTime;
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);

    // Subtle music-box shimmer overtone
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, now);

    const harmonicGain = audioCtx.createGain();
    harmonicGain.gain.setValueAtTime(0.18, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(noteGain);
    osc2.connect(harmonicGain);
    harmonicGain.connect(noteGain);
    noteGain.connect(masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  function tickLullaby() {
    if (!isPlaying) return;
    const chord = LULLABY_SEQ[stepIndex % LULLABY_SEQ.length];
    chord.forEach((freq, idx) => {
      playBellNote(freq, idx === 0 && chord.length > 1 ? 2.4 : 1.5, idx === 0 && chord.length > 1 ? 0.22 : 0.28);
    });
    stepIndex += 1;
  }

  function start() {
    const cfg = (window.LOVE_CONFIG && window.LOVE_CONFIG.music) || {};
    if (cfg.enabled === false) return;

    if (cfg.customAudioUrl) {
      if (!customAudio) {
        customAudio = new Audio(cfg.customAudioUrl);
        customAudio.loop = true;
        customAudio.volume = 0.45;
      }
      customAudio.play().then(() => {
        isPlaying = true;
        notify();
      }).catch(() => {});
      return;
    }

    if (isPlaying) return;
    ensureContext();
    isPlaying = true;
    tickLullaby();
    timerId = window.setInterval(tickLullaby, 620);
    notify();
  }

  function stop() {
    if (customAudio) {
      customAudio.pause();
    }
    if (timerId) {
      window.clearInterval(timerId);
      timerId = null;
    }
    isPlaying = false;
    notify();
  }

  function toggle() {
    if (isPlaying) {
      stop();
    } else {
      start();
    }
    return isPlaying;
  }

  function playStarChime(index) {
    const freq = PENTATONIC_FREQS[index % PENTATONIC_FREQS.length];
    playBellNote(freq, 1.4, 0.34);
  }

  function playSealChime() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      window.setTimeout(() => playBellNote(freq, 1.8, 0.26), i * 90);
    });
  }

  function playCelebrationChord() {
    const notes = [349.23, 440.0, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      window.setTimeout(() => playBellNote(freq, 2.6, 0.3), i * 75);
    });
  }

  function onChange(fn) {
    listeners.push(fn);
    fn(isPlaying);
  }

  window.LoveAudio = {
    start,
    stop,
    toggle,
    playStarChime,
    playSealChime,
    playCelebrationChord,
    onChange,
    isPlaying: () => isPlaying
  };
})();
