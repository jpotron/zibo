import { PLANETES, ITEMS, DIALOGUES } from './contenu.js';
import * as N from './niveau.js';
import * as E from './ecoute.js';
import { mesurer, juger, deviner } from './prononciation.js';
import { dire, raconter, taire, son, voixDispo } from './voix.js';
import { zibo, animer, COULEURS } from './zibo.js';

const app = document.getElementById('app'), $ = (s, r = app) => r.querySelector(s), $$ = (s, r = app) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const pause = ms => new Promise(r => setTimeout(r, ms));
const MOTS = ITEMS.filter(i => i.type === 'mot').map(i => i.en);
const TEINTES = ['#3fd6b0', '#ffd23e', '#ff8fc0', '#4a8df8', '#ff9838', '#a86bf5'];
const CHAPEAUX = [['🧢', 20], ['🎩', 35], ['👒', 35], ['🎓', 50], ['⛑️', 60], ['👑', 100]];
const CONSEILS = {
  th:'Pour le son « th », mets le bout de ta langue entre tes dents et souffle.',
  h:'Le H s’entend ! Souffle comme pour faire de la buée sur une vitre.',
  ch:'Ici, « ch » se dit « tch », comme dans « atchoum ».',
  i:'Ce « i » est très court, à mi-chemin entre « i » et « é ».',
  fin:'Fais bien entendre la dernière lettre du mot.',
  e:'Le « e » à la fin ne se prononce pas.',
  le:'La fin du mot est toute douce, comme « eul ».'
};
const SONS = { th:'le son « th » (three, mother)', h:'le H soufflé (house, happy)', ch:'le son « tch » (chicken)', i:'le « i » court (fish, big)', fin:'la dernière lettre des mots', e:'le « e » final muet', le:'la fin en « -le » (apple)' };
const BRAVO = ['Bravo !', 'Super !', 'Génial !', 'Parfait !', 'Bien joué !'], tirer = t => t[Math.floor(Math.random() * t.length)];

/* ---------- sauvegarde ---------- */
const CLE = 'zibo.v1'; let sauve = { joueurs:[] }, j = null, stockage = true;
try { const s = JSON.parse(localStorage.getItem(CLE)); if (Array.isArray(s?.joueurs)) sauve = { joueurs:s.joueurs.map(nettoyer).filter(Boolean) }; } catch {}
function garder() { try { localStorage.setItem(CLE, JSON.stringify(sauve)); } catch { stockage = false; } }
function nettoyer(x) {
  if (!x || typeof x.nom !== 'string') return null;
  const n = (v, a, b, d) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d, r = N.nouveauJoueur(x.nom.slice(0, 16), TEINTES.includes(x.couleur) ? x.couleur : TEINTES[0]);
  if (/^[a-z0-9]{4,20}$/.test(x.id)) r.id = x.id;
  r.achats = CHAPEAUX.map(c => c[0]).filter(c => x.achats?.includes?.(c)); r.chapeau = r.achats.includes(x.chapeau) ? x.chapeau : '';
  r.ecoute = n(x.ecoute, 1, 20, 1); r.parle = n(x.parle, 1, 20, 1); for (const k of ['nE', 'nP', 'cristaux', 'missions', 'serie']) r[k] = Math.round(n(x[k], 0, 1e6, 0));
  r.jour = /^\d{4}-\d\d?-\d\d?$/.test(x.jour) ? x.jour : '';
  for (const i of [...ITEMS, ...DIALOGUES]) { const m = x.mots?.[i.id]; if (m) r.mots[i.id] = { b:Math.round(n(m.b, 0, 5, 0)), vu:n(m.vu, 0, 1e6, 0), ok:n(m.ok, 0, 1e6, 0), du:n(m.du, 0, 1e6, 0) }; }
  for (const k in SONS) if (x.sons?.[k]) r.sons[k] = n(x.sons[k], 0, 1e6, 0);
  if (Array.isArray(x.planetes) && x.planetes.length) r.planetes = x.planetes.slice(0, PLANETES.length).map(p => ({ ouverte:true, faites:n(p?.faites, 0, 1e6, 0), etoiles:Math.round(n(p?.etoiles, 0, 3, 0)) }));
  return r;
}

