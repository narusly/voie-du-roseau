// Petits outils d'affichage partagés.
export const $ = (s, r = document) => r.querySelector(s);
export const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** Espaces insécables de la typographie française. */
export const typo = (h) => h.replace(/ ([!?;:»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
export const poser = (el, h) => { el.innerHTML = typo(h); return el; };
export const minus = (x) => x[0].toLowerCase() + x.slice(1);
export const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
export const duree = (sec) => { const m = Math.floor(sec / 60), s = Math.round(sec % 60); return m ? `${m} min${s ? ` ${String(s).padStart(2, '0')}` : ''}` : `${s} s`; };
export const auHasard = (l) => l[Math.floor(Math.random() * l.length)];
export const doux = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

const I = {
  combat: '<path d="M5 4l9 10M19 4l-9 10M4 15l5 5M20 15l-5 5M6.5 17.5L4 20M17.5 17.5L20 20"/>',
  voies: '<path d="M6 20c0-5 12-4 12-9S8 8 8 4"/><circle cx="8" cy="4" r="1.6"/><circle cx="6" cy="20" r="1.6"/>',
  tech: '<path d="M7 3h12v15a3 3 0 0 1-3 3H6a3 3 0 0 0 3-3V5a2 2 0 1 0-4 0v3h4M12 8h4M12 12h4"/>',
  progres: '<path d="M3 20h18M5 16l5-6 4 3 6-8"/>',
  reglages: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/>',
  fermer: '<path d="M6 6l12 12M18 6L6 18"/>', pause: '<path d="M9 5v14M15 5v14"/>', jouer: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>',
  passer: '<path d="M6 5l8 7-8 7zM18 5v14"/>', cadenas: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  coche: '<path d="M5 12.5l4.5 4.5L19 7"/>', chevron: '<path d="M9 5l7 7-7 7"/>', aide: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.7-.9 1.4M12 16.6v.2"/>',
};
export const icone = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
export const flammeSvg = (vive) => `<svg class="flamme ${vive ? 'vive' : ''}" viewBox="0 0 32 36" aria-hidden="true"><path class="f1" d="M16 2c2 6 11 10 11 20a11 11 0 0 1-22 0c0-5 3-7 4-11 2 2 3 3 3 5 3-3 5-8 4-14z"/><path class="f2" d="M16 17c1 4 5 5 5 10a5 5 0 0 1-10 0c0-4 4-5 5-10z"/></svg>`;
export const tropheeSvg = ([c, o], ok) => `<svg class="coupe" viewBox="0 0 40 40" aria-hidden="true"><g stroke="var(--trait)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" fill="${ok ? c : 'var(--creux)'}"><path d="M11 9H5q0 9 8 10M29 9h6q0 9-8 10" fill="none"/><path d="M10 5h20v9q0 11-10 12Q10 25 10 14z"/><path d="M22 5h8v9q0 11-10 12Q25 18 22 5z" fill="${ok ? o : 'var(--creux)'}" stroke="none"/><path d="M10 5h20v9q0 11-10 12Q10 25 10 14z" fill="none"/><path d="M17 26h6v5h5v4H12v-4h5z"/></g></svg>`;
export const ceintureSvg = (c) => `<svg class="noeud" viewBox="0 0 44 30" aria-hidden="true"><g stroke="#14201f" stroke-width="2.4" stroke-linejoin="round" fill="${c}"><path d="M2 8h40v8H2z"/><path d="M20 14L11 28l7 1 6-13zM24 14l9 14-7 1-6-13z"/><rect x="16" y="6" width="12" height="12" rx="4"/></g></svg>`;

let minuterie;
export function toast(msg) {
  const t = $('#toast');
  poser(t, esc(msg)); t.classList.add('on');
  clearTimeout(minuterie); minuterie = setTimeout(() => t.classList.remove('on'), 3800);
}
