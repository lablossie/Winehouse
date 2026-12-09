// Gegevens voor de proefnotitie: kleuren, aroma's, schalen en het aromawiel.
// De opbouw (uiterlijk, neus, smaak, oordeel) volgt de gangbare systematische
// proefmethode; de termen zijn gewone Nederlandse wijntermen.

export const TYPE_LABELS = { wit: 'Wit', rose: 'Rosé', rood: 'Rood' };

export function typeForColor(color) {
  if (color === 'White') return 'wit';
  if (color === 'Rosé') return 'rose';
  return 'rood';
}

export const COLORS = {
  wit: [
    { name: 'Groengeel', hint: 'Jong en fris', color: '#d6da74' },
    { name: 'Citroengeel', hint: 'Jong tot middelmatig', color: '#ead865' },
    { name: 'Goudgeel', hint: 'Rijper, vol', color: '#dfb33c' },
    { name: 'Amber', hint: 'Oud of geoxideerd', color: '#c4862a' },
    { name: 'Bruin', hint: 'Zeer oud', color: '#7a4a22' },
  ],
  rose: [
    { name: 'Roze', hint: 'Licht en fris', color: '#e8a0b4' },
    { name: 'Zalm', hint: 'Oranje-roze', color: '#e79a7a' },
    { name: 'Oranje', hint: 'Rijper', color: '#d9783a' },
  ],
  rood: [
    { name: 'Paars', hint: 'Jong, blauwe rand', color: '#4d1747' },
    { name: 'Robijnrood', hint: 'Helder rood', color: '#9b1230' },
    { name: 'Granaatrood', hint: 'Roodbruine rand, ouder', color: '#8a2a1c' },
    { name: 'Bruinrood', hint: 'Oranje tot bruin, rijp', color: '#7a3d1e' },
    { name: 'Bruin', hint: 'Zeer oud', color: '#5b3a22' },
  ],
};

export const APPEARANCE_INTENSITY = ['Licht', 'Gemiddeld', 'Diep'];
export const NOSE_INTENSITY = ['Licht', 'Gemiddeld', 'Sterk'];

// Aroma-groepen (vakken in het wiel) met de aroma's die erbij horen.
export const GROUPS = {
  bloemig: { label: 'Bloemig', color: '#7c5a8a', aromas: ['Bloesem', 'Roos', 'Viooltje', 'Vlierbloesem', 'Kamille'] },
  citrus: { label: 'Citrus', color: '#b5a935', aromas: ['Grapefruit', 'Citroen', 'Limoen', 'Sinaasappelschil'] },
  groenfruit: { label: 'Groen fruit', color: '#6f9a4a', aromas: ['Appel', 'Peer', 'Kruisbes', 'Kweepeer', 'Druif'] },
  steenfruit: { label: 'Steenfruit', color: '#c88a3a', aromas: ['Perzik', 'Abrikoos', 'Nectarine'] },
  tropisch: { label: 'Tropisch', color: '#c9742a', aromas: ['Banaan', 'Lychee', 'Mango', 'Meloen', 'Passievrucht', 'Ananas'] },
  roodfruit: { label: 'Rood fruit', color: '#b23a48', aromas: ['Aalbes', 'Cranberry', 'Framboos', 'Aardbei', 'Rode kers', 'Rode pruim'] },
  zwartfruit: { label: 'Zwart fruit', color: '#4e3a6e', aromas: ['Zwarte bes', 'Braam', 'Blauwe bes', 'Zwarte kers', 'Blauwe pruim'] },
  gedroogd: { label: 'Gedroogd', color: '#8a5a3a', aromas: ['Vijg', 'Gedroogde pruim', 'Rozijn', 'Kirsch', 'Gekookt fruit'] },
  groen: { label: 'Groen', color: '#4f7a4a', aromas: ['Groene paprika', 'Gras', 'Tomatenblad', 'Asperge', 'Munt', 'Eucalyptus', 'Venkel', 'Dille'] },
  specerij: { label: 'Specerij', color: '#a8742a', aromas: ['Zwarte peper', 'Witte peper', 'Zoethout'] },
  eik: { label: 'Eik', color: '#7a5a3a', aromas: ['Vanille', 'Kruidnagel', 'Nootmuskaat', 'Kokos', 'Ceder', 'Rook', 'Chocolade', 'Koffie'] },
  gist: { label: 'Gist', color: '#9a7a50', aromas: ['Brood', 'Toast', 'Brioche', 'Gebak', 'Kaas', 'Boter', 'Room'] },
  rijpingrood: { label: 'Rijping', color: '#6a5a4a', aromas: ['Leer', 'Tabak', 'Bosgrond', 'Paddenstoel', 'Wild', 'Karamel', 'Teer'] },
  rijpingwit: { label: 'Rijping', color: '#6a5a4a', aromas: ['Honing', 'Kaneel', 'Noten', 'Marmelade', 'Hooi', 'Kerosine', 'Gedroogde abrikoos'] },
  aards: { label: 'Aards', color: '#5a6a5a', aromas: ['Natte steen', 'Vuursteen', 'Aarde', 'Stal'] },
};

