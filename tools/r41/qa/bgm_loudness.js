// R41 PHASE 5 — loudness of every BGM file (integrated, gated; ITU-R BS.1770 K-weighting approximated with two Web Audio biquads).
// The PC has no ffmpeg, so the tracks are measured with the browser's own mp3 decoder (the one the game uses) and balanced with a per-track gain.
// run on the title screen:  h41.py --nostart --js tools/r41/qa/bgm_loudness.js --out tools/r41/evidence/bgm_loudness.json
const man = await (await fetch("assets/MANIFEST.json", { cache: "no-cache" })).json();
const files = Object.keys(man.files).filter((k) => /^assets\/bgm\/[a-z0-9_]+\.mp3$/.test(k)).sort();
const out = [];
for (const f of files) {
  const ab = await (await fetch(f)).arrayBuffer();
  const dc = new OfflineAudioContext(2, 4410, 44100);
  const buf = await dc.decodeAudioData(ab);
  const oc = new OfflineAudioContext(2, buf.length, buf.sampleRate); // mono files play on both speakers -> measure them as two equal channels
  const src = oc.createBufferSource();
  src.buffer = buf;
  const hs = oc.createBiquadFilter();
  hs.type = "highshelf"; hs.frequency.value = 1681.97; hs.gain.value = 4.0;
  const hp = oc.createBiquadFilter();
  hp.type = "highpass"; hp.frequency.value = 38.135; hp.Q.value = -6.015; // Web Audio: Q of a highpass is in dB (linear 0.5003)
  src.connect(hs); hs.connect(hp); hp.connect(oc.destination);
  src.start();
  const kb = await oc.startRendering();
  const L = kb.getChannelData(0), R = kb.getChannelData(1);
  const sr = kb.sampleRate, n = kb.length;
  const blk = Math.round(0.4 * sr), hop = Math.round(0.1 * sr);
  // prefix sums of the squared K-weighted signal (both channels)
  const ps = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) ps[i + 1] = ps[i] + L[i] * L[i] + R[i] * R[i];
  const z = [];
  for (let s = 0; s + blk <= n; s += hop) z.push((ps[s + blk] - ps[s]) / blk);
  const lk = (v) => -0.691 + 10 * Math.log10(Math.max(v, 1e-12));
  const g1 = z.filter((v) => lk(v) > -70);
  const m1 = g1.reduce((a, b) => a + b, 0) / Math.max(1, g1.length);
  const g2 = g1.filter((v) => lk(v) > lk(m1) - 10);
  const m2 = g2.reduce((a, b) => a + b, 0) / Math.max(1, g2.length);
  // sample peak + plain rms of the decoded file
  let pk = 0, sq = 0;
  for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i++) { const v = d[i] < 0 ? -d[i] : d[i]; if (v > pk) pk = v; sq += v * v; } }
  // loudest 3 s window (short-term) - how hard the track can hit over the sound effects
  const win = Math.round(3 * sr);
  let mx = 0;
  for (let s = 0; s + win <= n; s += hop) { const v = (ps[s + win] - ps[s]) / win; if (v > mx) mx = v; }
  out.push({ file: f.split("/").pop(), channels: buf.numberOfChannels, sampleRate: buf.sampleRate, durationSec: Math.round(buf.duration * 100) / 100, lufs: Math.round(lk(m2) * 100) / 100, maxShortTermLufs: Math.round(lk(mx) * 100) / 100, peakDb: Math.round(20 * Math.log10(pk || 1e-9) * 100) / 100, rmsDb: Math.round(10 * Math.log10(sq / (buf.length * buf.numberOfChannels) || 1e-12) * 100) / 100, bytes: ab.byteLength });
}
return { tracks: out, note: "lufs = integrated (absolute gate -70, relative gate -10 LU), 400 ms blocks / 100 ms hop; K-weighting = highshelf +4 dB @ 1682 Hz + highpass 38 Hz (Web Audio biquads)" };