/* ---------- outils d'écran ---------- */
let vue = 0, touches = null;
function ecran(html) { vue++; taire(); E.arreter(); touches = null; app.innerHTML = html; scrollTo(0, 0); return vue; }
const etoiles = n => [1, 2, 3].map(k => k <= n ? '★' : '<i>★</i>').join('');
function dialogue(html, actions) {
  const d = document.getElementById('dialogue'); d.innerHTML = `<div class="boite" role="dialog" aria-modal="true">${html}<div class="rang">${actions.map((a, i) => `<button class="b s ${a[2] || ''}" data-i="${i}">${a[0]}</button>`).join('')}</div></div>`;
  d.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { const f = actions[b.dataset.i][1], v = d.querySelector('textarea')?.value; d.innerHTML = ''; f?.(v); } }; d.querySelector('button').focus();
}
addEventListener('keydown', e => {
  if (e.target.matches('input,textarea') || document.getElementById('dialogue').innerHTML) return;
  if (touches?.[e.key] && !(e.key === ' ' && e.target.closest?.('button'))) { e.preventDefault(); touches[e.key](); }
});
function bandeau() {
  const b = document.getElementById('oreilles'), e = E.etat;
  b.textContent = e.erreur ? 'Zibo n’entend pas pour l’instant. Touche ici pour réessayer.' : e.pret ? '' : `Zibo prépare ses oreilles… ${Math.round(e.progres * 100)} %`;
  b.onclick = e.erreur ? () => E.demarrer(bandeau) : null;
}
const parlerPossible = () => E.etat.pret && E.etat.micro !== 'non';
async function parler(z, suite) { // Zibo bouge la bouche pendant qu'il parle anglais
  if (suite.some(s => s[1] !== 'fr')) animer(z, 'parle', 0);
  const fini = await raconter(suite); if (z?.isConnected && z.querySelector('.a-parle')) animer(z, 'rien', 10); return fini;
}

/* ---------- accueil ---------- */
function accueil() {
  j = null; E.fermerMicro();
  ecran(`<div class="centre">${zibo()}<div><h1>Zibo</h1><p>Le petit extraterrestre qui ne comprend que l’anglais</p></div>
  ${sauve.joueurs.length ? `<h2>Qui joue ?</h2><div class="joueurs">${sauve.joueurs.map((x, i) => `<button class="joueur" data-i="${i}">${zibo(x.couleur, x.chapeau)}<b>${esc(x.nom)}</b><small>Niveau ${N.niveau(x)}</small></button>`).join('')}</div>` : ''}
  <button class="b" id="n">${sauve.joueurs.length ? 'Nouveau joueur' : 'Commencer'}</button><button class="b s" id="imp">J’ai un code de transfert</button><p class="conseil" id="sansvoix" hidden>Ce navigateur n’a pas de voix anglaise. Sur PC, ouvre le jeu avec Microsoft Edge ou Google Chrome. Sur téléphone, ajoute l’anglais dans les réglages de synthèse vocale.</p></div>`);
  const v = vue; setTimeout(() => { if (vivant(v)) $('#sansvoix').hidden = voixDispo('en'); }, 1500);
  $$('.joueur').forEach(b => b.onclick = () => { j = sauve.joueurs[b.dataset.i]; son('tap'); E.ouvrirMicro(); carte(true); });
  $('#n').onclick = creer;
  $('#imp').onclick = () => dialogue('<h2>Code de transfert</h2><p>Colle ici le code copié dans l’espace parents de l’autre appareil.</p><textarea rows="4" aria-label="Code"></textarea>', [['Annuler'], ['Valider', importer]]);
}
function importer(code) {
  try {
    const o = nettoyer(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.trim()), c => c.charCodeAt(0))))); if (!o) throw 0;
    const i = sauve.joueurs.findIndex(x => x.id === o.id); const poser = () => { if (i >= 0) sauve.joueurs[i] = o; else sauve.joueurs.push(o); garder(); accueil(); };
    if (i >= 0) dialogue(`<h2>${esc(o.nom)} existe déjà ici</h2><p>Remplacer son niveau ${N.niveau(sauve.joueurs[i])} par le niveau ${N.niveau(o)} du code ?</p>`, [['Annuler'], ['Remplacer', poser]]); else poser();
  } catch { dialogue('<h2>Ce code ne marche pas</h2><p>Vérifie qu’il est copié en entier.</p>', [['D’accord']]); }
}
function creer() {
  let c = TEINTES[0];
  ecran(`<div class="centre"><div class="hote">${zibo(c)}</div><h2>Comment tu t’appelles ?</h2><form style="width:min(360px,100%);display:grid;gap:18px"><input id="nom" maxlength="16" placeholder="Ton prénom" aria-label="Ton prénom" autocomplete="off"><p>La couleur de ton Zibo</p><div class="rang couleurs">${TEINTES.map((t, i) => `<button type="button" style="background:${t}" data-c="${t}" aria-label="Couleur ${i + 1}" class="${i ? '' : 'ok'}"></button>`).join('')}</div><button class="b">C’est parti !</button><button type="button" class="b s" id="ret">Retour</button></form></div>`);
  $$('[data-c]').forEach(b => b.onclick = () => { c = b.dataset.c; $$('[data-c]').forEach(x => x.classList.toggle('ok', x === b)); $('.zibo').style.setProperty('--z', c); });
  $('#ret').onclick = accueil;
  $('form').onsubmit = e => { e.preventDefault(); const nom = $('#nom').value.trim(); if (!nom) { $('#nom').focus(); return; } j = N.nouveauJoueur(nom, c); sauve.joueurs.push(j); garder(); navigator.storage?.persist?.(); histoire(); };
}
async function histoire() {
  const v = ecran(`<div class="centre"><div class="hote">${zibo(j.couleur)}</div><h2>Bonjour ${esc(j.nom)} !</h2><p class="conseil">Voici Zibo. Sa fusée est en panne et il ne comprend que l’anglais.<br>Parle-lui pour remplir le réservoir et visiter les planètes !</p><button class="b" id="ok">Autoriser le micro et jouer</button><p style="font-size:15px;color:var(--doux)">Ta voix reste sur cet appareil : elle n’est ni envoyée ni gardée.</p></div>`);
  $('#ok').onclick = async () => { taire(); await E.ouvrirMicro(); mission(0); };
  await parler($('.hote'), [['Hello! I am Zibo!', 'en', .85], ['Bonjour ! Voici Zibo. Sa fusée est en panne et il ne comprend que l’anglais. Parle-lui pour remplir le réservoir !', 'fr']]);
}