export const GROUP_SETS = {
  rood: ['bloemig', 'roodfruit', 'zwartfruit', 'gedroogd', 'groen', 'specerij', 'eik', 'rijpingrood', 'aards'],
  wit: ['bloemig', 'citrus', 'groenfruit', 'steenfruit', 'tropisch', 'groen', 'eik', 'gist', 'rijpingwit'],
  rose: ['bloemig', 'roodfruit', 'citrus', 'steenfruit', 'tropisch', 'groen', 'specerij', 'eik', 'rijpingwit'],
};

export function groupsFor(type) {
  return (GROUP_SETS[type] || GROUP_SETS.rood).map((key) => ({ key, ...GROUPS[key] }));
}

// Schalen bij "Smaak". Eerste optie = laagste niveau.
export const PALATE_SCALES = [
  { key: 'sweetness', label: 'Zoetheid', options: ['Droog', 'Iets zoet', 'Halfzoet', 'Zoet'] },
  { key: 'acidity', label: 'Zuurgraad', options: ['Laag', 'Gemiddeld', 'Hoog'] },
  { key: 'tannin', label: 'Tannine (de droge, ruwe grip)', options: ['Laag', 'Gemiddeld', 'Hoog'], redOnly: true },
  { key: 'alcohol', label: 'Alcohol', options: ['Laag', 'Gemiddeld', 'Hoog'] },
  { key: 'body', label: 'Body (hoe zwaar voelt hij)', options: ['Licht', 'Gemiddeld', 'Vol'] },
  { key: 'intensity', label: 'Smaakintensiteit', options: ['Licht', 'Gemiddeld', 'Sterk'] },
  { key: 'finish', label: 'Afdronk (hoe lang blijft de smaak)', options: ['Kort', 'Gemiddeld', 'Lang'] },
];

export const QUALITY = ['Fout in wijn', 'Slecht', 'Redelijk', 'Goed', 'Heel goed', 'Voortreffelijk'];
export const READY = ['Nu drinken', 'Kan nog rijpen', 'Te jong', 'Te oud'];

export function emptyTasting(type) {
  return {
    appearance: { type, color: '', intensity: '' },
    nose: { intensity: '', aromas: [] },
    palate: { sweetness: '', acidity: '', tannin: '', alcohol: '', body: '', intensity: '', finish: '', aromas: [] },
    conclusion: { quality: '', ready: '', rating: 0, note: '', rebuy: '' },
  };
}

/** Maakt een volledige kopie met alle velden, ook als er een oudere/halve notitie in zit. */
export function normalizeTasting(t, type) {
  const base = emptyTasting(type);
  if (!t) return base;
  return {
    appearance: { ...base.appearance, ...(t.appearance || {}) },
    nose: { ...base.nose, ...(t.nose || {}), aromas: [...((t.nose && t.nose.aromas) || [])] },
    palate: { ...base.palate, ...(t.palate || {}), aromas: [...((t.palate && t.palate.aromas) || [])] },
    conclusion: { ...base.conclusion, ...(t.conclusion || {}) },
  };
}

