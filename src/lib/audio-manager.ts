/**
 * Original Web Audio API Sound Interaction System for KALPANAFLIX.
 * Synthesizes crisp, cinematic micro-interactions locally with zero
 * copyrighted external audio recordings.
 *
 * Features:
 * - Master mute & master volume
 * - Per-category volume & enable toggles
 * - Autoplay restriction unlock on first pointer/keyboard gesture
 * - Anti-spam throttling & concurrent voice cap
 * - Persistent preferences in localStorage
 */

export type SoundCategory =
  | "ui"
  | "navigation"
  | "hover"
  | "modal"
  | "playback"
  | "notification"
  | "ambient";

export type SoundEvent =
  | "startup"
  | "click"
  | "nav"
  | "hover"
  | "menuOpen"
  | "menuClose"
  | "modalOpen"
  | "modalClose"
  | "profileSelect"
  | "contentSelect"
  | "transition"
  | "play"
  | "pause"
  | "notification"
  | "loading"
  | "error"
  | "success"
  | "listAdd"
  | "listRemove";

export interface AudioPreferences {
  muted: boolean;
  masterVolume: number; // 0 to 1
  categories: Record<SoundCategory, { enabled: boolean; volume: number }>;
}

const STORAGE_KEY = "kalpanaflix_audio_prefs_v1";

export const DEFAULT_AUDIO_PREFERENCES: AudioPreferences = {
  muted: false,
  masterVolume: 0.65,
  categories: {
    ui: { enabled: true, volume: 0.7 },
    navigation: { enabled: true, volume: 0.65 },
    hover: { enabled: true, volume: 0.32 },
    modal: { enabled: true, volume: 0.75 },
    playback: { enabled: true, volume: 0.8 },
    notification: { enabled: true, volume: 0.75 },
    ambient: { enabled: true, volume: 0.85 },
  },
};

const EVENT_CATEGORY: Record<SoundEvent, SoundCategory> = {
  startup: "ambient",
  click: "ui",
  nav: "navigation",
  hover: "hover",
  menuOpen: "modal",
  menuClose: "modal",
  modalOpen: "modal",
  modalClose: "modal",
  profileSelect: "ambient",
  contentSelect: "ui",
  transition: "navigation",
  play: "playback",
  pause: "playback",
  notification: "notification",
  loading: "ui",
  error: "notification",
  success: "notification",
  listAdd: "ui",
  listRemove: "ui",
};

const MIN_INTERVAL_MS: Partial<Record<SoundEvent, number>> = {
  hover: 120,
  click: 45,
  nav: 75,
  loading: 500,
  transition: 180,
};

type PrefListener = (prefs: AudioPreferences) => void;

class KalpanaflixAudioManager {
  private ctx: AudioContext | null = null;
  private prefs: AudioPreferences = DEFAULT_AUDIO_PREFERENCES;
  private lastPlayed = new Map<SoundEvent, number>();
  private activeVoices = 0;
  private readonly maxVoices = 6;
  private unlocked = false;
  private listeners = new Set<PrefListener>();
  private startupPlayed = false;
  private ambientStopper: (() => void) | null = null;
  private ambientGainNode: GainNode | null = null;
  private ambientVibe: string | null = null;