/* ---------- carte ---------- */
function carte(saluer) {
  const ici = j.planetes.length - 1;
  ecran(`<div class="tete"><button class="rond" id="ret" aria-label="Changer de joueur">←</button><h2 class="g">${esc(j.nom)}</h2><span class="puce">Niveau ${N.niveau(j)}</span><span class="puce">💎 ${j.cristaux}</span></div>
  <div class="salut"><div class="hote">${zibo(j.couleur, j.chapeau)}</div><div><h2>${j.missions ? 'On repart ?' : 'Première mission !'}</h2><div class="rang"><button class="b" id="go">Jouer</button><button class="b s" id="salle">Commander Zibo</button><button class="b s" id="bout">Chapeaux</button><button class="b s" id="par">Parents</button></div></div></div>
  <div class="chemin">${PLANETES.map((p, i) => { const o = j.planetes[i]; return `<button class="planete ${o ? '' : 'ferme'} ${i === ici ? 'ici' : ''}" data-i="${i}" ${o ? '' : 'disabled'} style="--c:${p.couleur}"><span class="boule">${o ? p.icone : '🔒'}</span><span>${p.nom}</span><span class="et">${o ? etoiles(o.etoiles) : ''}</span></button>`; }).join('')}</div>`);
  $('#ret').onclick = accueil; $('#go').onclick = () => mission(ici); $('#salle').onclick = salle; $('#bout').onclick = boutique; $('#par').onclick = parents;
  $$('.planete').forEach(b => b.onclick = () => mission(+b.dataset.i));
  if (saluer) { animer($('.hote'), 'hello'); raconter([['Hello!', 'en', .9]]); }
}

/* ---------- mission ---------- */
async function mission(p) {
  E.ouvrirMicro(); son('tap');
  const etapes = N.preparerMission(j, p), M = { p, bons:0, total:0, i:0 };
  for (M.i = 0; M.i < etapes.length; M.i++) {
    let e = etapes[M.i]; if (e.type === 'parle' && !parlerPossible()) e = { ...e, type:'ecoute' };
    const v = ecran(`<div class="tete"><button class="rond" id="ret" aria-label="Quitter la mission">✕</button><div class="jauge" role="progressbar" aria-label="Réservoir" aria-valuenow="${M.i}" aria-valuemax="${etapes.length}"><i style="width:${M.i / etapes.length * 100}%"></i></div><span style="font-size:28px">🚀</span></div><div class="scene"></div>`);
    let sortir; const quitte = new Promise(r => sortir = r); $('#ret').onclick = () => sortir('quitter');
    const r = await Promise.race([EPREUVES[e.type](e, $('.scene'), v), quitte]);
    if (r === 'quitter') { garder(); carte(); return; } if (v !== vue) return;
    if (r !== null) { M.total++; if (r) M.bons++; }
    garder();
  }
  arrivee(M);
}
const vivant = v => v === vue;
const suivant = (zone, v, texte = 'Continuer') => new Promise(r => { zone.insertAdjacentHTML('beforeend', `<button class="b" data-ok>${texte}</button>`); const b = zone.querySelector('[data-ok]'), f = () => { touches = null; b.remove(); r(); }; b.onclick = f; touches = { ' ':f, Enter:f }; b.focus({ preventScroll:true }); });
const ficheHtml = (i, en = true, fr = true) => `<div class="fiche"><div class="img">${i.img}</div>${en ? `<div class="en" lang="en">${esc(i.en)}</div>` : ''}${fr ? `<div class="fr">${esc(i.fr)}</div>` : ''}</div>`;

