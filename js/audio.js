/**
 * UPSIConnect+ Web Audio Engine & Sound Synthesizer
 * Generates procedural study soundscapes, focus musical patterns (Lofi, Piano, Classical, Jazz),
 * and gamification sound effects natively using the Web Audio API.
 * 100% resilient - guaranteed to work offline without network dependencies.
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.ambientNodes = null;
    this.currentAmbientType = null;
    this.ambientGain = null;
    this.soundEnabled = true;
    this.ambientVolume = 0.5;

    // Procedural Music Synthesizer Engine
    this.synthMusicInterval = null;
    this.synthMusicGain = null;
    this.isSynthMusicPlaying = false;
    this.currentSynthGenre = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setSoundEnabled(enabled) {
    this.soundEnabled = enabled;
    if (!enabled) {
      this.stopAmbient();
      this.stopProceduralMusic();
    }
  }

  // --- UI & Gamification Sound Effects ---

  playClick() {
    if (!this.soundEnabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.04);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.04);
  }

  playCoinReward() {
    if (!this.soundEnabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Pleasant coin chime
    [987.77, 1318.51].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0.2, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.35);
    });
  }

  playXpGain() {
    if (!this.soundEnabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  playLevelUp() {
    if (!this.soundEnabled) return;
    this.init();
    if (!this.ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    const now = this.ctx.currentTime;

    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.1);

      gain.gain.setValueAtTime(0.25, now + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.4);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.4);
    });
  }

  playSuccess() {
    if (!this.soundEnabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.setValueAtTime(659.25, now + 0.1);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  playTimerEnd() {
    if (!this.soundEnabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const freqs = [528, 792, 1056]; // Tibetan healing bell frequencies
    freqs.forEach(f => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);

      gain.gain.setValueAtTime(0.35 / freqs.length, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 3.0);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 3.0);
    });
  }

  // --- Ambient Focus Soundscapes ---

  playAmbient(type) {
    if (this.currentAmbientType === type && this.ambientNodes) return;
    this.stopAmbient();
    if (!type || type === 'none') return;
    if (!this.soundEnabled) return;

    this.init();
    if (!this.ctx) return;

    this.currentAmbientType = type;
    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.setValueAtTime(this.ambientVolume * 0.4, this.ctx.currentTime);
    this.ambientGain.connect(this.ctx.destination);

    if (type === 'rain') {
      this._createRainAmbient();
    } else if (type === 'whitenoise') {
      this._createWhiteNoiseAmbient();
    } else if (type === 'binaural') {
      this._createBinauralAmbient();
    } else if (type === 'cafe') {
      this._createCafeAmbient();
    }
  }

  setAmbientVolume(vol) {
    this.ambientVolume = Math.max(0, Math.min(1, vol));
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setValueAtTime(this.ambientVolume * 0.4, this.ctx.currentTime);
    }
  }

  stopAmbient() {
    if (this.ambientNodes) {
      this.ambientNodes.forEach(node => {
        try {
          if (node.stop) node.stop();
          if (node.disconnect) node.disconnect();
        } catch (e) {}
      });
      this.ambientNodes = null;
    }
    this.currentAmbientType = null;
  }

  _createWhiteNoiseAmbient() {
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(750, this.ctx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(this.ambientGain);

    whiteNoise.start(0);
    this.ambientNodes = [whiteNoise, filter];
  }

  _createRainAmbient() {
    const bufferSize = this.ctx.sampleRate * 3;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = output[i];
      output[i] *= 3.5;
    }

    const rainSource = this.ctx.createBufferSource();
    rainSource.buffer = noiseBuffer;
    rainSource.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, this.ctx.currentTime);
    filter.Q.setValueAtTime(0.8, this.ctx.currentTime);

    rainSource.connect(filter);
    filter.connect(this.ambientGain);

    rainSource.start(0);
    this.ambientNodes = [rainSource, filter];
  }

  _createBinauralAmbient() {
    const merger = this.ctx.createChannelMerger(2);

    const oscL = this.ctx.createOscillator();
    oscL.type = 'sine';
    oscL.frequency.setValueAtTime(200, this.ctx.currentTime);

    const oscR = this.ctx.createOscillator();
    oscR.type = 'sine';
    oscR.frequency.setValueAtTime(210, this.ctx.currentTime); // 10Hz Alpha differential

    const gainL = this.ctx.createGain();
    gainL.gain.setValueAtTime(0.25, this.ctx.currentTime);
    const gainR = this.ctx.createGain();
    gainR.gain.setValueAtTime(0.25, this.ctx.currentTime);

    oscL.connect(gainL);
    gainL.connect(merger, 0, 0);

    oscR.connect(gainR);
    gainR.connect(merger, 0, 1);

    merger.connect(this.ambientGain);

    oscL.start(0);
    oscR.start(0);

    this.ambientNodes = [oscL, oscR, gainL, gainR, merger];
  }

  _createCafeAmbient() {
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(110, this.ctx.currentTime); // A2

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(164.81, this.ctx.currentTime); // E3

    osc1.connect(this.ambientGain);
    osc2.connect(this.ambientGain);

    osc1.start(0);
    osc2.start(0);

    this.ambientNodes = [osc1, osc2];
  }

  // --- Procedural Focus Music Synthesizer (Lofi, Piano, Classical, Jazz) ---

  playProceduralMusic(genre = 'lofi') {
    this.stopProceduralMusic();
    if (!this.soundEnabled) return;
    this.init();
    if (!this.ctx) return;

    this.isSynthMusicPlaying = true;
    this.currentSynthGenre = genre;

    this.synthMusicGain = this.ctx.createGain();
    this.synthMusicGain.gain.setValueAtTime(0.18, this.ctx.currentTime);
    this.synthMusicGain.connect(this.ctx.destination);

    // Chords definitions (frequencies in Hz)
    const chordSets = {
      lofi: [
        [261.63, 329.63, 392.00, 493.88], // Cmaj7
        [220.00, 261.63, 329.63, 392.00], // Am7
        [174.61, 220.00, 261.63, 329.63], // Fmaj7
        [196.00, 246.94, 293.66, 349.23]  // G7
      ],
      piano: [
        [261.63, 329.63, 392.00, 523.25], // C Major
        [220.00, 261.63, 329.63, 440.00], // A Minor
        [174.61, 220.00, 261.63, 349.23], // F Major
        [196.00, 246.94, 293.66, 392.00]  // G Major
      ],
      classical: [
        [261.63, 311.13, 392.00, 523.25], // C Minor
        [196.00, 246.94, 293.66, 392.00], // G Major
        [220.00, 261.63, 329.63, 440.00], // A Minor
        [164.81, 196.00, 246.94, 329.63]  // E Minor
      ],
      jazz: [
        [293.66, 349.23, 440.00, 523.25], // Dm7
        [196.00, 246.94, 293.66, 349.23], // G7
        [261.63, 329.63, 392.00, 493.88], // Cmaj7
        [220.00, 261.63, 329.63, 415.30]  // A7(b13)
      ]
    };

    const chords = chordSets[genre] || chordSets.lofi;
    let step = 0;

    const playChordStep = () => {
      if (!this.isSynthMusicPlaying || !this.ctx) return;
      const currentChord = chords[step % chords.length];
      const now = this.ctx.currentTime;

      currentChord.forEach((freq, noteIdx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = genre === 'piano' ? 'triangle' : genre === 'jazz' ? 'sine' : 'sine';
        osc.frequency.setValueAtTime(freq, now + noteIdx * 0.08);

        const duration = 2.4;
        gain.gain.setValueAtTime(0.08, now + noteIdx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + noteIdx * 0.08 + duration);

        osc.connect(gain);
        gain.connect(this.synthMusicGain);

        osc.start(now + noteIdx * 0.08);
        osc.stop(now + noteIdx * 0.08 + duration);
      });

      step++;
    };

    playChordStep();
    this.synthMusicInterval = setInterval(playChordStep, 2600);
  }

  stopProceduralMusic() {
    if (this.synthMusicInterval) {
      clearInterval(this.synthMusicInterval);
      this.synthMusicInterval = null;
    }
    this.isSynthMusicPlaying = false;
    this.currentSynthGenre = null;
  }
}

export const sound = new SoundEngine();

// Automatic Web Audio API unlock for iOS Safari & iPadOS
if (typeof window !== 'undefined') {
  const unlockAudio = () => {
    sound.init();
    ['click', 'touchstart', 'touchend'].forEach((evt) => {
      window.removeEventListener(evt, unlockAudio, { capture: true });
    });
  };
  ['click', 'touchstart', 'touchend'].forEach((evt) => {
    window.addEventListener(evt, unlockAudio, { capture: true, passive: true });
  });
}