  constructor() {
    if (typeof window !== "undefined") {
      this.loadPreferences();
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {
        // Autoplay restriction — will unlock on next gesture
      });
    }
    return this.ctx;
  }

  public unlock() {
    if (this.unlocked) return;
    const ctx = this.ensureContext();
    if (ctx) {
      this.unlocked = true;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
    }
  }

  public isUnlocked() {
    return this.unlocked;
  }

  public loadPreferences(): AudioPreferences {
    if (typeof window === "undefined") return this.prefs;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AudioPreferences>;
        this.prefs = {
          muted:
            typeof parsed.muted === "boolean"
              ? parsed.muted
              : DEFAULT_AUDIO_PREFERENCES.muted,
          masterVolume:
            typeof parsed.masterVolume === "number"
              ? Math.max(0, Math.min(1, parsed.masterVolume))
              : DEFAULT_AUDIO_PREFERENCES.masterVolume,
          categories: {
            ...DEFAULT_AUDIO_PREFERENCES.categories,
            ...(parsed.categories ?? {}),
          },
        };
      }
    } catch {
      this.prefs = DEFAULT_AUDIO_PREFERENCES;
    }
    return this.prefs;
  }

  public getPreferences(): AudioPreferences {
    return {
      muted: this.prefs.muted,
      masterVolume: this.prefs.masterVolume,
      categories: {
        ui: { ...this.prefs.categories.ui },
        navigation: { ...this.prefs.categories.navigation },
        hover: { ...this.prefs.categories.hover },
        modal: { ...this.prefs.categories.modal },
        playback: { ...this.prefs.categories.playback },
        notification: { ...this.prefs.categories.notification },
        ambient: { ...this.prefs.categories.ambient },
      },
    };
  }

  public setPreferences(next: Partial<AudioPreferences>) {
    this.prefs = {
      ...this.prefs,
      ...next,
      categories: next.categories
        ? { ...this.prefs.categories, ...next.categories }
        : this.prefs.categories,
    };
    this.persist();
    this.emit();
  }

  public setMuted(muted: boolean) {
    this.prefs = { ...this.prefs, muted };
    this.persist();
    this.emit();
  }

  public toggleMute(): boolean {
    const next = !this.prefs.muted;
    this.setMuted(next);
    return next;
  }

  public setMasterVolume(volume: number) {
    this.prefs = {
      ...this.prefs,
      masterVolume: Math.max(0, Math.min(1, volume)),
    };
    this.persist();
    this.emit();
  }

  public setCategory(
    category: SoundCategory,
    patch: Partial<{ enabled: boolean; volume: number }>
  ) {
    this.prefs = {
      ...this.prefs,
      categories: {
        ...this.prefs.categories,
        [category]: {
          ...this.prefs.categories[category],
          ...patch,
        },
      },
    };
    this.persist();
    this.emit();
  }

  public resetPreferences() {
    this.prefs = DEFAULT_AUDIO_PREFERENCES;
    this.persist();
    this.emit();
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.prefs));
    } catch {
      // Ignore storage quota errors
    }
  }

  public subscribe(listener: PrefListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    const snapshot = this.getPreferences();
    this.listeners.forEach((fn) => fn(snapshot));
  }

  public playStartupOnce() {
    if (this.startupPlayed) return;
    this.startupPlayed = true;
    this.play("startup");
  }

  public play(event: SoundEvent, force = false) {
    if (typeof window === "undefined") return;
    const category = EVENT_CATEGORY[event];
    const catPrefs = this.prefs.categories[category];
    if (!force && (this.prefs.muted || !catPrefs.enabled)) return;
    const gainScalar = force
      ? Math.max(0.25, this.prefs.masterVolume * catPrefs.volume)
      : this.prefs.masterVolume * catPrefs.volume;
    if (gainScalar <= 0.001) return;

    const nowMs = performance.now();
    const minGap = MIN_INTERVAL_MS[event] ?? 35;
    const prev = this.lastPlayed.get(event) ?? 0;
    if (!force && nowMs - prev < minGap) return;
    if (!force && this.activeVoices >= this.maxVoices) return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    this.lastPlayed.set(event, nowMs);

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    // Dispatch synchronously inside user gesture so Web Audio unlocks & plays immediately
    this.dispatchEvent(ctx, event, gainScalar);
  }

  private dispatchEvent(
    ctx: AudioContext,
    event: SoundEvent,
    gainScalar: number
  ) {
    const t = ctx.currentTime;

    switch (event) {
      case "startup":
        this.synthStartup(ctx, t, gainScalar);
        break;
      case "click":
        this.synthTone(ctx, t, {
          type: "triangle",
          freqStart: 620,
          freqEnd: 290,
          duration: 0.065,
          gain: 0.28 * gainScalar,
        });
        break;
      case "nav":
        this.synthTone(ctx, t, {
          type: "triangle",
          freqStart: 580,
          freqEnd: 880,
          duration: 0.095,
          gain: 0.22 * gainScalar,
        });
        break;
      case "hover":
        this.synthTone(ctx, t, {
          type: "sine",
          freqStart: 480,
          freqEnd: 540,
          duration: 0.045,
          gain: 0.12 * gainScalar,
        });
        break;
      case "menuOpen":
        this.synthTone(ctx, t, {
          type: "triangle",
          freqStart: 320,
          freqEnd: 580,
          duration: 0.14,
          gain: 0.22 * gainScalar,
        });
        break;
      case "menuClose":
        this.synthTone(ctx, t, {
          type: "triangle",
          freqStart: 520,
          freqEnd: 280,
          duration: 0.12,
          gain: 0.2 * gainScalar,
        });
        break;
      case "modalOpen":
        this.synthChord(ctx, t, [220, 329.63, 440], 0.32, 0.14 * gainScalar);
        break;
      case "modalClose":
        this.synthTone(ctx, t, {
          type: "triangle",
          freqStart: 360,
          freqEnd: 180,
          duration: 0.18,
          gain: 0.2 * gainScalar,
        });
        break;
      case "profileSelect":
        this.synthProfileTudum(ctx, t, gainScalar);
        break;
      case "contentSelect":
        this.synthTone(ctx, t, {
          type: "triangle",
          freqStart: 440,
          freqEnd: 659.25,
          duration: 0.1,
          gain: 0.24 * gainScalar,
        });
        break;
      case "transition":
        this.synthNoiseSweep(ctx, t, 0.24, 1400, 360, 0.14 * gainScalar);
        break;
      case "play":
        this.synthSequence(ctx, t, [329.63, 493.88], 0.05, 0.22, 0.24 * gainScalar);
        break;
      case "pause":
        this.synthSequence(ctx, t, [440, 293.66], 0.05, 0.18, 0.22 * gainScalar);
        break;
      case "notification":
        this.synthSequence(ctx, t, [783.99, 1046.5], 0.08, 0.34, 0.22 * gainScalar);
        break;
      case "loading":
        this.synthTone(ctx, t, {
          type: "sine",
          freqStart: 300,
          freqEnd: 340,
          duration: 0.14,
          gain: 0.12 * gainScalar,
        });
        break;
      case "error":
        this.synthSequence(ctx, t, [220, 164.81], 0.09, 0.24, 0.26 * gainScalar);
        break;
      case "success":
        this.synthSequence(ctx, t, [523.25, 659.25, 783.99], 0.06, 0.26, 0.22 * gainScalar);
        break;
      case "listAdd":
        this.synthSequence(ctx, t, [440, 587.33], 0.045, 0.18, 0.22 * gainScalar);
        break;
      case "listRemove":
        this.synthSequence(ctx, t, [493.88, 349.23], 0.045, 0.16, 0.2 * gainScalar);
        break;
    }
  }

  private trackVoice(durationSec: number) {
    this.activeVoices += 1;
    window.setTimeout(() => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
    }, Math.ceil(durationSec * 1000) + 40);
  }

  private synthTone(
    ctx: AudioContext,
    t: number,
    opts: {
      type: OscillatorType;
      freqStart: number;
      freqEnd: number;
      duration: number;
      gain: number;
    }
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = opts.type;
    osc.frequency.setValueAtTime(opts.freqStart, t);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, opts.freqEnd),
      t + opts.duration
    );

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(opts.gain, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + opts.duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + opts.duration + 0.02);
    this.trackVoice(opts.duration);
  }

  private synthSequence(
    ctx: AudioContext,
    t: number,
    freqs: number[],
    stepSec: number,
    noteDur: number,
    peakGain: number
  ) {
    freqs.forEach((freq, i) => {
      const start = t + i * stepSec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peakGain, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + noteDur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + noteDur + 0.02);
    });
    this.trackVoice(freqs.length * stepSec + noteDur);
  }

  private synthChord(
    ctx: AudioContext,
    t: number,
    freqs: number[],
    duration: number,
    peakGain: number
  ) {
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, t);
    filter.connect(ctx.destination);

    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peakGain, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(g);
      g.connect(filter);
      osc.start(t);
      osc.stop(t + duration + 0.02);
    });
    this.trackVoice(duration);
  }

  /**
   * Original KALPANAFLIX "tu-dum" cinematic dual-impact profile chime:
   * two punchy harmonic drum hits blooming into a warm filtered chord swell
   * engineered to cut through clearly on both laptop speakers and headphones.
   */
  private synthProfileTudum(
    ctx: AudioContext,
    t: number,
    gainScalar: number
  ) {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-12, t);
    comp.ratio.setValueAtTime(4, t);
    comp.connect(ctx.destination);

    // Hit 1 ("tu") — punchy mid-bass + triangle overtone
    const hit1 = ctx.createOscillator();
    const hit1Over = ctx.createOscillator();
    const hit1Gain = ctx.createGain();
    hit1.type = "triangle";
    hit1.frequency.setValueAtTime(165, t);
    hit1.frequency.exponentialRampToValueAtTime(78, t + 0.16);
    hit1Over.type = "sine";
    hit1Over.frequency.setValueAtTime(330, t);
    hit1Over.frequency.exponentialRampToValueAtTime(156, t + 0.14);

    hit1Gain.gain.setValueAtTime(0.0001, t);
    hit1Gain.gain.linearRampToValueAtTime(0.55 * gainScalar, t + 0.01);
    hit1Gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);

    hit1.connect(hit1Gain);
    hit1Over.connect(hit1Gain);
    hit1Gain.connect(comp);
    hit1.start(t);
    hit1Over.start(t);
    hit1.stop(t + 0.24);
    hit1Over.stop(t + 0.24);

    // Hit 2 ("dum") + resonant cinema chord swell
    const t2 = t + 0.18;
    const hit2 = ctx.createOscillator();
    const hit2Over = ctx.createOscillator();
    const hit2Gain = ctx.createGain();
    hit2.type = "triangle";
    hit2.frequency.setValueAtTime(210, t2);
    hit2.frequency.exponentialRampToValueAtTime(92, t2 + 0.42);
    hit2Over.type = "sine";
    hit2Over.frequency.setValueAtTime(420, t2);
    hit2Over.frequency.exponentialRampToValueAtTime(184, t2 + 0.36);

    hit2Gain.gain.setValueAtTime(0.0001, t2);
    hit2Gain.gain.linearRampToValueAtTime(0.7 * gainScalar, t2 + 0.012);
    hit2Gain.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.85);

    hit2.connect(hit2Gain);
    hit2Over.connect(hit2Gain);
    hit2Gain.connect(comp);
    hit2.start(t2);
    hit2Over.start(t2);
    hit2.stop(t2 + 0.9);
    hit2Over.stop(t2 + 0.9);

    const swellMaster = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, t2);
    filter.frequency.exponentialRampToValueAtTime(2600, t2 + 0.28);
    filter.frequency.exponentialRampToValueAtTime(750, t2 + 1.45);

    swellMaster.gain.setValueAtTime(0.0001, t2);
    swellMaster.gain.linearRampToValueAtTime(0.32 * gainScalar, t2 + 0.05);
    swellMaster.gain.exponentialRampToValueAtTime(0.0001, t2 + 1.5);

    filter.connect(swellMaster);
    swellMaster.connect(comp);

    const chord = [130.81, 196.0, 261.63, 329.63, 392.0, 523.25];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i < 2 ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(freq, t2);
      g.gain.setValueAtTime(i < 2 ? 0.28 : 0.22, t2);
      osc.connect(g);
      g.connect(filter);
      osc.start(t2);
      osc.stop(t2 + 1.55);
    });

    this.trackVoice(1.75);
  }

  /**
   * Original KALPANAFLIX warm cinematic dual-chord swell (F#maj9 -> Dmaj7 feel)
   * — distinctly original composition, not Netflix's trademark sound.
   */
  private synthStartup(ctx: AudioContext, t: number, gainScalar: number) {
    const master = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(220, t);
    filter.frequency.exponentialRampToValueAtTime(2200, t + 0.65);
    filter.frequency.exponentialRampToValueAtTime(600, t + 1.85);
    master.gain.setValueAtTime(0.0001, t);
    master.gain.linearRampToValueAtTime(0.16 * gainScalar, t + 0.18);
    master.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);

    filter.connect(master);
    master.connect(ctx.destination);

    // Warm shimmer notes
    const notes = [146.83, 220.0, 277.18, 369.99, 440.0];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, t + i * 0.045);
      g.gain.setValueAtTime(i === 0 ? 0.65 : 0.28, t);
      osc.connect(g);
      g.connect(filter);
      osc.start(t + i * 0.045);
      osc.stop(t + 2.0);
    });
    this.trackVoice(2.0);
  }

  private synthNoiseSweep(
    ctx: AudioContext,
    t: number,
    duration: number,
    startFreq: number,
    endFreq: number,
    peakGain: number
  ) {
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.setValueAtTime(1.8, t);
    filter.frequency.setValueAtTime(startFreq, t);
    filter.frequency.exponentialRampToValueAtTime(endFreq, t + duration);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peakGain, t + duration * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    noise.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    noise.start(t);
    noise.stop(t + duration + 0.02);
    this.trackVoice(duration);
  }
  public startAmbientScore(
    volume = 0.6,
    vibe: "bollywood" | "bts" | "english-love" = "bollywood"
  ) {
    if (typeof window === "undefined") return;
    if (this.ambientStopper && this.ambientVibe === vibe) {
      this.updateAmbientScore(volume);
      return;
    }
    if (this.ambientStopper) {
      this.stopAmbientScore();
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    this.ambientVibe = vibe;
    const t = ctx.currentTime;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-14, t);
    comp.ratio.setValueAtTime(3, t);
    comp.connect(ctx.destination);

    const master = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(
      vibe === "bts" ? 2800 : vibe === "bollywood" ? 2200 : 1900,
      t
    );

    const targetGain = this.prefs.muted
      ? 0
      : Math.max(0, Math.min(1, volume)) * 0.42;
    master.gain.setValueAtTime(0.0001, t);
    master.gain.linearRampToValueAtTime(targetGain, t + 0.45);

    filter.connect(master);
    master.connect(comp);
    this.ambientGainNode = master;

    // Distinct chord progressions per curated soundtrack vibe
    const progressions: Record<string, number[][]> = {
      bollywood: [
        [146.83, 220.0, 293.66, 369.99], // Dmaj (warm romantic Bollywood lo-fi)
        [123.47, 185.0, 246.94, 293.66], // Bm7
        [98.0, 146.83, 196.0, 246.94],   // Gmaj
        [110.0, 164.81, 220.0, 277.18],  // A
      ],
      bts: [
        [164.81, 246.94, 329.63, 415.3], // Emaj7 (bright uplifting K-pop synth)
        [138.59, 207.65, 277.18, 329.63], // C#m7
        [110.0, 164.81, 220.0, 277.18],   // Amaj7
        [123.47, 185.0, 246.94, 311.13],  // B
      ],
      "english-love": [
        [130.81, 196.0, 261.63, 329.63], // Cmaj (acoustic love ballad feel)
        [196.0, 246.94, 293.66, 392.0],  // G
        [110.0, 164.81, 220.0, 261.63],  // Am7
        [174.61, 220.0, 261.63, 349.23], // Fmaj7
      ],
    };

    const chordProgression = progressions[vibe] || progressions.bollywood;
    const freqs = chordProgression[0];
    const oscs: OscillatorNode[] = freqs.map((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = vibe === "bts" ? (idx === 0 ? "triangle" : "sine") : idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(idx === 0 ? 0.42 : 0.24, t);
      osc.connect(g);
      g.connect(filter);
      osc.start(t);
      return osc;
    });

    let step = 0;
    const chordIntervalMs = vibe === "bts" ? 3200 : 4200;
    const intervalId = window.setInterval(() => {
      step = (step + 1) % chordProgression.length;
      const next = chordProgression[step];
      const now = ctx.currentTime;
      oscs.forEach((osc, i) => {
        osc.frequency.exponentialRampToValueAtTime(next[i], now + 0.95);
      });
    }, chordIntervalMs);

    // Subtle melodic pluck accent synced to vibe
    const pluckIntervalMs = vibe === "bts" ? 800 : vibe === "bollywood" ? 1050 : 1400;
    let pluckIdx = 0;
    const pluckId = window.setInterval(() => {
      if (this.prefs.muted) return;
      const now = ctx.currentTime;
      const chord = chordProgression[step];
      const note = chord[(pluckIdx % chord.length)] * 2;
      pluckIdx += 1;
      const pOsc = ctx.createOscillator();
      const pGain = ctx.createGain();
      pOsc.type = vibe === "bts" ? "triangle" : "sine";
      pOsc.frequency.setValueAtTime(note, now);
      pGain.gain.setValueAtTime(0.0001, now);
      pGain.gain.linearRampToValueAtTime(0.18, now + 0.02);
      pGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      pOsc.connect(pGain);
      pGain.connect(filter);
      pOsc.start(now);
      pOsc.stop(now + 0.6);
    }, pluckIntervalMs);

    this.ambientStopper = () => {
      window.clearInterval(intervalId);
      window.clearInterval(pluckId);
      const now = ctx.currentTime;
      try {
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(master.gain.value, now);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      } catch {
        // ignore
      }
      window.setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
            o.disconnect();
          } catch {
            // ignore
          }
        });
        filter.disconnect();
        master.disconnect();
        comp.disconnect();
      }, 280);
      this.ambientGainNode = null;
      this.ambientStopper = null;
      this.ambientVibe = null;
    };
  }

  public updateAmbientScore(volume: number) {
    if (!this.ctx || !this.ambientGainNode) return;
    const target = this.prefs.muted ? 0 : Math.max(0, Math.min(1, volume)) * 0.42;
    this.ambientGainNode.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
  }

  public stopAmbientScore() {
    if (this.ambientStopper) {
      this.ambientStopper();
    }
  }
}

export const audioManager = new KalpanaflixAudioManager();
