// Generative background music: a slow chord loop with a sparse melody, per mood
import { sound } from './sound';

export type Mood = 'menu' | 'map' | 'combat' | 'boss';

interface Score {
  beat: number;          // seconds per beat
  chords: number[][];    // semitones from A3
  melody: number[];      // scale the lead picks from
  density: number;       // chance of a melody note per beat
  drums: boolean;
}

const SCORES: Record<Mood, Score> = {
  menu: { beat: 0.75, chords: [[0, 3, 7], [-4, 0, 3], [-9, -5, -2], [-2, 2, 5]], melody: [12, 15, 19, 22, 24], density: 0.35, drums: false },
  map: { beat: 0.62, chords: [[0, 3, 7], [5, 8, 12], [3, 7, 10], [-2, 2, 5]], melody: [12, 14, 15, 19, 22], density: 0.45, drums: false },
  combat: { beat: 0.4, chords: [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-5, -1, 2]], melody: [12, 15, 17, 19, 20], density: 0.5, drums: true },
  boss: { beat: 0.32, chords: [[0, 3, 6], [1, 5, 8], [0, 3, 6], [-5, -1, 2]], melody: [12, 13, 18, 19, 24], density: 0.65, drums: true }
};

class MusicEngine {
  public isEnabled = true;
  private mood: Mood = 'menu';
  private timer: number | null = null;
  private nextBeat = 0;
  private beatCount = 0;

  setMood(mood: Mood) {
    if (mood !== this.mood) {
      this.mood = mood;
      this.beatCount = 0;
    }
  }

  // Browsers only allow audio after a user gesture, so call this from a click
  start() {
    if (this.timer === null) this.timer = window.setInterval(() => this.schedule(), 100);
  }

  toggle(): boolean {
    this.isEnabled = !this.isEnabled;
    return this.isEnabled;
  }

  private schedule() {
    if (!this.isEnabled || !sound.isEnabled || document.hidden) return;
    const out = sound.output();
    if (!out) return;
    const { ctx, master } = out;
    const score = SCORES[this.mood];
    if (this.nextBeat < ctx.currentTime) this.nextBeat = ctx.currentTime + 0.05;

    while (this.nextBeat < ctx.currentTime + 0.3) {
      const t = this.nextBeat;
      const inBar = this.beatCount % 4;
      const chord = score.chords[Math.floor(this.beatCount / 4) % score.chords.length];
      const note = (semi: number, length: number, type: OscillatorType, volume: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.value = 220 * Math.pow(2, semi / 12);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(volume, t + Math.min(0.08, length / 3));
        gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
        osc.connect(gain);
        gain.connect(master);
        osc.start(t);
        osc.stop(t + length);
      };

      if (inBar === 0) chord.forEach(n => note(n, score.beat * 4, 'sine', 0.035));
      if (inBar % 2 === 0) note(chord[0] - 12, score.beat * 1.6, 'triangle', 0.06);
      if (Math.random() < score.density) {
        note(score.melody[Math.floor(Math.random() * score.melody.length)], score.beat * 1.4, 'triangle', 0.028);
      }
      if (score.drums) note(inBar === 0 ? -36 : -31, 0.16, 'sine', inBar % 2 === 0 ? 0.16 : 0.07);

      this.nextBeat += score.beat;
      this.beatCount += 1;
    }
  }
}

export const music = new MusicEngine();