export function colorHex(type, name) {
  const c = (COLORS[type] || []).find((x) => x.name === name);
  return c ? c.color : '';
}

export function countsByGroup(groups, aromas) {
  const out = {};
  for (const g of groups) out[g.key] = g.aromas.filter((a) => aromas.includes(a)).length;
  return out;
}

/** Het aromawiel als svg-tekst. Elk vak is aantikbaar (data-action="tasting-group"). */
export function wheelSVG(groups, selectedKey, counts, centerLabel, total) {
  const cx = 170;
  const cy = 170;
  const ri = 50;
  const ro = 158;
  const n = groups.length;
  const span = 360 / n;
  const pt = (r, a) => {
    const rad = (a * Math.PI) / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  };
  let out = '';
  groups.forEach((g, i) => {
    const sel = g.key === selectedKey;
    const R = sel ? ro + 8 : ro;
    const a0 = -90 + i * span + 1.2;
    const a1 = -90 + (i + 1) * span - 1.2;
    const [x0, y0] = pt(R, a0);
    const [x1, y1] = pt(R, a1);
    const [x2, y2] = pt(ri, a1);
    const [x3, y3] = pt(ri, a0);
    const d = `M${x0.toFixed(1)} ${y0.toFixed(1)}A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}A${ri} ${ri} 0 0 0 ${x3.toFixed(1)} ${y3.toFixed(1)}Z`;
    const [lx, ly] = pt(sel ? 110 : 106, -90 + i * span + span / 2);
    out += `<g data-action="tasting-group" data-value="${g.key}" style="cursor:pointer" role="button" aria-label="${g.label}">
      <path d="${d}" fill="${g.color}" fill-opacity="${sel ? 1 : 0.55}" ${sel ? 'stroke="#c3a56b" stroke-width="3"' : ''}/>
      <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="${sel ? 600 : 500}" fill="#efe6d3" pointer-events="none">${g.label}</text>
    </g>`;
    if (counts[g.key] > 0) {
      const [bx, by] = pt(142, -90 + i * span + span / 2);
      out += `<g pointer-events="none"><circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="10" fill="#c3a56b"/><text x="${bx.toFixed(1)}" y="${(by + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#15181a">${counts[g.key]}</text></g>`;
    }
  });
  out += `<circle cx="${cx}" cy="${cy}" r="44" fill="#15181a" stroke="#333c39" pointer-events="none"/>
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="13" font-weight="600" fill="#c3a56b" pointer-events="none">${centerLabel}</text>
    <text x="${cx}" y="${cy + 13}" text-anchor="middle" font-size="11" fill="#8d968f" pointer-events="none">${total} gekozen</text>`;
  return `<svg width="290" height="290" viewBox="0 0 340 340" role="group" aria-label="Aromawiel">${out}</svg>`;
}

