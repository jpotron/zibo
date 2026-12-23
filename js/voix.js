// Zibo parle anglais avec une voix enregistrée (Heart, de Kokoro), identique sur tous les appareils.
// Le vaisseau parle français avec la voix de l'appareil, qui sert aussi de secours pour l'anglais.
const PREF = { en:[/Ava Online/, /Jenny/, /Aria/, /Emma Online/, /Google US English/, /Samantha/, /en-us-x/i, /Zira/], fr:[/Denise/, /Eloise/, /Vivienne/, /Google fran/, /Am[ée]lie/, /Audrey/, /Julie/, /Hortense/] };
const choisies = {};
function choisir() {
  const v = speechSynthesis.getVoices();
  for (const [l, pays] of [['en', 'en-US'], ['fr', 'fr-FR']]) {
    const t = v.filter(x => x.lang.replace('_', '-').toLowerCase().startsWith(l)), p = t.filter(x => x.lang.replace('_', '-') === pays);
    choisies[l] = PREF[l].map(r => p.find(x => r.test(x.name))).find(Boolean) || p.find(x => x.default) || p[0] || t[0];
  }
}
if ('speechSynthesis' in window) { choisir(); speechSynthesis.addEventListener?.('voiceschanged', choisir); }
const VITESSE = 0.82; // vitesse à laquelle les sons ont été enregistrés
let sons = null, fin = null; const lecteur = new Audio(); lecteur.preload = 'auto';
export const voixPrete = (async () => {
  try {
    const [i, p] = await Promise.all(['json', 'pack'].map(x => fetch(new URL('../voix/heart-1.' + x, import.meta.url)).then(r => { if (!r.ok) throw r.status; return x === 'json' ? r.json() : r.arrayBuffer(); })));
    sons = new Map(i.map(([t, d, n]) => [t, new Blob([new Uint8Array(p, d, n)], { type:'audio/mp4' })]));
  } catch (e) { console.warn('voix enregistrée indisponible', e); }
})();
// Safari n'autorise le son qu'après un premier geste, sur ce lecteur précis
const debloquer = () => { if (!sons) return; for (const t of ['click', 'keydown']) removeEventListener(t, debloquer, true); if (!lecteur.src) { lecteur.muted = true; lecteur.src = URL.createObjectURL(sons.values().next().value); lecteur.play().catch(() => {}).finally(() => { lecteur.muted = false; }); } };
for (const t of ['click', 'keydown']) addEventListener(t, debloquer, true);
function jouer(texte, vitesse) { // vrai si le son est allé au bout ou a été coupé, faux s'il n'a pas pu être lu
  return new Promise(ok => {
    const u = URL.createObjectURL(sons.get(texte)), clore = r => { if (fin !== clore) return; fin = null; clearTimeout(g); lecteur.onended = lecteur.onerror = null; lecteur.pause(); URL.revokeObjectURL(u); ok(r); };
    const g = setTimeout(() => clore(true), 9000); fin?.(true); fin = clore;
    lecteur.muted = false; lecteur.src = u; lecteur.playbackRate = lecteur.defaultPlaybackRate = Math.min(1.25, Math.max(0.7, vitesse / VITESSE));
    lecteur.onended = () => clore(true); lecteur.onerror = () => clore(false); lecteur.play().catch(() => clore(false));
  });
}
export const voixDispo = l => !!choisies[l] || (l === 'en' && !!sons);
export const nomVoix = l => choisies[l]?.name;
let jeton = 0;
export function taire() { jeton++; fin?.(true); if ('speechSynthesis' in window) speechSynthesis.cancel(); }
export async function dire(texte, l = 'en', vitesse = 1) {
  if (l === 'en' && sons?.has(texte) && await jouer(texte, vitesse)) return;
  if (!('speechSynthesis' in window)) return;
  if (!choisies[l]) choisir();
  if (l === 'en' && !choisies.en) return new Promise(r => setTimeout(r, 700)); // jamais d'anglais lu par une voix française
  return new Promise(ok => {
    const u = new SpeechSynthesisUtterance(texte); u.lang = l === 'en' ? 'en-US' : 'fr-FR';
    if (choisies[l]) u.voice = choisies[l];
    u.rate = vitesse; u.pitch = l === 'en' ? 1.12 : 1; dire.u = u;
    const g = setTimeout(ok, 2500 + texte.length * 130 / vitesse); // certains téléphones oublient « onend »
    u.onend = u.onerror = () => { clearTimeout(g); ok(); };
    speechSynthesis.speak(u);
  });
}
// Suite de répliques [[texte, langue, vitesse]…], interrompue si autre chose démarre
export async function raconter(suite) { taire(); const m = jeton; await new Promise(r => setTimeout(r, 60)); for (const s of suite) { if (m !== jeton) return false; await dire(...s); } return m === jeton; }

let ac; const actx = () => (ac ||= new AudioContext());
export function son(nom) {
  try {
    const c = actx(); c.resume(); const S = { bien:[523, 659, 784], super:[523, 659, 784, 1047], non:[311, 262], tap:[440], ouvre:[392, 523, 659, 784, 1047], vol:[180, 260, 380, 560, 820, 1200] }[nom];
    S.forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * 0.09; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.13, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.3); });
  } catch {}
}