const EPREUVES = {
  async decouvre({ item }, s, v) {
    const r = N.reglages(j);
    s.innerHTML = `<p class="consigne">${item.type === 'phrase' ? 'Une phrase !' : 'Un nouveau mot !'}</p><div class="duo"><div class="hote">${zibo(j.couleur, j.chapeau)}</div>${ficheHtml(item)}</div><div class="retour"></div>`;
    if (!j.mots[item.id]) N.memoriser(j, item.id, false);
    const vit = item.type === 'phrase' ? r.vitesse * .92 : r.vitesse, lire = () => parler($('.hote', s), [[item.en, 'en', vit], [item.fr, 'fr'], [item.en, 'en', vit]]);
    $('.fiche', s).onclick = lire;
    await lire(); if (!vivant(v)) return null;
    if (COMMANDES.includes(item.en)) executer($('.hote', s), item.en);
    if (parlerPossible()) { $('.consigne', s).textContent = 'À toi ! Répète après Zibo.'; await essaisVoix(item, s, v, 2); if (!vivant(v)) return null; }
    else { await suivant($('.retour', s), v); }
    return null;
  },
  async ecoute({ item }, s, v) {
    const r = N.reglages(j), t = N.leurres(item, r.choix); let essais = 0;
    s.innerHTML = `<p class="consigne">Écoute Zibo et touche la bonne image</p><div class="duo"><div class="hote">${zibo(j.couleur, j.chapeau)}</div><button class="b s" id="re">🔊 ${r.ecrit ? `<span lang="en">${esc(item.en)}</span>` : 'Réécouter'}</button></div><div class="choix n${t.length}">${t.map((x, i) => `<button data-i="${i}" aria-label="Image ${i + 1}"><span class="img">${x.img}</span><span class="leg">${item.type === 'phrase' ? esc(x.fr) : ''}</span></button>`).join('')}</div><div class="retour"></div>`;
    const lire = () => parler($('.hote', s), [[item.en, 'en', r.vitesse]]); $('#re', s).onclick = lire; lire();
    return new Promise(ok => {
      const b = $$('.choix button', s); let fini = false; touches = { ' ':lire };
      const jouer = async i => {
        const x = t[i], el = b[i]; if (fini || el.classList.contains('faux')) return;
        el.querySelector('.leg').textContent = x.fr;
        if (x === item) {
          fini = true; el.classList.add('juste'); son('bien'); animer($('.hote', s), item.type === 'mot' && COMMANDES.includes(item.en) ? item.en : 'happy');
          const du1er = essais === 0; N.noter(j, 'ecoute', du1er); N.memoriser(j, item.id, du1er);
          $('.retour', s).innerHTML = `<h2>${du1er ? tirer(BRAVO) : 'C’est ça !'}</h2><p><span lang="en">${esc(item.en)}</span> = ${esc(item.fr)}</p>`;
          await pause(1700); if (vivant(v)) ok(du1er);
        } else { essais++; el.classList.add('faux'); son('non'); animer($('.hote', s), 'non', 900); raconter([[x.en, 'en', r.vitesse], ['Non, ça, c’est :', 'fr'], [x.fr, 'fr'], ['Écoute encore.', 'fr'], [item.en, 'en', .7]]); $('.retour', s).innerHTML = `<p>Ça, c’est <b lang="en">${esc(x.en)}</b>. Écoute encore !</p>`; }
      };
      b.forEach((el, i) => { el.onclick = () => jouer(i); touches[i + 1] = () => jouer(i); });
    });
  },
  async puzzle({ item }, s, v) {
    const r = N.reglages(j), mots = item.en.split(' '); let ordre = mots.map((m, i) => i); do ordre.sort(() => Math.random() - .5); while (ordre.length > 1 && ordre.map(i => mots[i]).join(' ') === item.en);
    s.innerHTML = `<p class="consigne">Écoute et remets les mots dans l’ordre</p><div class="duo"><div class="hote">${zibo(j.couleur, j.chapeau)}</div><button class="b s" id="re">🔊 ${esc(item.fr)}</button></div><div class="mots pose"></div><div class="mots reste">${ordre.map(i => `<button lang="en" data-m="${esc(mots[i])}">${esc(mots[i])}</button>`).join('')}</div><div class="retour"></div>`;
    const lire = () => parler($('.hote', s), [[item.en, 'en', r.vitesse]]); $('#re', s).onclick = lire; lire(); touches = { ' ':lire };
    const pose = $('.pose', s); let fautes = 0;
    return new Promise(ok => $$('.reste button', s).forEach(b => b.onclick = async () => {
      if (b.parentNode === pose) return;
      if (b.dataset.m === mots[pose.children.length]) {
        pose.append(b); son('tap');
        if (pose.children.length === mots.length) { const bon = fautes < 2; son('super'); N.noter(j, 'ecoute', bon); N.memoriser(j, item.id, bon); animer($('.hote', s), 'dance'); $('.retour', s).innerHTML = `<h2>${tirer(BRAVO)}</h2>`; await raconter([[item.en, 'en', r.vitesse]]); await pause(500); if (vivant(v)) ok(bon); }
      } else { fautes++; son('non'); animer($('.hote', s), 'non', 900); if (fautes % 2 === 0) lire(); }
    }));
  },
  async parle({ item, final }, s, v) {
    const r = N.reglages(j);
    s.innerHTML = `<p class="consigne">${final ? 'Dernier mot avant le décollage !' : r.modele ? 'Écoute, puis dis-le à Zibo' : 'Dis-le en anglais à Zibo'}</p><div class="duo"><div class="hote">${zibo(j.couleur, j.chapeau)}</div>${ficheHtml(item, r.modele)}</div><div class="retour"></div>`;
    if (r.modele) { await parler($('.hote', s), [[item.en, 'en', r.vitesse]]); if (!vivant(v)) return null; }
    const n = await essaisVoix(item, s, v, 3); if (!vivant(v) || n === null) return null;
    N.noter(j, 'parle', n.ok, n.essai > 1); N.memoriser(j, item.id, n.ok); return n.ok;
  },
  async dialogue({ item }, s, v) {
    const r = N.reglages(j), voix = parlerPossible();
    s.innerHTML = `<p class="consigne">${voix ? 'Zibo te parle ! Réponds-lui à voix haute.' : 'Zibo te parle ! Touche ta réponse.'}</p><div class="duo"><div class="hote">${zibo(j.couleur, j.chapeau)}</div><button class="bulle" aria-label="Réécouter la question"><span class="img">${item.img}</span><b lang="en">${esc(item.q)}</b>${r.modele ? `<small>${esc(item.fr)}</small>` : ''}</button></div><div class="reponses">${item.reps.map((x, i) => `<button data-i="${i}"><b lang="en">${voix ? '🔊 ' : ''}${esc(x.en)}</b><small>${esc(x.fr)}</small></button>`).join('')}</div><div class="retour"></div>`;
    const z = $('.hote', s), b = $$('.reponses button', s), question = [item.q, 'en', r.vitesse]; $('.bulle', s).onclick = () => parler(z, [question]);
    const conclure = async (rep, ok, essai) => {
      if (voix) N.noter(j, 'parle', ok, essai > 1); else N.noter(j, 'ecoute', ok); N.memoriser(j, item.id, ok);
      if (ok) { b[item.reps.indexOf(rep)].classList.add('juste'); $('.retour', s).innerHTML = `<h2 lang="en">${esc(rep.suite)}</h2>`; await parler(z, [[rep.suite, 'en', r.vitesse]]); await pause(700); }
      return vivant(v) ? ok : null;
    };
    if (!voix) { parler(z, [question]); return new Promise(fin => { let rates = 0; b.forEach((el, i) => el.onclick = () => {
      if (item.bonne !== undefined && i !== item.bonne) { rates++; el.classList.add('faux'); son('non'); return; }
      b.forEach(x => x.onclick = null); son('bien'); conclure(item.reps[i], rates === 0, 1).then(fin); }); }); }
    b.forEach((el, i) => el.onclick = () => raconter([[item.reps[i].en, 'en', r.vitesse]]));
    parler(z, [question, ...(r.modele && item.reps.length < 4 ? [['Tu peux répondre :', 'fr'], ...item.reps.map(x => [x.en, 'en', r.vitesse])] : [])]); // sans attendre : le micro est déjà là, et le toucher fait taire Zibo
    const n = await essaisVoix(item, s, v, 3); if (!vivant(v) || n === null) return null;
    return conclure(n.cible, n.ok, n.essai);
  }
};