// ---------------------------------------------------------------------------
// Hint: welke aroma's horen bij deze wijn?
// ---------------------------------------------------------------------------
// Typische aroma's per druif (namen uit GROUPS). De eerste drie zijn de
// "kernaroma's": die moet je er echt uit kunnen halen.
const GRAPE_AROMAS = {
  Chardonnay: ['Appel', 'Citroen', 'Boter', 'Vanille', 'Perzik', 'Toast'],
  'Sauvignon Blanc': ['Kruisbes', 'Grapefruit', 'Gras', 'Passievrucht', 'Groene paprika'],
  Riesling: ['Citroen', 'Perzik', 'Kerosine', 'Natte steen', 'Appel', 'Honing'],
  'Chenin Blanc': ['Kweepeer', 'Appel', 'Honing', 'Peer', 'Wol'],
  'Pinot Gris': ['Peer', 'Appel', 'Honing', 'Kruidnagel'],
  Gewürztraminer: ['Lychee', 'Roos', 'Gember', 'Perzik'],
  Viognier: ['Abrikoos', 'Perzik', 'Viooltje', 'Bloesem'],
  'Grüner Veltliner': ['Witte peper', 'Grapefruit', 'Appel', 'Groene paprika'],
  Albariño: ['Citroen', 'Perzik', 'Grapefruit', 'Natte steen'],
  Muscat: ['Druif', 'Roos', 'Perzik', 'Sinaasappelschil'],
  Sémillon: ['Honing', 'Perzik', 'Citroen', 'Marmelade'],
  Glera: ['Appel', 'Peer', 'Bloesem'],
  'Pinot Noir': ['Rode kers', 'Framboos', 'Aardbei', 'Bosgrond', 'Paddenstoel'],
  'Cabernet Sauvignon': ['Zwarte bes', 'Ceder', 'Groene paprika', 'Vanille', 'Tabak'],
  Merlot: ['Rode pruim', 'Zwarte kers', 'Chocolade', 'Vanille'],
  'Cabernet Franc': ['Framboos', 'Groene paprika', 'Potlood', 'Viooltje'],
  Syrah: ['Zwarte peper', 'Braam', 'Blauwe bes', 'Rook', 'Viooltje'],
  Grenache: ['Aardbei', 'Framboos', 'Zwarte peper', 'Kruidnagel'],
  Tempranillo: ['Zwarte kers', 'Leer', 'Tabak', 'Vanille', 'Kokos'],
  Sangiovese: ['Rode kers', 'Rode pruim', 'Tabak', 'Leer', 'Viooltje'],
  Nebbiolo: ['Rode kers', 'Roos', 'Teer', 'Leer', 'Viooltje'],
  Barbera: ['Zwarte kers', 'Rode kers', 'Rode pruim'],
  Malbec: ['Blauwe pruim', 'Braam', 'Viooltje', 'Chocolade'],
  Gamay: ['Aardbei', 'Framboos', 'Banaan', 'Viooltje'],
  Zweigelt: ['Zwarte kers', 'Zwarte peper', 'Rode kers'],
  Primitivo: ['Gedroogde pruim', 'Zwarte kers', 'Vijg', 'Zoethout'],
  Mourvèdre: ['Braam', 'Leer', 'Wild', 'Zwarte peper'],
  Carménère: ['Groene paprika', 'Zwarte kers', 'Zwarte peper'],
  Pinotage: ['Braam', 'Rook', 'Banaan'],
};

const fold = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/**
 * hintFor({grapes, flavorProfile}, type) ->
 *   { items: [{aroma, group, groupKey, key}], source }
 * Alleen aroma's die in het wiel van dit wijntype voorkomen.
 */
export function hintFor(info, type) {
  const groups = groupsFor(type);
  const where = new Map(); // aroma -> groep
  for (const g of groups) for (const a of g.aromas) where.set(fold(a), { aroma: a, group: g.label, groupKey: g.key });

  const fromProfile = [];
  for (const raw of (info && info.flavorProfile) || []) {
    const f = fold(raw);
    for (const [k, v] of where) {
      if ((f === k || f.includes(k)) && !fromProfile.some((x) => x.aroma === v.aroma)) fromProfile.push(v);
    }
  }
  const fromGrape = [];
  const grapes = String((info && info.grapeVariety) || '').split(/[,&]/).map((x) => x.trim()).filter(Boolean);
  const keyFromGrape = [];
  for (const gr of grapes) {
    (GRAPE_AROMAS[gr] || []).forEach((a, i) => {
      const v = where.get(fold(a));
      if (v && !fromGrape.some((x) => x.aroma === v.aroma)) {
        fromGrape.push(v);
        if (i < 3) keyFromGrape.push(v.aroma);
      }
    });
  }
  const keys = new Set(fromProfile.length ? fromProfile.map((x) => x.aroma) : keyFromGrape);
  if (fromProfile.length) keyFromGrape.slice(0, 2).forEach((a) => keys.add(a));
  const seen = new Set();
  const items = [];
  for (const v of [...fromProfile, ...fromGrape]) {
    if (seen.has(v.aroma)) continue;
    seen.add(v.aroma);
    items.push({ ...v, key: keys.has(v.aroma) });
  }
  items.sort((a, b) => Number(b.key) - Number(a.key));
  return { items, source: fromProfile.length ? 'profiel' : 'druif' };
}
