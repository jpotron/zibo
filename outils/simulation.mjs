// Fait jouer 200 enfants simulés par profil, 40 missions chacun, et vérifie que la difficulté s'adapte.
import * as N from '../js/niveau.js'; import { PLANETES } from '../js/contenu.js';
let ok = true, max = 0; const verif = (c, m) => { if (!c) { ok = false; console.log('  ÉCHEC', m); } };
for (const [nom, base, app] of [['très en difficulté', 1, .03], ['débutant moyen', 3, .10], ['rapide', 8, .2], ['déjà bon', 17, .1]]) {
  let ph = 0, di = 0, r = 0, n = 0, niv = [0, 0, 0], pl = 0, appris = 0, deb = 0, debn = 0;
  for (let s = 0; s < 200; s++) {
    const j = N.nouveauJoueur('x', '#fff');
    for (let m = 0; m < 40; m++) {
      const p = j.planetes.length - 1, e = N.preparerMission(j, p); let b = 0, c = 0;
      ph = Math.max(ph, m === 1 && !e.some(x => x.item.type === 'phrase') ? 1 : 0); di = Math.max(di, m >= 2 && !e.some(x => x.type === 'dialogue') ? 1 : 0); verif(m < 1 || e.some(x => x.item.type === 'phrase'), 'mission sans phrase'); max = Math.max(max, e.length); verif(e.length >= 10 && e.length <= 15 && e.every(x => x.item), 'mission mal formée');
      for (const x of e) {
        if (x.type === 'decouvre') { N.memoriser(j, x.item.id, true); continue; }
        const q = x.type === 'parle' || x.type === 'dialogue' ? 'parle' : 'ecoute', cap = base + app * m;
        const reussi = Math.random() < 0.02 + 0.96 / (1 + Math.exp((j[q] - cap - 2.5) * 0.55));
        N.noter(j, q, reussi); N.memoriser(j, x.item.id, reussi); c++; b += reussi;
        if (m >= 10) { n++; r += reussi; } else { debn++; deb += reussi; }
      }
      N.finMission(j, p, b / c); if (m === 2) niv[0] += N.niveau(j); if (m === 14) niv[1] += N.niveau(j);
    }
    niv[2] += N.niveau(j); pl += j.planetes.length; appris += Object.values(j.mots).filter(m => m.b >= 3).length;
  }
  const t = r / n; console.log(`${nom.padEnd(20)} réussite début ${(deb / debn * 100).toFixed(0)} % puis ${(t * 100).toFixed(0)} % | niveau après 3/15/40 missions : ${niv.map(x => (x / 200).toFixed(1)).join(' / ')} | planètes ${(pl / 200).toFixed(1)}/${PLANETES.length} | acquis ${(appris / 200).toFixed(0)}`);
  verif(!ph && !di, 'phrase dès la mission 2, dialogue dès la mission 3');
  verif(t > .7 && t < .92, 'réussite hors de la zone 70-92 %');
}
// Sauvegarde : un joueur relu garde exactement son état
const j = N.nouveauJoueur('Léa', '#fff'); j.parle = 7.3; verif(JSON.parse(JSON.stringify(j)).parle === 7.3, 'sauvegarde');
console.log('mission la plus longue :', max, 'étapes'); console.log(ok ? 'TOUT EST BON' : 'PROBLÈMES'); process.exit(ok ? 0 : 1);