/* Enregistre, juge, corrige. Renvoie {ok, essai} ou null si la voix est indisponible. */
async function essaisVoix(epreuve, s, v, max) {
  const cibles = epreuve.reps || [epreuve]; let item = cibles[epreuve.bonne || 0];
  const z = $('.hote', s), zone = $('.retour', s), exi = N.reglages(j).exigence; let vides = 0, doute = false;
  for (let essai = 1; essai <= max;) {
    const m = await capter(zone, z, v, cibles[0].en.includes(' ') ? { max:9, calme:1.3 } : {}); if (!vivant(v)) return null;
    if (m === 'panne') { zone.innerHTML = '<p>Zibo n’a pas accès au micro. On continue en écoutant !</p>'; await suivant(zone, v); return null; }
    let d = null;
    if (m) { // dans un dialogue, on cherche d'abord quelle réponse a été dite
      const t = cibles.map(c => ({ c, mes:mesurer(m.res, c.en, MOTS) })).sort((a, b) => b.mes.p - a.mes.p)[0]; item = t.c; d = juger(t.mes, exi, !doute);
      if (d.etoiles >= 2 && epreuve.bonne !== undefined && item !== cibles[epreuve.bonne]) d = { etoiles:1, raison:'image' };
    }
    if (!m || d.raison === 'rien') {
      if (++vides >= 3) { zone.innerHTML = '<p>Je n’entends rien. Rapproche-toi du micro, on réessaiera au prochain mot.</p>'; await suivant(zone, v); return null; }
      zone.innerHTML = '<p>Je n’ai pas bien entendu. Parle plus fort, plus près du micro.</p>'; raconter([['Je n’ai pas bien entendu. Parle un peu plus fort.', 'fr']]); await pause(300); continue;
    }
    if (d.raison === 'doute') { // une seule fois par exercice, sans compter d'essai
      doute = true; animer(z, 'ecoute', 1200); zone.innerHTML = '<p class="conseil">Hmm, Zibo hésite… Redis-le doucement, un mot après l’autre.</p>';
      parler(z, [['Zibo hésite. Redis-le doucement.', 'fr'], [item.en, 'en', .6]]); continue;
    }
    if (d.etoiles >= 2) {
      son(d.etoiles === 3 ? 'super' : 'bien'); if (COMMANDES.includes(item.en)) executer(z, item.en); else animer(z, d.etoiles === 3 ? 'dance' : 'happy');
      zone.innerHTML = `<div class="etoiles" aria-label="${d.etoiles} étoiles">${etoiles(d.etoiles)}</div><h2>${d.etoiles === 3 ? tirer(BRAVO) : 'Bien ! Zibo a compris.'}</h2>`;
      await ecouterEtSuivre(zone, v, item, m.audio, 'Continuer'); return { ok:true, essai, cible:item };
    }
    if (d.faute) j.sons[d.faute] = (j.sons[d.faute] || 0) + 1;
    if (d.raison === 'image') item = cibles[epreuve.bonne];
    const conseil = d.raison === 'image' ? 'C’est bien dit ! Mais regarde bien l’image : ce n’est pas la bonne réponse.' : d.raison === 'petit' ? `Presque ! Zibo a compris « ${d.dit} ». Ici, on dit « ${d.voulu} ».` : d.raison === 'oubli' ? `Presque ! Zibo n’a pas entendu le mot « ${d.oubli === 'i' ? 'I' : d.oubli} ».` : d.raison === 'autre' ? `Zibo a compris « ${d.autre} ». Écoute bien et recommence.` : CONSEILS[d.faute] || 'Presque ! Écoute bien Zibo et répète doucement.';
    son('non'); animer(z, 'non', 900);
    const dernier = essai === max;
    zone.innerHTML = `<div class="etoiles">${etoiles(d.etoiles)}</div><p class="conseil">${esc(conseil)}</p>${dernier ? '<p>On reverra ce mot plus tard, pas de souci !</p>' : ''}`;
    parler(z, [[d.raison === 'autre' ? 'Zibo a compris autre chose. Écoute bien.' : d.raison === 'petit' ? 'Presque ! Un petit mot n’est pas le bon. Écoute.' : d.raison === 'oubli' ? 'Presque ! Il manque un petit mot.' : conseil, 'fr'], [item.en, 'en', .6]]);
    await ecouterEtSuivre(zone, v, item, m.audio, dernier ? 'Continuer' : 'Réessayer'); if (!vivant(v)) return null;
    essai++;
  }
  return { ok:false, essai:max, cible:item };
}
async function ecouterEtSuivre(zone, v, item, audio, texte) {
  zone.insertAdjacentHTML('beforeend', '<div class="rang"><button class="b s" data-moi>▶ Ma voix</button><button class="b s" data-lui>▶ Zibo</button></div>');
  $('[data-moi]', zone).onclick = () => { taire(); E.rejouer(audio); }; $('[data-lui]', zone).onclick = () => raconter([[item.en, 'en', .7]]);
  await suivant(zone, v, texte); $('.rang', zone)?.remove(); taire();
}
/* Bouton micro. Renvoie {res, audio}, null si silence, 'panne' si micro refusé */
function capter(zone, z, v, options = {}) {
  return new Promise(ok => {
    $('[data-micro]', zone)?.remove(); zone.insertAdjacentHTML('beforeend', '<div data-micro style="display:grid;justify-items:center;gap:8px"><button class="micro" aria-label="Parler">🎤</button><span>Touche le micro et parle</span></div>');
    const bloc = $('[data-micro]', zone), b = $('.micro', bloc), t = $('span', bloc); let actif = false;
    const go = async () => {
      if (actif) { E.arreter(); return; } actif = true; taire();
      if (!await E.ouvrirMicro()) { bloc.remove(); touches = null; return ok('panne'); } if (!vivant(v)) return ok(null);
      b.classList.add('on'); t.textContent = 'Je t’écoute…'; animer(z, 'ecoute', 0); await pause(120);
      try {
        const audio = await E.enregistrer({ volume:x => b.style.setProperty('--v', x), ...options }); if (!vivant(v)) return ok(null);
        b.classList.remove('on'); b.disabled = true; touches = null; t.textContent = 'Zibo réfléchit…'; animer(z, 'rien', 10);
        const res = audio && await E.analyser(audio); bloc.remove(); ok(audio ? { res, audio } : null);
      } catch (e) { console.error(e); bloc.remove(); touches = null; ok('panne'); }
    };
    b.onclick = go; touches = { ' ':go };
  });
}

