// Voix de synthèse : Zibo parle anglais, le vaisseau parle français.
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
export const voixDispo = l => !!choisies[l];
export const nomVoix = l => choisies[l]?.name;
let jeton = 0;
export function taire() { jeton++; if ('speechSynthesis' in window) speechSynthesis.cancel(); }
export function dire(texte, l = 'en', vitesse = 1) {
  if (!('speechSynthesis' in window)) return Promise.resolve();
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
