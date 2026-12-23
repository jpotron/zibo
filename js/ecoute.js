// Micro : enregistre, s'arrête tout seul quand l'enfant se tait, puis envoie le son à l'analyse.
export const etat = { pret:false, progres:0, erreur:'', micro:'?', dernierMs:0 };
let worker, suivi = () => {}, attente = new Map(), num = 0, ctx, flux;
export function demarrer(cb) {
  suivi = cb; worker?.terminate(); Object.assign(etat, { pret:false, progres:0, erreur:'' });
  worker = new Worker(new URL('./ecoute-worker.js', import.meta.url), { type:'module' });
  worker.onerror = e => { etat.erreur = e.message || 'erreur'; suivi(); };
  worker.onmessage = ({ data:d }) => {
    if (d.type === 'progres') etat.progres = d.p;
    else if (d.type === 'pret') { etat.pret = true; etat.progres = 1; }
    else if (d.type === 'erreur') etat.erreur = d.message;
    else { etat.dernierMs = d.ms; attente.get(d.id)?.(d); attente.delete(d.id); return; }
    suivi();
  };
}
export const analyser = audio => new Promise((ok, ko) => {
  const id = ++num; attente.set(id, d => d.erreur ? ko(new Error(d.erreur)) : ok(d)); worker.postMessage({ id, audio });
});
export async function ouvrirMicro() {
  if (!navigator.mediaDevices?.getUserMedia) { etat.micro = 'non'; return false; }
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; // iPhone : garder le haut-parleur pendant l'usage du micro
    if (!flux || flux.getTracks().some(t => t.readyState === 'ended'))
      flux = await navigator.mediaDevices.getUserMedia({ audio:{ channelCount:1, echoCancellation:true, noiseSuppression:true, autoGainControl:true } });
    ctx ||= new AudioContext(); await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 1200))]); etat.micro = 'oui'; return true;
  } catch { etat.micro = 'non'; return false; }
}
export function fermerMicro() { flux?.getTracks().forEach(t => t.stop()); flux = null; }

let arret = null;
export const arreter = () => arret?.();
export function enregistrer({ volume = () => {}, max = 6, calme = 0.85 } = {}) {
  return new Promise((ok, ko) => {
    const src = ctx.createMediaStreamSource(flux), sr = ctx.sampleRate;
    const code = URL.createObjectURL(new Blob([`registerProcessor('cap',class extends AudioWorkletProcessor{process(i){if(i[0][0])this.port.postMessage(i[0][0].slice());return true}})`], { type:'text/javascript' }));
    (ctx.cap ||= ctx.audioWorklet.addModule(code)).then(() => {
      const n = new AudioWorkletNode(ctx, 'cap', { numberOfOutputs:0 }); src.connect(n);
      const blocs = []; let duree = 0, fond = 0.02, parole = 0, silence = 0, bloc = 0, energie = 0, taille = 0, fini = false;
      const fin = () => {
        if (fini) return; fini = true; arret = null; n.port.onmessage = null; src.disconnect(); volume(0); clearTimeout(garde);
        const t = new Float32Array(blocs.reduce((a, b) => a + b.length, 0)); let o = 0; for (const b of blocs) { t.set(b, o); o += b.length; }
        ok(parole > 0.06 ? couper(vers16k(t, sr)) : null);
      };
      const garde = setTimeout(fin, (max + 3) * 1000);
      arret = fin;
      n.port.onmessage = ({ data }) => {
        blocs.push(data); for (const x of data) energie += x * x; taille += data.length;
        if (taille < sr * 0.03) return;
        const rms = Math.sqrt(energie / taille), s = taille / sr; energie = taille = 0; duree += s;
        if (rms > 0) fond = Math.min(fond * 1.01, Math.max(rms, 0.002));
        volume(Math.min(1, rms * 9));
        if (rms > Math.max(0.009, fond * 3)) { parole += s; silence = 0; } else if (parole > 0.06) silence += s;
        if ((parole > 0.06 && silence > calme) || duree > max) fin();
      };
    }).catch(ko);
  });
}
function vers16k(a, sr) {
  const k = sr / 16000, out = new Float32Array(Math.floor(a.length / k));
  for (let i = 0; i < out.length; i++) { const d = Math.floor(i * k), f = Math.max(d + 1, Math.floor((i + 1) * k)); let s = 0; for (let j = d; j < f; j++) s += a[j] || 0; out[i] = s / (f - d); }
  return out;
}
export function couper(a) { // retire les silences, garde 0,2 s de marge
  const F = 320, e = []; for (let i = 0; i + F <= a.length; i += F) { let s = 0; for (let j = i; j < i + F; j++) s += a[j] * a[j]; e.push(Math.sqrt(s / F)); }
  const seuil = Math.max(...e) * 0.07; let d = e.findIndex(x => x > seuil), f = e.length - 1; while (f > d && e[f] <= seuil) f--;
  const r = a.slice(Math.max(0, (d - 10) * F), (f + 11) * F);
  if (r.length >= 9600) return r;
  const p = new Float32Array(9600); p.set(r, (9600 - r.length) >> 1); return p;
}
export function rejouer(a) { if (!ctx) return; const b = ctx.createBuffer(1, a.length, 16000); b.copyToChannel(a, 0); const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(); return new Promise(r => s.onended = r); }
