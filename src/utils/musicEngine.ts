import { MUSIC_TRACKS } from '../data/osData';
import type { MusicTrack } from '../types/os';

export interface MusicSnapshot {
  isPlaying: boolean;
  trackIndex: number;
  elapsedSec: number;
  track: MusicTrack;
}

type Listener = (snapshot: MusicSnapshot) => void;

class AmbientMusicEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private trackIndex = 0;
  private chordStep = 0;
  private elapsedSec = 0;
  private volumePercent = 72;
  private chordTimer: number | null = null;
  private tickTimer: number | null = null;
  private listeners = new Set<Listener>();

  public getTracks(): MusicTrack[] {
    return MUSIC_TRACKS;
  }

  public getSnapshot(): MusicSnapshot {
    return {
      isPlaying: this.isPlaying,
      trackIndex: this.trackIndex,
      elapsedSec: this.elapsedSec,
      track: MUSIC_TRACKS[this.trackIndex] ?? MUSIC_TRACKS[0],
    };
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  private ensureContext(): boolean {
    if (typeof window === 'undefined') return false;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 128;
        this.analyser.smoothingTimeConstant = 0.85;
        this.masterGain.gain.value = (this.volumePercent / 100) * 0.16;
        this.masterGain.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    } catch {
      return false;
    }
  }

  public setVolume(volumePercent: number): void {
    this.volumePercent = Math.max(0, Math.min(100, volumePercent));
    if (this.masterGain && this.ctx) {
      try {
        this.masterGain.gain.setTargetAtTime(
          (this.volumePercent / 100) * 0.16,
          this.ctx.currentTime,
          0.06
        );
      } catch {
        // ignore
      }
    }
  }

  private scheduleChord(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const track = MUSIC_TRACKS[this.trackIndex] ?? MUSIC_TRACKS[0];
    const beatMs = (60 / track.bpm) * 1000;
    const chordDurationSec = (beatMs * 4) / 1000;
    const now = this.ctx.currentTime;
    const chord = track.chords[this.chordStep % track.chords.length];
    const bassFreq = track.bass[this.chordStep % track.bass.length];

    try {
      // Lush ambient pad chord
      chord.forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const env = this.ctx.createGain();

        osc.type = idx % 2 === 0 ? track.waveform : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((idx - 1.5) * 4, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(950, now);
        filter.frequency.linearRampToValueAtTime(1400, now + chordDurationSec * 0.45);
        filter.frequency.linearRampToValueAtTime(750, now + chordDurationSec);

        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.22 / chord.length, now + 0.35);
        env.gain.exponentialRampToValueAtTime(0.0001, now + chordDurationSec + 0.3);

        osc.connect(filter);
        filter.connect(env);
        env.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + chordDurationSec + 0.35);
      });

      // Soft warm bass pulse
      const bassOsc = this.ctx.createOscillator();
      const bassEnv = this.ctx.createGain();
      bassOsc.type = 'sine';
      bassOsc.frequency.setValueAtTime(bassFreq, now);
      bassEnv.gain.setValueAtTime(0.0001, now);
      bassEnv.gain.exponentialRampToValueAtTime(0.26, now + 0.08);
      bassEnv.gain.exponentialRampToValueAtTime(0.0001, now + chordDurationSec * 0.9);
      bassOsc.connect(bassEnv);
      bassEnv.connect(this.masterGain);
      bassOsc.start(now);
      bassOsc.stop(now + chordDurationSec);

      // Gentle melodic pluck arpeggio
      chord.slice(0, 3).forEach((freq, i) => {
        if (!this.ctx || !this.masterGain) return;
        const start = now + i * (chordDurationSec / 3.4) + 0.25;
        const pluck = this.ctx.createOscillator();
        const pluckEnv = this.ctx.createGain();
        pluck.type = 'sine';
        pluck.frequency.setValueAtTime(freq * 2, start);
        pluckEnv.gain.setValueAtTime(0.0001, start);
        pluckEnv.gain.exponentialRampToValueAtTime(0.08, start + 0.03);
        pluckEnv.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
        pluck.connect(pluckEnv);
        pluckEnv.connect(this.masterGain);
        pluck.start(start);
        pluck.stop(start + 0.95);
      });
    } catch {
      // ignore audio scheduling issues
    }

    this.chordStep = (this.chordStep + 1) % track.chords.length;
    this.chordTimer = window.setTimeout(() => this.scheduleChord(), Math.round(chordDurationSec * 1000));
  }

  public play(): void {
    this.ensureContext();
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.emit();
    this.scheduleChord();
    this.tickTimer = window.setInterval(() => {
      const track = MUSIC_TRACKS[this.trackIndex] ?? MUSIC_TRACKS[0];
      this.elapsedSec += 1;
      if (this.elapsedSec >= track.durationSec) {
        this.nextTrack();
        return;
      }
      this.emit();
    }, 1000);
  }

  public pause(): void {
    this.isPlaying = false;
    if (this.chordTimer !== null) {
      window.clearTimeout(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.tickTimer !== null) {
      window.clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
    this.emit();
  }

  public toggle(): void {
    if (this.isPlaying) this.pause();
    else this.play();
  }

  public selectTrack(index: number, autoPlay = true): void {
    const safeIdx = ((index % MUSIC_TRACKS.length) + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    const wasPlaying = this.isPlaying;
    this.pause();
    this.trackIndex = safeIdx;
    this.chordStep = 0;
    this.elapsedSec = 0;
    this.emit();
    if (autoPlay || wasPlaying) {
      this.play();
    }
  }

  public nextTrack(): void {
    this.selectTrack(this.trackIndex + 1, this.isPlaying);
  }

  public prevTrack(): void {
    this.selectTrack(this.trackIndex - 1, this.isPlaying);
  }

  public getFrequencyData(target: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser || !this.isPlaying) {
      target.fill(0);
      return false;
    }
    this.analyser.getByteFrequencyData(target);
    return true;
  }
}

export const musicEngine = new AmbientMusicEngine();
