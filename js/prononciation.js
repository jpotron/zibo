// Note la prononciation : compare les sons entendus (sorties CTC du modèle) au mot attendu
// et aux erreurs typiques d'un francophone. Utilisé par le jeu et par les tests Node.
export const VOCAB = ['<pad>','<s>','</s>','<unk>','|','E','T','A','O','N','I','H','S','R','D','L','U','M','W','C','F','G','Y','P','B','V','K',"'",'X','J','Q','Z'];
const IDX = Object.fromEntries(VOCAB.map((c, i) => [c, i]));

export function normalise(audio) {
  let m = 0; for (const x of audio) m += x; m /= audio.length;
  let v = 0; for (const x of audio) v += (x - m) ** 2;
  const e = Math.sqrt(v / audio.length + 1e-7);
  return Float32Array.from(audio, x => (x - m) / e);
}

export function logSoftmax(data, T, V) {
  const out = new Float32Array(T * V);
  for (let t = 0; t < T; t++) {
    let max = -Infinity;
    for (let v = 0; v < V; v++) max = Math.max(max, data[t * V + v]);
    let s = 0;
    for (let v = 0; v < V; v++) s += Math.exp(data[t * V + v] - max);
    const l = Math.log(s) + max;
    for (let v = 0; v < V; v++) out[t * V + v] = data[t * V + v] - l;
  }
  return out;
}

const add = (a, b) => a === -Infinity ? b : b === -Infinity ? a : a > b ? a + Math.log1p(Math.exp(b - a)) : b + Math.log1p(Math.exp(a - b));