/* ---------- fin de mission ---------- */
async function arrivee(M) {
  const taux = M.total ? M.bons / M.total : .7, avant = N.niveau(j), f = N.finMission(j, M.p, taux), a = new Date(), jour = `${a.getFullYear()}-${a.getMonth() + 1}-${a.getDate()}`;
  if (j.jour !== jour) { const h = new Date(a.getFullYear(), a.getMonth(), a.getDate() - 1); j.serie = j.jour === `${h.getFullYear()}-${h.getMonth() + 1}-${h.getDate()}` ? j.serie + 1 : 1; j.jour = jour; } garder();
  const v = ecran('<div class="centre"><h2>Réservoir plein !</h2><div class="fusee">🚀</div></div>'); son('vol'); await raconter([['Three, two, one, go!', 'en', .9]]); await pause(900); if (!vivant(v)) return;
  const neuve = f.ouverte && PLANETES[M.p + 1];
  ecran(`<div class="centre"><div class="hote">${zibo(j.couleur, j.chapeau)}</div><div class="etoiles" style="font-size:64px">${etoiles(f.et)}</div><h2>Mission réussie !</h2><div class="rang"><span class="puce">💎 +${5 + f.et * 5}</span><span class="puce">Niveau ${N.niveau(j)}</span>${j.serie > 1 ? `<span class="puce">🔥 ${j.serie} jours de suite</span>` : ''}</div>${neuve ? `<p class="conseil">${neuve.icone} Nouvelle planète : ${neuve.nom} !</p>` : ''}<div class="rang"><button class="b" id="enc">${neuve ? 'Y aller !' : 'Encore une mission'}</button><button class="b s" id="car">Carte</button></div></div>`);
  animer($('.hote'), 'dance', 4000); son('ouvre'); $('#enc').onclick = () => mission(neuve ? M.p + 1 : M.p); $('#car').onclick = () => carte();
  raconter([['Well done!', 'en', .9], ...(neuve ? [['Bravo ! Tu as découvert une nouvelle planète :', 'fr'], [neuve.nom, 'fr']] : [['Bravo !', 'fr']])]);
}

