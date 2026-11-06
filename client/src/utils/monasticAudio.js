/**
 * Native Web Audio API Monastic Soundscape Synthesizer
 * Zero-dependency, lightweight, real-time soothing sound generator
 * Supports Tibetan Singing Bowls, Harmonic Drone Chants (108Hz/432Hz), and Himalayan Wind
 */

let audioCtx = null;
let masterGain = null;
let activeOscillators = [];
let ambientNoiseNode = null;
let isAudioRunning = false;
let currentMode = 'chant'; // 'chant' | 'bell' | 'wind'

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      masterGain.connect(audioCtx.destination);
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function startMonasticAudio(mode = 'chant', volume = 0.3) {
  const ctx = getAudioContext();
  if (!ctx) return false;

  stopMonasticAudio();
  currentMode = mode;

  if (masterGain) {
    masterGain.gain.setValueAtTime(volume, ctx.currentTime);
  }

  if (mode === 'chant') {
    // 108 Hz & 216 Hz & 432 Hz Sacred Tibetan Harmonic Drone
    const freqs = [108, 162, 216, 324, 432];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      // Gentle subtle vibrato (0.2 Hz)
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(0.15 + idx * 0.05, ctx.currentTime);
      lfoGain.gain.setValueAtTime(1.5, ctx.currentTime);
      lfo.connect(osc.frequency);
      lfo.start();
      activeOscillators.push(lfo);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, ctx.currentTime);

      const amp = 0.12 / (idx + 1);
      gain.gain.setValueAtTime(amp, ctx.currentTime);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);

      osc.start();
      activeOscillators.push(osc);
    });
  } else if (mode === 'bell') {
    // Periodic Tibetan Singing Bowl chime strike every 4.5 seconds
    const strikeBowl = () => {
      if (!isAudioRunning || currentMode !== 'bell') return;
      const bowlFreqs = [288, 576, 864, 1152];
      bowlFreqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq + (Math.random() * 2 - 1), ctx.currentTime);

        const decay = 3.5 + idx * 0.4;
        gain.gain.setValueAtTime(0.18 / (idx + 1), ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + decay);

        osc.connect(gain);
        gain.connect(masterGain);
        osc.start();
        osc.stop(ctx.currentTime + decay);
      });
    };

    strikeBowl();
    const intervalId = setInterval(strikeBowl, 4200);
    activeOscillators.push({ stop: () => clearInterval(intervalId) });
  } else if (mode === 'wind') {
    // Himalayan mountain wind pink noise
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320, ctx.currentTime);
    filter.Q.setValueAtTime(1.8, ctx.currentTime);

    // Subtle wind swell modulation
    const swellLfo = ctx.createOscillator();
    const swellGain = ctx.createGain();
    swellLfo.frequency.setValueAtTime(0.08, ctx.currentTime);
    swellGain.gain.setValueAtTime(180, ctx.currentTime);
    swellLfo.connect(filter.frequency);
    swellLfo.start();
    activeOscillators.push(swellLfo);

    whiteNoise.connect(filter);
    filter.connect(masterGain);
    whiteNoise.start();
    activeOscillators.push(whiteNoise);
  }

  isAudioRunning = true;
  return true;
}

export function stopMonasticAudio() {
  activeOscillators.forEach(osc => {
    try {
      if (typeof osc.stop === 'function') {
        osc.stop();
      }
      if (typeof osc.disconnect === 'function') {
        osc.disconnect();
      }
    } catch (e) {
      // ignore
    }
  });
  activeOscillators = [];
  isAudioRunning = false;
}

export function setMonasticVolume(vol) {
  if (masterGain && audioCtx) {
    masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, vol)), audioCtx.currentTime);
  }
}

export function isMonasticAudioActive() {
  return isAudioRunning;
}