export const enLettres = txt => txt.toUpperCase().replace(/[^A-Z' |]/g, '').trim().replace(/ +/g, '|');

// log P(texte | audio), somme sur tous les alignements CTC
export function ctc(lp, T, V, texte) {
  const ids = [...enLettres(texte)].map(c => IDX[c]);
  const ext = [0]; for (const i of ids) ext.push(i, 0);
  const S = ext.length; let a = new Float64Array(S).fill(-Infinity);
  // aux deux bords et autour des espaces, « espace » vaut silence
  const libre = ext.map((c, s) => c === 0 && (s === 0 || s === S - 1 || ext[s - 1] === 4 || ext[s + 1] === 4));
  const bord = t => add(lp[t * V], lp[t * V + 4]);
  a[0] = bord(0); a[1] = lp[ext[1]];
  for (let t = 1; t < T; t++) {
    const b = new Float64Array(S).fill(-Infinity);
    for (let s = 0; s < S; s++) {
      let x = a[s];
      if (s > 0) x = add(x, a[s - 1]);
      if (s > 1 && ext[s] !== 0 && ext[s] !== ext[s - 2]) x = add(x, a[s - 2]);
      b[s] = x + (libre[s] ? bord(t) : lp[t * V + ext[s]]);
    }
    a = b;
  }
  return add(a[S - 1], a[S - 2]);
}

export function entendu(lp, T, V) {
  let r = '', prev = -1, total = 0;
  for (let t = 0; t < T; t++) {
    let k = 0; for (let v = 1; v < V; v++) if (lp[t * V + v] > lp[t * V + k]) k = v;
    total += lp[t * V + k];
    if (k !== prev && k > 3) r += VOCAB[k];
    prev = k;
  }
  return { texte: r.replace(/\|+/g, ' ').trim(), total };
}

// Erreurs typiques d'un francophone : [code du conseil, motif dans l'orthographe, ce que l'on entendrait]
const FAUTES = [
  ['th', /TH/g, ['S', 'Z', 'T', 'D', 'F']],
  ['h', /(^|\|)H/g, ['$1']],
  ['ch', /CH/g, ['SH']],
  ['i', /(?<![AEIOU])I(?=[^AEIOU|]{1,2}(\||$|[AEIOU]))/g, ['EE']],
  ['fin', /[TDKPGN]($|\|)/g, ['$1']],
  ['e', /(?<=[AEIOU][^AEIOU|]{1,2})E($|\|)/g, ['A$1', 'AY$1']],
  ['le', /LE($|\|)/g, ['EL$1', 'ULA$1']]
];
// Graphies du modèle qui correspondent à une bonne prononciation
const ACCEPTE = [[/^HOUSE$/, 'HOUS'], [/^MOUTH$/, 'MOUT'], [/^RED$/, 'READ'], [/^EYE$/, 'I'], [/^TWO$/, 'TO'], [/^FOUR$/, 'FOR'], [/^EIGHT$/, 'ATE'], [/^BLUE$/, 'BLEW'], [/^ONE$/, 'WON'], [/^SUN$/, 'SON'], [/^NO$/, 'KNOW'], [/^GOODBYE$/, 'GOOD|BYE'], [/^GOODBYE$/, 'GOOD|BY'], [/^WHITE$/, 'WIGHT'], [/^CHICKEN$/, 'CHICKIN'], [/^NOSE$/, 'KNOWS'], [/^BREAD$/, 'BRED'], [/^MILK$/, 'MILC'], [/^BIKE$/, 'BYKE'], [/^KEY$/, 'KEE'], [/^YES$/, 'YES'], [/^HELLO$/, 'HALLO'], [/^JUICE$/, 'SHOES'], [/^JUICE$/, 'JUS'], [/^CHEESE$/, 'SHEESE'], [/^CHEESE$/, "SHE'S"]];

// Petits mots faciles à échanger : on compare la phrase attendue à la même phrase avec un autre petit mot
const PETITS = [['AM', 'CAN', 'DO', 'HAVE', 'LIKE', 'WANT', 'LOVE', 'SEE', 'GO', 'ARE', 'CANNOT'], ['IS', 'ARE', 'HAS', 'CAN', 'WAS'], ['MY', 'YOUR', 'A', 'THE'], ['IT', 'THIS', 'HE'], ['IN', 'ON', 'AT'], ['YES', 'NO'], ['I', 'YOU', 'WE']];
const PAREILS = ['A THE', 'THE A', 'IT HE', 'THIS HE']; // trop proches à l'oreille pour être jugés

export function mesurer({ lp, T, V }, attendu, autres = []) {
  const cible = enLettres(attendu), g = entendu(lp, T, V);
  const formes = [cible, ...ACCEPTE.filter(([r]) => r.test(cible)).map(x => x[1])];
  const pc = Math.max(...formes.map(f => ctc(lp, T, V, f)));
  let faute = null, pf = -Infinity;
  for (const [code, motif, rem] of FAUTES) for (const r of rem) {
    const v = cible.replace(motif, r); if (v === cible || !v.replace(/\|/g, '')) continue;
    const p = ctc(lp, T, V, v.replace(/^\||\|$/g, '')); if (p > pf) { pf = p; faute = code; }
  }
  let autre = null, pa = -Infinity;
  for (const m of autres) { if (enLettres(m) === cible) continue; const p = ctc(lp, T, V, m); if (p > pa) { pa = p; autre = m; } }
  // Phrases : un mot remplacé ou oublié se voit en essayant la phrase sans lui, ou avec un autre
  let oubli = null, po = -Infinity; const mots = cible.split('|'); let vague = mots.length > 1; // vague : un mot isolé ressemble au son, sans dire lequel a changé
  if (mots.length > 1) mots.forEach((mot, k) => {
    const avec = x => [...mots.slice(0, k), ...x, ...mots.slice(k + 1)].join('|');
    const p = ctc(lp, T, V, avec([])); if (p > po) { po = p; oubli = mot; }
    if (mot.length > 2) for (const m of autres) { const x = enLettres(m); if (x === mot || x + 'S' === mot) continue; const q = ctc(lp, T, V, avec([x])) - 2; if (q > pa) { pa = q; autre = m; vague = false; } }
  });
  let dit = null, voulu = null, pd = -Infinity;
  if (mots.length > 1) {
    const essai = (m, d, w) => { const q = ctc(lp, T, V, m.join('|')); if (q > pd) { pd = q; dit = d; voulu = w; } };
    mots.forEach((mot, k) => {
      for (const g of PETITS) if (g.includes(mot)) for (const x of g) if (x !== mot && !PAREILS.includes(mot + ' ' + x)) essai([...mots.slice(0, k), x, ...mots.slice(k + 1)], x, mot);
      const suite = mots[k + 1]; if (suite && mot.length < 4 && suite.length < 4) essai([...mots.slice(0, k), suite, mot, ...mots.slice(k + 2)], suite + ' ' + mot, mot + ' ' + suite); // deux petits mots inversés
    });
  }
  return { vague, dit, voulu, dPetit:pd - pc, oubli:oubli?.toLowerCase(), dOubli:po - pc, p:pc, texte:g.texte, ecart:(g.total - pc) / cible.length, faute, dFaute:pf - pc, autre, dAutre:pa - pc };
}

// Verdict : 3 étoiles = très bien, 2 = bien, 1 = presque (avec conseil), 0 = autre chose.
// exigence de 0 (débutant, indulgent) à 1 (avancé, exigeant)
// Petits mots : au-delà de 9 l'enfant en a dit un autre ; entre 4 et 9 Zibo hésite et fait répéter (douter = false : on accepte).
export function juger(mes, exigence = 0, douter = true) {
  const { dPetit = -Infinity, dit, voulu } = mes, joli = t => t.toLowerCase().replace(/\bi\b/g, 'I');
  if (mes.texte && dPetit > 9 && dPetit > mes.dAutre) return { etoiles:1, raison:'petit', dit:joli(dit), voulu:joli(voulu) };
  let d = jugerSons(mes, exigence);
  if (d.raison === 'autre' && mes.vague) d = douter ? { etoiles:0, raison:'doute' } : { etoiles:1, raison:'flou', faute:mes.dFaute > 0 ? mes.faute : null };
  return douter && dPetit > 4 && (d.etoiles >= 2 || d.raison === 'oubli') ? { etoiles:0, raison:'doute' } : d;
}
function jugerSons(mes, exigence) {
  const { ecart, dFaute, dAutre, faute, autre, texte, oubli, dOubli } = mes;
  if (!texte && ecart > 1.5) return { etoiles:0, raison:'rien' };
  if (dAutre > 3 && dAutre > dFaute) return { etoiles:0, raison:'autre', autre };
  if (dOubli > 4 && dOubli > dFaute) return { etoiles:1, raison:'oubli', oubli };
  const marge = 3 - 2.5 * exigence;
  if (dFaute > marge) return { etoiles:1, raison:'faute', faute };
  const max = 4.2 - 1.2 * exigence;
  if (ecart > max + 1.6) return { etoiles:0, raison:'loin' };
  if (ecart > max) return { etoiles:1, raison:'flou', faute:dFaute > -1 ? faute : null };
  return { etoiles:ecart < 1.6 - 0.4 * exigence && dFaute < 0 ? 3 : 2, raison:'bien' };
}

// Parmi une liste de commandes, laquelle a été dite ? (salle de jeu)
export function deviner({ lp, T, V }, liste, autres = []) {
  const g = entendu(lp, T, V); if (!g.texte) return null;
  const t = liste.map(m => ({ m, p:ctc(lp, T, V, m) })).sort((a, b) => b.p - a.p);
  if (autres.some(m => !liste.includes(m) && ctc(lp, T, V, m) > t[0].p + 1)) return null; // il a dit un autre mot
  return (g.total - t[0].p) / enLettres(t[0].m).length < 4.6 ? t[0].m : null;
}
