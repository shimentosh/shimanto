/**
 * Little UI sounds for the hero chat, synthesised with the Web Audio API (no files to load).
 * Browsers only let audio start after the visitor has interacted with the page, so nothing plays
 * until their first click, tap or key press; after that, sounds play unless they've muted them.
 */

let ctx: AudioContext | null = null;
let unlocked = false;

/** Call once on mount: the first real interaction anywhere on the page unlocks audio. */
export function armChatSound() {
  if (typeof window === 'undefined' || unlocked) return () => {};
  const unlock = () => {
    try {
      ctx ??= new AudioContext();
      void ctx.resume();
      unlocked = true;
    } catch {
      // No Web Audio: stay silent.
    }
    remove();
  };
  const events = ['pointerdown', 'keydown', 'touchstart'] as const;
  const remove = () => events.forEach((e) => window.removeEventListener(e, unlock));
  events.forEach((e) => window.addEventListener(e, unlock, { passive: true }));
  return remove;
}

function audio(): AudioContext | null {
  return unlocked && ctx && ctx.state === 'running' ? ctx : null;
}

/** One soft enveloped tone. */
function tone(
  a: AudioContext,
  {
    freq,
    at = 0,
    length = 0.18,
    volume = 0.08,
    type = 'sine' as OscillatorType,
    slideTo,
  }: {
    freq: number;
    at?: number;
    length?: number;
    volume?: number;
    type?: OscillatorType;
    slideTo?: number;
  },
) {
  const start = a.currentTime + at;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + length);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(a.destination);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

export type ChatSound = 'send' | 'step' | 'reply' | 'jackpot';

/** Plays a cue if audio is unlocked; otherwise does nothing. */
export function playChatSound(sound: ChatSound) {
  const a = audio();
  if (!a) return;
  switch (sound) {
    case 'send': // a soft bubble pop
      tone(a, { freq: 520, slideTo: 880, length: 0.12, volume: 0.07 });
      break;
    case 'step': // a quiet tick
      tone(a, { freq: 1500, length: 0.05, volume: 0.025, type: 'triangle' });
      break;
    case 'reply': // a bright three-note chime
      [1047, 1319, 1568].forEach((freq, i) =>
        tone(a, { freq, at: i * 0.07, length: 0.35, volume: 0.06, type: 'triangle' }),
      );
      break;
    case 'jackpot': {
      // Coins cascading out of a slot machine, then a rising sparkle.
      for (let i = 0; i < 14; i++) {
        const freq = [1976, 2349, 2637, 3136][i % 4]!;
        tone(a, { freq, at: i * 0.055, length: 0.12, volume: 0.045, type: 'square' });
        tone(a, { freq: freq * 1.5, at: i * 0.055 + 0.01, length: 0.08, volume: 0.02 });
      }
      [784, 988, 1175, 1568, 1976].forEach((freq, i) =>
        tone(a, { freq, at: 0.8 + i * 0.06, length: 0.5, volume: 0.05, type: 'triangle' }),
      );
      break;
    }
  }
}
