"use client";

export type SoundCategory =
  | "correct"
  | "wrong"
  | "impatient"
  | "complete"
  | "bomb-tick"
  | "bomb-blast"
  | "lock-click"
  | "lock-open";

const SOUND_POOLS: Partial<Record<SoundCategory, string[]>> = {
  correct: [
    "/sounds/correct/wah-bete.mp3",
    "/sounds/correct/shabash.mp3",
    "/sounds/correct/7-crore.mp3",
  ],
  wrong: [
    "/sounds/wrong/faaah.mp3",
    "/sounds/wrong/khatam.mp3",
    "/sounds/wrong/bruh.mp3",
  ],
  impatient: ["/sounds/impatient/clock-tick.mp3"],
  "bomb-tick": ["/sounds/fx/bomb-tick.mp3"],
  "bomb-blast": ["/sounds/fx/bomb-blast.mp3"],
  "lock-click": ["/sounds/fx/lock-click.mp3"],
  "lock-open": ["/sounds/fx/lock-open.mp3"],
};

const MUTE_KEY = "rankflix_sound_muted";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private lastPlayed: Record<string, string> = {};
  private failedPaths = new Set<string>();

  constructor() {
    if (typeof window !== "undefined") {
      try {
        this.muted = window.localStorage.getItem(MUTE_KEY) === "true";
      } catch {
        this.muted = false;
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(MUTE_KEY, String(this.muted));
      } catch {
        // Ignore storage errors
      }
    }
    if (!this.muted) {
      this.unlock();
      this.playTick();
    }
    return this.muted;
  }

  public unlock(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playTick(): void {
    if (this.muted) return;
    const c = this.unlock();
    if (!c) return;
    const now = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(640, now);
    o.frequency.exponentialRampToValueAtTime(920, now + 0.045);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    o.connect(g);
    g.connect(c.destination);
    o.start(now);
    o.stop(now + 0.055);
  }

  public play(category: SoundCategory): void {
    if (this.muted || typeof window === "undefined") return;
    const pool = SOUND_POOLS[category];
    if (pool && pool.length > 0) {
      const available = pool.filter((p) => !this.failedPaths.has(p));
      if (available.length > 0) {
        const filtered =
          available.length > 1
            ? available.filter((p) => p !== this.lastPlayed[category])
            : available;
        const pick = filtered[Math.floor(Math.random() * filtered.length)];
        this.lastPlayed[category] = pick;
        const audio = new Audio(pick);
        audio.volume = 0.85;
        audio.play().catch(() => {
          this.failedPaths.add(pick);
          this.playSynth(category);
        });
        return;
      }
    }
    this.playSynth(category);
  }

  private playSynth(category: SoundCategory): void {
    const c = this.unlock();
    if (!c) return;
    const now = c.currentTime;

    if (category === "correct") {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        const o = c.createOscillator();
        const g = c.createGain();
        const st = now + i * 0.065;
        const d = i === 3 ? 0.28 : 0.09;
        o.type = i === 3 ? "triangle" : "sine";
        o.frequency.setValueAtTime(f, st);
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(0.18, st + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, st + d);
        o.connect(g);
        g.connect(c.destination);
        o.start(st);
        o.stop(st + d + 0.02);
      });
    } else if (category === "wrong") {
      const notes: [number, number, number, number][] = [
        [311.13, 293.66, 0, 0.14],
        [277.18, 261.63, 0.15, 0.14],
        [246.94, 155.56, 0.3, 0.36],
      ];
      notes.forEach(([f1, f2, off, d]) => {
        const o = c.createOscillator();
        const fl = c.createBiquadFilter();
        const g = c.createGain();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(f1, now + off);
        o.frequency.exponentialRampToValueAtTime(f2, now + off + d);
        fl.type = "lowpass";
        fl.frequency.setValueAtTime(950, now + off);
        fl.frequency.exponentialRampToValueAtTime(340, now + off + d);
        g.gain.setValueAtTime(0.001, now + off);
        g.gain.linearRampToValueAtTime(0.14, now + off + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + off + d);
        o.connect(fl);
        fl.connect(g);
        g.connect(c.destination);
        o.start(now + off);
        o.stop(now + off + d + 0.02);
      });
    } else if (category === "impatient") {
      [0, 0.16, 0.32].forEach((off, idx) => {
        const o = c.createOscillator();
        const g = c.createGain();
        const b = idx % 2 === 0 ? 440 : 340;
        o.type = "triangle";
        o.frequency.setValueAtTime(b, now + off);
        o.frequency.exponentialRampToValueAtTime(b * 0.45, now + off + 0.06);
        g.gain.setValueAtTime(0.15, now + off);
        g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.07);
        o.connect(g);
        g.connect(c.destination);
        o.start(now + off);
        o.stop(now + off + 0.08);
      });
    } else if (category === "bomb-tick") {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "square";
      o.frequency.setValueAtTime(980, now);
      o.frequency.exponentialRampToValueAtTime(420, now + 0.035);
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      o.connect(g);
      g.connect(c.destination);
      o.start(now);
      o.stop(now + 0.045);
    } else if (category === "bomb-blast") {
      const bufSize = Math.floor(c.sampleRate * 0.45);
      const buf = c.createBuffer(1, bufSize, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.28));
      }
      const noise = c.createBufferSource();
      noise.buffer = buf;
      const fl = c.createBiquadFilter();
      fl.type = "lowpass";
      fl.frequency.setValueAtTime(600, now);
      fl.frequency.exponentialRampToValueAtTime(80, now + 0.45);
      const g = c.createGain();
      g.gain.setValueAtTime(0.35, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      noise.connect(fl);
      fl.connect(g);
      g.connect(c.destination);
      noise.start(now);
    } else if (category === "lock-click") {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(1400, now);
      o.frequency.exponentialRampToValueAtTime(320, now + 0.03);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      o.connect(g);
      g.connect(c.destination);
      o.start(now);
      o.stop(now + 0.04);
    } else if (category === "lock-open") {
      [440, 554.37, 659.25, 880].forEach((f, i) => {
        const o = c.createOscillator();
        const g = c.createGain();
        const st = now + i * 0.07;
        o.type = "triangle";
        o.frequency.setValueAtTime(f, st);
        g.gain.setValueAtTime(0.16, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.22);
        o.connect(g);
        g.connect(c.destination);
        o.start(st);
        o.stop(st + 0.24);
      });
    } else if (category === "complete") {
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => {
        const o = c.createOscillator();
        const g = c.createGain();
        const st = now + i * 0.075;
        const d = i === 5 ? 0.42 : 0.12;
        o.type = "triangle";
        o.frequency.setValueAtTime(f, st);
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(0.16, st + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, st + d);
        o.connect(g);
        g.connect(c.destination);
        o.start(st);
        o.stop(st + d + 0.02);
      });
    }
  }
}

export const soundEngine = new SoundEngine();