/* ---------- salle de jeu : Zibo obéit à la voix ---------- */
const COMMANDES = ['jump', 'run', 'sleep', 'eat', 'drink', 'dance', 'sing', 'fly', 'swim', 'read', 'hello', 'goodbye', 'happy', 'sad'], TOUTES = [...COMMANDES, ...Object.keys(COULEURS)];
function executer(z, m) { if (COULEURS[m]) { $('.zibo', z).style.setProperty('--z', COULEURS[m]); animer(z, 'happy', 1500); } else animer(z, m, 3200); }
async function salle() {
  E.ouvrirMicro();
  const v = ecran(`<div class="tete"><button class="rond" id="ret" aria-label="Retour">←</button><h2 class="g">Commande Zibo !</h2></div><div class="scene"><div class="hote">${zibo(j.couleur, j.chapeau)}</div><p class="consigne">Dis-lui un de ces mots en anglais. Touche un mot pour l’entendre.</p><div class="retour"></div><div class="puces">${TOUTES.map(m => `<button lang="en" title="${esc(ITEMS.find(i => i.en === m).fr)}">${m}</button>`).join('')}</div></div>`);
  const z = $('.hote'), zone = $('.retour'); $('#ret').onclick = () => carte();
  $$('.puces button').forEach(b => b.onclick = () => raconter([[b.textContent, 'en', .75], [b.title, 'fr']]));
  while (vivant(v)) {
    if (!parlerPossible()) { zone.innerHTML = `<p>${E.etat.micro === 'non' ? 'Autorise le micro dans ton navigateur pour parler à Zibo.' : 'Zibo prépare ses oreilles, encore un petit moment…'}</p>`; await pause(800); if (vivant(v) && parlerPossible()) zone.innerHTML = ''; continue; }
    const m = await capter(zone, z, v); if (!vivant(v)) return; if (m === 'panne') continue;
    const c = m && deviner(m.res, TOUTES, MOTS);
    if (c) { son('bien'); executer(z, c); zone.innerHTML = `<h2 lang="en">${c}!</h2>`; } else { animer(z, 'non', 900); zone.innerHTML = '<p>Zibo n’a pas compris. Essaie encore !</p>'; }
  }
}

