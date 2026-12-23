// Le personnage : un dessin SVG animé par des classes CSS.
export const zibo = (couleur = '#3fd6b0', chapeau = '') => `<div class="zibo" style="--z:${couleur}"><svg viewBox="0 0 200 220" role="img" aria-label="Zibo">
<ellipse class="ombre" cx="100" cy="211" rx="52" ry="7"/>
<g class="corps">
 <g class="jambes"><path class="jg" d="M80 172v26q-2 9-14 9"/><path class="jd" d="M120 172v26q2 9 14 9"/></g>
 <path class="bras bg" d="M46 128q-22 6-26 28"/><path class="bras bd" d="M154 128q22 6 26 28"/>
 <g class="antennes"><path d="M74 48Q66 22 52 16"/><path d="M126 48q8-26 22-32"/><circle cx="51" cy="15" r="9"/><circle cx="149" cy="15" r="9"/></g>
 <path class="peau" d="M100 38c42 0 62 32 62 74 0 44-22 70-62 70s-62-26-62-70c0-42 20-74 62-74z"/>
 <path class="ventre" d="M100 122c24 0 36 14 36 30 0 18-14 25-36 25s-36-7-36-25c0-16 12-30 36-30z"/>
 <circle class="tache" cx="58" cy="76" r="6"/><circle class="tache" cx="146" cy="138" r="7"/><circle class="tache" cx="137" cy="66" r="4.5"/>
 <g class="yeux"><circle cx="78" cy="88" r="18"/><circle cx="122" cy="88" r="18"/><g class="pup"><circle cx="80" cy="90" r="9"/><circle cx="120" cy="90" r="9"/></g><g class="reflet"><circle cx="83" cy="86" r="3"/><circle cx="123" cy="86" r="3"/></g></g>
 <g class="dodo"><path d="M62 90q16 12 32 0M106 90q16 12 32 0"/></g>
 <circle class="joue" cx="56" cy="110" r="8"/><circle class="joue" cx="144" cy="110" r="8"/>
 <path class="sourire" d="M84 114q16 15 32 0"/><path class="triste" d="M86 122q14-12 28 0"/><ellipse class="parle" cx="100" cy="118" rx="12" ry="9"/>
</g></svg>${chapeau ? `<span class="chapeau">${chapeau}</span>` : ''}<span class="objet"></span></div>`;
const OBJETS = { eat:'🍎', drink:'🥤', sing:'🎵', read:'📖', sleep:'💤', dance:'🎶', hello:'👋', goodbye:'👋', happy:'⭐', sad:'💧', swim:'🫧', fly:'☁️', love:'💚' };
export function animer(el, action, ms = 2600) {
  const z = el?.querySelector('.zibo'); if (!z) return;
  clearTimeout(z.t); z.className = 'zibo'; void z.offsetWidth; z.classList.add('a-' + action);
  const o = z.querySelector('.objet'); o.textContent = OBJETS[action] || ''; 
  if (ms) z.t = setTimeout(() => { z.className = 'zibo'; o.textContent = ''; }, ms);
}
export const COULEURS = { red:'#f0524f', blue:'#4a8df8', green:'#42c464', yellow:'#ffd23e', orange:'#ff9838', purple:'#a86bf5', black:'#4b4a5c', white:'#f4f4fb', brown:'#a5714b', pink:'#ff8fc0' };
