// Analyse la voix hors du fil principal, entièrement sur l'appareil.
import * as ort from '../lib/ort.wasm.min.mjs';
import { normalise, logSoftmax } from './prononciation.js';
ort.env.wasm.wasmPaths = new URL('../lib/', import.meta.url).href;
ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.max(1, Math.min(4, Math.floor((navigator.hardwareConcurrency || 2) / 2))) : 1;
const TAILLE = 89834049;
let session;
async function charger() {
  const r = await fetch(new URL('../modele/ecoute.onnx', import.meta.url));
  if (!r.ok) throw new Error('modèle introuvable (' + r.status + ')');
  const buf = new Uint8Array(TAILLE), lecteur = r.body.getReader(); let n = 0, vu = 0;
  for (;;) {
    const { done, value } = await lecteur.read(); if (done) break;
    buf.set(value, n); n += value.length;
    if (n - vu > 1e6) { vu = n; postMessage({ type:'progres', p:n / TAILLE }); }
  }
  if (n !== TAILLE) throw new Error('téléchargement incomplet');
  session = await ort.InferenceSession.create(buf, { executionProviders:['wasm'] });
  postMessage({ type:'pret' });
}
charger().catch(e => postMessage({ type:'erreur', message:String(e.message || e) }));
onmessage = async ({ data }) => {
  try {
    const x = normalise(data.audio), t = performance.now();
    const { logits:l } = await session.run({ input_values:new ort.Tensor('float32', x, [1, x.length]) });
    const [, T, V] = l.dims, lp = logSoftmax(l.data, T, V);
    postMessage({ type:'resultat', id:data.id, lp, T, V, ms:performance.now() - t }, [lp.buffer]);
  } catch (e) { postMessage({ type:'resultat', id:data.id, erreur:String(e.message || e) }); }
};
