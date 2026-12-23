// Niveau de l'enfant : deux compteurs (écouter, parler) de 1 à 20 qui montent un peu à chaque
// réussite et descendent davantage à chaque échec. L'équilibre se fait vers 80 % de réussite.
import { ITEMS, PLANETES, DIALOGUES } from './contenu.js';
export const MIN = 1, MAX = 20;
const MONTE = 0.22, DESCEND = 0.88; // rapport 4 => 80 % de réussite

export const nouveauJoueur = (nom, couleur) => ({
  v:1, id:Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nom, couleur, chapeau:'', achats:[],
  ecoute:1, parle:1, nE:0, nP:0, cristaux:0, serie:0, jour:'', missions:0, mots:{}, sons:{}, planetes:[{ ouverte:true, faites:0, etoiles:0 }]
});

export function noter(j, quoi, reussi, partiel = false) {
  const n = quoi === 'ecoute' ? 'nE' : 'nP';
  const elan = j[n] < 12 ? 2.2 : 1; // au début, on cherche vite le bon niveau
  j[n]++;
  const d = reussi ? MONTE * (partiel ? 0.4 : 1) : -DESCEND;
  j[quoi] = Math.min(MAX, Math.max(MIN, j[quoi] + d * elan));
}
export const niveau = j => Math.floor((j.ecoute + j.parle) / 2);

// Mémoire espacée : boîte 0 (inconnu) à 5 (acquis), revu après 0,1,2,4,8,15 missions
const DELAI = [0, 1, 2, 4, 8, 15];
export function memoriser(j, id, reussi) {
  const m = j.mots[id] ||= { b:0, vu:0, ok:0, du:0 };
  m.vu++; if (reussi) { m.ok++; m.b = Math.min(5, m.b + 1); } else m.b = Math.max(0, m.b - 1);
  m.du = j.missions + DELAI[m.b];
}
export const reglages = j => ({
  choix: j.ecoute < 3 ? 2 : j.ecoute < 6 ? 3 : j.ecoute < 11 ? 4 : 6,
  vitesse: j.ecoute < 4 ? 0.7 : j.ecoute < 9 ? 0.82 : j.ecoute < 14 ? 0.92 : 1,
  ecrit: j.ecoute < 7,              // le mot anglais est affiché pendant l'écoute
  motsMax: niveau(j) < 3 ? 3 : niveau(j) < 6 ? 4 : niveau(j) < 10 ? 5 : 9, // longueur des phrases
  phrases: j.missions < 1 ? 0 : niveau(j) < 5 ? 1 : 2,   // dès la 2e mission
  dialogue: j.missions < 2 ? -1 : niveau(j) < 4 ? 0 : niveau(j) < 8 ? 1 : 2, // dès la 3e mission
  modele: j.parle < 8,              // Zibo dit le mot avant l'enfant
  exigence: Math.min(1, (j.parle - 1) / 14), // 0 = indulgent, 1 = exigeant
  nouveaux: niveau(j) < 4 ? 2 : 3
});

const melange = (t, rnd) => { t = [...t]; for (let i = t.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [t[i], t[k]] = [t[k], t[i]]; } return t; };

export function preparerMission(j, p, parler = true, rnd = Math.random) {
  const r = reglages(j), connu = i => j.mots[i.id], mots = ITEMS.filter(i => i.type === 'mot');
  const ouverts = i => i.p < j.planetes.length;
  // Mots nouveaux : ceux de la planète, puis ceux laissés de côté sur les planètes déjà ouvertes
  const neufs = [...mots.filter(i => i.p === p && !connu(i)), ...mots.filter(i => i.p !== p && ouverts(i) && !connu(i))].slice(0, r.nouveaux);
  const parUrgence = (a, b) => (j.mots[a.id].du - j.mots[b.id].du) || (j.mots[a.id].b - j.mots[b.id].b);
  const revus = melange(mots.filter(connu), rnd).sort(parUrgence).slice(0, 5 - neufs.length + (r.phrases ? 0 : 1));
  // Phrases : courtes d'abord, et seulement avec des mots déjà rencontrés
  const vus = new Set([...mots.filter(connu), ...neufs].map(i => i.id));
  const pretes = ITEMS.filter(i => i.type === 'phrase' && ouverts(i) && (connu(i) || (i.nb <= r.motsMax && i.besoin.every(m => vus.has(m)) && (i.besoin.length || mots.filter(m => m.p === i.p && vus.has(m.id)).length >= 3))));
  const phrNeuves = pretes.filter(i => !connu(i)).sort((a, b) => (b.p === p) - (a.p === p) || a.nb - b.nb), phrVues = melange(pretes.filter(connu), rnd).sort(parUrgence);
  const phrases = []; if (r.phrases) { if (phrNeuves[0]) phrases.push(phrNeuves[0]); phrases.push(...phrVues.slice(0, r.phrases - phrases.length)); if (phrases.length < r.phrases && phrNeuves[1]) phrases.push(phrNeuves[1]); }
  const e = [];
  for (const i of neufs) { e.push({ type:'decouvre', item:i }); e.push({ type:'ecoute', item:i }); }
  melange(revus, rnd).forEach((i, k) => e.push({ type:parler && k % 2 === 0 ? 'parle' : 'ecoute', item:i }));
  for (const i of phrases) {
    if (!connu(i)) e.push({ type:'decouvre', item:i });
    e.push({ type:i.nb > 2 && rnd() < .6 ? 'puzzle' : 'ecoute', item:i }); if (parler) e.push({ type:'parle', item:i });
  }
  const base = melange([...neufs, ...revus], rnd); let k = 0;
  const dial = DIALOGUES.filter(d => d.k <= r.dialogue && ouverts(d) && (d.p === p || j.mots[d.id] || j.planetes[d.p].faites)).sort((a, b) => ((j.mots[a.id]?.vu || 0) - (j.mots[b.id]?.vu || 0)) || ((b.p === p) - (a.p === p)))[0];
  while (e.length < 10 - (dial ? 1 : 0)) { e.push({ type:parler && k % 2 === 0 ? 'parle' : 'ecoute', item:base[k % base.length] }); k++; }
  if (dial) e.push({ type:'dialogue', item:dial }); else if (parler) e.push({ type:'parle', item:base[0], final:true });
  return e;
}
export function leurres(item, n, rnd = Math.random) {
  const memes = ITEMS.filter(i => i.type === item.type && i.id !== item.id && i.img !== item.img);
  const proches = melange(memes.filter(i => i.p === item.p), rnd), loin = melange(memes.filter(i => i.p !== item.p), rnd);
  return melange([item, ...[...proches, ...loin].slice(0, n - 1)], rnd);
}
export function finMission(j, p, taux) {
  const pl = j.planetes[p]; j.missions++; pl.faites++;
  const et = taux >= 0.85 ? 3 : taux >= 0.6 ? 2 : 1;
  pl.etoiles = Math.max(pl.etoiles, et);
  j.cristaux += 5 + et * 5;
  const appris = ITEMS.filter(i => i.type === 'mot' && i.p === p && j.mots[i.id]).length; // la suite s'ouvre quand la planète est presque connue
  let ouverte = false;
  if (p + 1 < PLANETES.length && !j.planetes[p + 1] && (appris >= 8 || (appris >= 6 && et >= 2) || pl.faites >= 5)) { j.planetes[p + 1] = { ouverte:true, faites:0, etoiles:0 }; ouverte = true; }
  return { et, ouverte };
}
