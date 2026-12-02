// Focus sound engine: synthesized ambience/music and streamed Quran recitation.
export type SoundKind = "noise" | "music" | "quran";
export interface SoundDef { id: string; kind: SoundKind; label: string; ar: string; emoji: string; reciter?: string; surah?: string }

export const AMBIENCE: SoundDef[] = [
  { id: "rain", kind: "noise", label: "Rain", ar: "مطر", emoji: "🌧️" },
  { id: "storm", kind: "noise", label: "Thunderstorm", ar: "عاصفة", emoji: "⛈️" },
  { id: "ocean", kind: "noise", label: "Ocean waves", ar: "أمواج", emoji: "🌊" },
  { id: "wind", kind: "noise", label: "Wind", ar: "رياح", emoji: "🍃" },
  { id: "fire", kind: "noise", label: "Fireplace", ar: "مدفأة", emoji: "🔥" },
  { id: "cafe", kind: "noise", label: "Café", ar: "مقهى", emoji: "☕" },
  { id: "brown", kind: "noise", label: "Brown noise", ar: "ضجيج بني", emoji: "🟤" },
  { id: "pink", kind: "noise", label: "Pink noise", ar: "ضجيج وردي", emoji: "🌸" },
  { id: "white", kind: "noise", label: "White noise", ar: "ضجيج أبيض", emoji: "⚪" },
];
export const MUSIC: SoundDef[] = [
  { id: "lofi", kind: "music", label: "Lo-fi chords", ar: "لوفاي", emoji: "🎧" },
  { id: "piano", kind: "music", label: "Calm piano", ar: "بيانو هادئ", emoji: "🎹" },
  { id: "space", kind: "music", label: "Deep space pad", ar: "فضاء", emoji: "🌌" },
  { id: "alpha", kind: "music", label: "Alpha focus (10 Hz)", ar: "تركيز ألفا", emoji: "🧠" },
  { id: "gamma", kind: "music", label: "Gamma focus (40 Hz)", ar: "تركيز غاما", emoji: "⚡" },
];
export const RECITERS = [
  { id: "afs", server: "server8", label: "Mishary Alafasy", ar: "مشاري العفاسي" },
  { id: "basit", server: "server7", label: "Abdul Basit", ar: "عبد الباسط" },
  { id: "sds", server: "server11", label: "Abdulrahman Al-Sudais", ar: "عبد الرحمن السديس" },
  { id: "maher", server: "server12", label: "Maher Al-Muaiqly", ar: "ماهر المعيقلي" },
];
export const SURAHS = [
  ["001", "الفاتحة"], ["002", "البقرة"], ["012", "يوسف"], ["018", "الكهف"], ["019", "مريم"], ["036", "يس"],
  ["055", "الرحمن"], ["056", "الواقعة"], ["067", "الملك"], ["078", "النبأ"],
] as const;
export const quranUrl = (reciter: string, surah: string) => {
  const r = RECITERS.find((x) => x.id === reciter) ?? RECITERS[0]!;
  return `https://${r.server}.mp3quran.net/${r.id}/${surah}.mp3`;
};

let ctx: AudioContext | null = null;
let stopFn: (() => void) | null = null;
let master: GainNode | null = null;
let el: HTMLAudioElement | null = null;
let vol = 0.6;

export function setVolume(v: number) { vol = v; if (master) master.gain.value = v * 0.5; if (el) el.volume = v; }
export function stopSound() { stopFn?.(); stopFn = null; if (el) { el.pause(); el.src = ""; el = null; } if (ctx) { void ctx.close(); ctx = null; master = null; } }

export function playQuran(reciter: string, surah: string, onError?: () => void) {
  stopSound();
  el = new Audio(quranUrl(reciter, surah)); el.loop = true; el.volume = vol;
  el.onerror = () => onError?.();
  void el.play().catch(() => onError?.());
}

