// Web Audio API synthesizer for retro-fantasy card game sound effects
class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  public isEnabled: boolean = true;

  private initCtx() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        const limiter = this.ctx.createDynamicsCompressor();
        limiter.connect(this.ctx.destination);
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.8;
        this.master.connect(limiter);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Shared with the music engine so both use one AudioContext
  output(): { ctx: AudioContext; master: GainNode } | null {
    this.initCtx();
    return this.ctx && this.master ? { ctx: this.ctx, master: this.master } : null;
  }

  private tone(freq: number, endFreq: number, start: number, length: number, type: OscillatorType, volume: number) {
    if (!this.isEnabled) return;
    const out = this.output();
    if (!out) return;
    const t = out.ctx.currentTime + start;
    const osc = out.ctx.createOscillator();
    const gain = out.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(endFreq, t + length);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + length);
    osc.connect(gain);
    gain.connect(out.master);
    osc.start(t);
    osc.stop(t + length);
  }

  playWard() {
    this.tone(880, 440, 0, 0.3, 'triangle', 0.12);
    this.tone(1320, 660, 0.08, 0.3, 'sine', 0.1);
  }

  playUltimate() {
    this.tone(70, 40, 0, 0.9, 'sawtooth', 0.3);
    [262, 330, 392, 523, 659].forEach((f, i) => this.tone(f, f * 1.01, i * 0.07, 0.7, 'triangle', 0.14));
  }

  toggle(): boolean {
    this.isEnabled = !this.isEnabled;
    return this.isEnabled;
  }

  playDraw() {
    if (!this.isEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(700, this.ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(this.master!);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }

  playSummon() {
    if (!this.isEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(320, this.ctx.currentTime + 0.2);
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(this.master!);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.25);
  }

  playAttack() {
    if (!this.isEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(260, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.22, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(this.master!);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  playSpell() {
    if (!this.isEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(this.master!);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.25);
  }

  playArtifact() {
    if (!this.isEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, this.ctx.currentTime);
    osc.frequency.setValueAtTime(660, this.ctx.currentTime + 0.1);
    osc.frequency.setValueAtTime(880, this.ctx.currentTime + 0.2);
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(this.master!);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.35);
  }

  playCoin() {
    if (!this.isEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(987.77, this.ctx.currentTime); // B5
    osc.frequency.setValueAtTime(1318.51, this.ctx.currentTime + 0.08); // E6
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(this.master!);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.3);
  }

  playBuy() {
    if (!this.isEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    // Pleasant double chime
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);
      gain.gain.setValueAtTime(0.12, now + idx * 0.05);
      gain.gain.linearRampToValueAtTime(0, now + idx * 0.05 + 0.15);
      osc.connect(gain);
      gain.connect(this.master!);
      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.15);
    });
  }

  playHeal() {
    if (!this.isEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(350, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(700, this.ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(this.master!);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.35);
  }

  playVictory() {
    if (!this.isEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx!.currentTime + i * 0.12);
      gain.gain.setValueAtTime(0.2, this.ctx!.currentTime + i * 0.12);
      gain.gain.linearRampToValueAtTime(0, this.ctx!.currentTime + i * 0.12 + 0.35);
      osc.connect(gain);
      gain.connect(this.master!);
      osc.start(this.ctx!.currentTime + i * 0.12);
      osc.stop(this.ctx!.currentTime + i * 0.12 + 0.35);
    });
  }

  playDefeat() {
    if (!this.isEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    const notes = [300, 260, 220, 180];
    notes.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, this.ctx!.currentTime + i * 0.2);
      gain.gain.setValueAtTime(0.2, this.ctx!.currentTime + i * 0.2);
      gain.gain.linearRampToValueAtTime(0, this.ctx!.currentTime + i * 0.2 + 0.3);
      osc.connect(gain);
      gain.connect(this.master!);
      osc.start(this.ctx!.currentTime + i * 0.2);
      osc.stop(this.ctx!.currentTime + i * 0.2 + 0.3);
    });
  }

  playUpgrade() {
    if (!this.isEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    const now = this.ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(0.18, now + idx * 0.06);
      gain.gain.linearRampToValueAtTime(0, now + idx * 0.06 + 0.3);
      osc.connect(gain);
      gain.connect(this.master!);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.3);
    });
  }

  playCampfire() {
    if (!this.isEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.4);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.5);
    osc.connect(gain);
    gain.connect(this.master!);
    osc.start(now);
    osc.stop(now + 0.5);
  }
}

export const sound = new SoundEngine();
