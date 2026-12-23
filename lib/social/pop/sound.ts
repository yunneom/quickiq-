import { POP, POP_SECONDS } from './render';

/**
 * The reel's own soundtrack, synthesised: a tick per second that rises
 * for the last three, then a two-note chime on the reveal. Instagram
 * lists muted reels among those it shows less, and the music library
 * lives in Supabase — this needs neither storage nor a licence.
 *
 * Returns a mono 16-bit WAV.
 */
export function popSoundWav(): Buffer {
  const rate = 44_100;
  const total = Math.round(rate * POP_SECONDS);
  const mix = new Float32Array(total);

  const note = (at: number, freq: number, length: number, gain: number, decay: number) => {
    const start = Math.round(at * rate);
    const n = Math.round(length * rate);
    for (let i = 0; i < n && start + i < total; i++) {
      const t = i / rate;
      const attack = Math.min(1, t / 0.004);
      mix[start + i] +=
        gain *
        attack *
        Math.exp(-t * decay) *
        (Math.sin(2 * Math.PI * freq * t) + 0.3 * Math.sin(4 * Math.PI * freq * t));
    }
  };

  // A soft pulse underneath keeps the gaps between ticks from being silent.
  for (let b = 0; b < POP.solveSeconds * 2; b++) note(b / 2, 82, 0.3, 0.22, 14);
  for (let s = 0; s < POP.solveSeconds; s++) {
    const last = s >= POP.solveSeconds - 3;
    note(s, last ? 1180 + (s - POP.solveSeconds + 3) * 160 : 880, 0.12, last ? 0.42 : 0.3, 38);
  }
  note(POP.solveSeconds, 784, 1.2, 0.36, 3.6);
  note(POP.solveSeconds + 0.13, 1175, 1.6, 0.4, 2.8);

  const wav = Buffer.alloc(44 + total * 2);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + total * 2, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); // PCM
  wav.writeUInt16LE(1, 22); // mono
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(total * 2, 40);
  for (let i = 0; i < total; i++) {
    wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mix[i] * 1.7)) * 32_000), 44 + i * 2);
  }
  return wav;
}