function noiseBuffer(c: AudioContext, id: string) {
  const len = c.sampleRate * 4, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  let b = 0, p0 = 0, p1 = 0, p2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1, t = i / c.sampleRate;
    if (id === "white") d[i] = w * 0.3;
    else if (id === "pink" || id === "wind") { p0 = 0.997 * p0 + w * 0.029; p1 = 0.985 * p1 + w * 0.032; p2 = 0.95 * p2 + w * 0.048; d[i] = (p0 + p1 + p2) * (id === "wind" ? 0.9 * (0.5 + 0.5 * Math.sin(t * Math.PI / 2)) : 0.9); }
    else if (id === "ocean") { b = (b + 0.02 * w) / 1.02; d[i] = b * 4 * (0.35 + 0.65 * Math.sin(t * Math.PI / 4) ** 2); }
    else if (id === "fire") { b = (b + 0.02 * w) / 1.02; d[i] = b * 2.5 + (Math.random() < 0.0008 ? w * 0.9 : 0); }
    else if (id === "rain" || id === "storm") d[i] = w * 0.32 * (Math.random() < 0.003 ? 2.5 : 1);
    else if (id === "cafe") { b = (b + 0.05 * w) / 1.05; d[i] = b * 2 + (Math.random() < 0.0004 ? w * 0.6 : 0); }
    else { b = (b + 0.02 * w) / 1.02; d[i] = b * 3.5; }
  }
  return buf;
}

const NOTE = (n: number) => 440 * 2 ** ((n - 69) / 12);
const PROG = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]]; // Am7 Fmaj7 Cmaj7 G7

export function playSynth(id: string) {
  stopSound();
  const c = new AudioContext(); ctx = c;
  master = c.createGain(); master.gain.value = vol * 0.5; master.connect(c.destination);
  const out = master;
  if (AMBIENCE.some((a) => a.id === id)) {
    const src = c.createBufferSource(); src.buffer = noiseBuffer(c, id); src.loop = true;
    const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = ["rain", "storm", "white", "pink"].includes(id) ? 3000 : id === "wind" ? 700 : 1000;
    src.connect(f).connect(out); src.start();
    let thunder: number | undefined;
    if (id === "storm") thunder = window.setInterval(() => {
      if (Math.random() > 0.35) return;
      const s = c.createBufferSource(); s.buffer = noiseBuffer(c, "brown"); const g = c.createGain(); const lf = c.createBiquadFilter(); lf.type = "lowpass"; lf.frequency.value = 180;
      g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(1.6, c.currentTime + 0.3); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 3.5);
      s.connect(lf).connect(g).connect(out); s.start(); s.stop(c.currentTime + 3.6);
    }, 5000);
    stopFn = () => clearInterval(thunder);
    return;
  }
  if (id === "alpha" || id === "gamma") {
    const beat = id === "alpha" ? 10 : 40;
    [200, 200 + beat].forEach((fq, i) => { const o = c.createOscillator(); o.frequency.value = fq; const p = c.createStereoPanner(); p.pan.value = i ? 1 : -1; const g = c.createGain(); g.gain.value = 0.35; o.connect(g).connect(p).connect(out); o.start(); });
    return;
  }
  // Generative music: schedule a gentle chord loop.
  const verb = c.createBiquadFilter(); verb.type = "lowpass"; verb.frequency.value = id === "space" ? 900 : 2200; verb.connect(out);
  let step = 0;
  const tone = (freq: number, at: number, dur: number, gain: number, type: OscillatorType) => {
    const o = c.createOscillator(); o.type = type; o.frequency.value = freq; const g = c.createGain();
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + (id === "space" ? 1.5 : 0.02)); g.gain.exponentialRampToValueAtTime(0.001, at + dur);
    o.connect(g).connect(verb); o.start(at); o.stop(at + dur + 0.1);
  };
  const bar = () => {
    const chord = PROG[step++ % PROG.length]!, t = c.currentTime + 0.05;
    if (id === "space") chord.forEach((n) => tone(NOTE(n - 12), t, 7.5, 0.12, "sine"));
    else if (id === "piano") chord.forEach((n, i) => tone(NOTE(n + 12), t + i * 0.45 + Math.random() * 0.05, 2.5, 0.18, "triangle"));
    else { chord.forEach((n) => tone(NOTE(n), t, 3.6, 0.08, "triangle")); tone(NOTE(chord[0]! - 24), t, 1.8, 0.25, "sine"); tone(NOTE(chord[0]! - 24), t + 2, 1.6, 0.2, "sine"); [0, 1, 2, 3].forEach((k) => tone(NOTE(chord[(k * 2) % 4]! + 12), t + k * 0.9 + 0.45, 0.6, 0.06, "sine")); }
  };
  bar();
  const iv = window.setInterval(bar, id === "space" ? 6000 : 3600);
  stopFn = () => clearInterval(iv);
}