/* ---------- chapeaux ---------- */
function boutique() {
  ecran(`<div class="tete"><button class="rond" id="ret" aria-label="Retour">←</button><h2 class="g">Les chapeaux</h2><span class="puce">💎 ${j.cristaux}</span></div><div class="centre"><div class="hote" style="width:180px">${zibo(j.couleur, j.chapeau)}</div><div class="boutique" style="width:100%">${CHAPEAUX.map(([c, p], i) => { const a = j.achats.includes(c); return `<button data-i="${i}" class="${j.chapeau === c ? 'ok' : ''}" ${!a && j.cristaux < p ? 'disabled style="opacity:.45"' : ''}><span class="img">${c}</span>${j.chapeau === c ? 'Porté' : a ? 'Mettre' : '💎 ' + p}</button>`; }).join('')}</div></div>`);
  $('#ret').onclick = () => carte();
  $$('[data-i]').forEach(b => b.onclick = () => { const [c, p] = CHAPEAUX[b.dataset.i]; if (!j.achats.includes(c)) { if (j.cristaux < p) return; j.cristaux -= p; j.achats.push(c); son('ouvre'); j.chapeau = c; } else j.chapeau = j.chapeau === c ? '' : c; garder(); boutique(); });
}

/* ---------- parents ---------- */
function parents() {
  const vus = ITEMS.filter(i => j.mots[i.id]), acquis = vus.filter(i => j.mots[i.id].b >= 3), durs = vus.filter(i => j.mots[i.id].b <= 1 && j.mots[i.id].vu > 2).slice(0, 8), s = Object.entries(j.sons).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const barre = (n, x) => `<div class="barre"><span>${n}</span><div class="jauge" style="height:14px"><i style="width:${x * 5}%"></i></div><span>${Math.floor(x)}</span></div>`;
  ecran(`<div class="tete"><button class="rond" id="ret" aria-label="Retour">←</button><h2 class="g">Progrès de ${esc(j.nom)}</h2></div>
  <div class="panneau"><h2>Niveau sur 20</h2>${barre('Comprendre', j.ecoute)}${barre('Parler', j.parle)}<p>${acquis.length} mots et phrases acquis, ${vus.length} rencontrés sur ${ITEMS.length}, en ${j.missions} mission${j.missions > 1 ? 's' : ''}.</p></div>
  ${s.length ? `<div class="panneau"><h2>Sons à travailler</h2><ul>${s.map(x => `<li>${SONS[x[0]] || ''}</li>`).join('')}</ul></div>` : ''}${durs.length ? `<div class="panneau"><h2>Mots difficiles</h2><p>${durs.map(i => `${esc(i.en)} (${esc(i.fr)})`).join(', ')}</p></div>` : ''}
  <div class="panneau"><h2>Changer d’appareil</h2><p>Les progrès sont gardés sur cet appareil. Pour continuer ailleurs, copie ce code puis colle-le sur l’autre appareil.</p><p style="margin-top:12px"><button class="b s" id="code">Copier le code</button></p></div>
  <div class="panneau"><h2>Bon à savoir</h2><p>La voix est analysée sur l’appareil : elle n’est ni envoyée ni enregistrée. Dix minutes par jour valent mieux qu’une heure par semaine.${voixDispo('en') ? '' : ' <b>Attention : aucune voix anglaise n’est installée sur cet appareil. Ajoutez-la dans ses réglages de synthèse vocale.</b>'}${stockage ? '' : ' <b>La sauvegarde est bloquée par ce navigateur (navigation privée ?).</b>'}</p></div><p style="text-align:center"><button class="b d" id="sup">Supprimer ce joueur</button></p>`);
  $('#ret').onclick = () => carte();
  $('#code').onclick = async () => { let b = ''; new TextEncoder().encode(JSON.stringify(j)).forEach(c => b += String.fromCharCode(c)); const code = btoa(b); try { await navigator.clipboard.writeText(code); $('#code').textContent = 'Code copié !'; } catch { dialogue(`<h2>Copie ce code</h2><textarea rows="5" readonly>${code}</textarea>`, [['Fermer']]); } };
  $('#sup').onclick = () => dialogue(`<h2>Supprimer ${esc(j.nom)} ?</h2><p>Tous ses progrès seront perdus.</p>`, [['Annuler'], ['Supprimer', () => { sauve.joueurs = sauve.joueurs.filter(x => x !== j); garder(); accueil(); }, 'd']]);
}

/* ---------- démarrage ---------- */
async function demarrage() {
  accueil();
  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready;
      // Un seul rechargement, pour activer l'analyse rapide sur plusieurs cœurs
      if (!self.crossOriginIsolated && !sessionStorage.zibo) { sessionStorage.zibo = 1; location.reload(); return; }
    } catch {}
  }
  E.demarrer(bandeau); bandeau();
}
demarrage();
if (location.hostname === 'localhost') window.__zibo = { E, N, get j() { return j; }, garder, carte, mission, salle, mesurer, juger, deviner, MOTS, TOUTES };
