// Turkey Run — all sound, synthesized live with WebAudio. No audio files, no network.
// One job: short, comic effects (gobble, jump chirp, pickup pling, stumble thud,
// farmer shout, escape fanfare, caught slide-whistle) plus a mute toggle.

export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.unlocked = false;
  }

  // The first user gesture unlocks audio; browsers block sound before that.
  unlock() {
    if (this.unlocked) return;
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
      this.unlocked = true;
    } catch {
      this.context = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freqStart, freqEnd, duration, type, volume, delay = 0) {
    if (!this.context || this.muted) return;
    try {
      const now = this.context.currentTime + delay;
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain).connect(this.context.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Sound is garnish: a failed note never stops the game.
    }
  }

  gobble() {
    // Three quick low honks: the turkey announcing itself.
    this.tone(320, 180, 0.09, 'square', 0.16, 0);
    this.tone(300, 160, 0.09, 'square', 0.16, 0.11);
    this.tone(340, 150, 0.14, 'square', 0.18, 0.22);
  }

  jump() {
    this.tone(420, 760, 0.16, 'sine', 0.14);
  }

  duck() {
    this.tone(300, 180, 0.1, 'triangle', 0.08);
  }

  pickup() {
    this.tone(880, 880, 0.07, 'sine', 0.14);
    this.tone(1320, 1320, 0.1, 'sine', 0.12, 0.06);
  }

  feather() {
    this.tone(660, 660, 0.08, 'sine', 0.14);
    this.tone(990, 990, 0.08, 'sine', 0.14, 0.07);
    this.tone(1320, 1760, 0.14, 'sine', 0.12, 0.14);
  }

  stumble() {
    this.tone(200, 60, 0.25, 'sawtooth', 0.2);
    this.tone(120, 50, 0.2, 'square', 0.12, 0.05);
  }

  farmerShout() {
    // "HEY! GET BACK HERE!" in two angry blasts.
    this.tone(180, 260, 0.12, 'sawtooth', 0.14);
    this.tone(220, 140, 0.16, 'sawtooth', 0.14, 0.13);
  }

  stageBell() {
    this.tone(523, 523, 0.12, 'triangle', 0.14);
    this.tone(784, 784, 0.18, 'triangle', 0.12, 0.1);
  }

  escapedFanfare() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => this.tone(n, n, 0.22, 'triangle', 0.16, i * 0.13));
    this.tone(1047, 1047, 0.4, 'triangle', 0.14, 0.55);
  }

  caughtSlide() {
    this.tone(600, 90, 0.7, 'sawtooth', 0.14);
    this.tone(300, 60, 0.5, 'square', 0.1, 0.1);
  }
}
