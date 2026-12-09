// Slim zoeken in de voorraad: hoofdletters, accenten en volgorde maken niet uit,
// en je kunt woorden uit naam, domein, druif, streek, land of jaartal combineren.

const STOPWORDS = new Set([
  'chateau', 'domaine', 'weingut', 'weinhaus', 'bodega', 'bodegas', 'cantina', 'tenuta', 'azienda', 'maison',
  'de', 'la', 'le', 'les', 'du', 'des', 'di', 'del', 'della', 'von', 'van', 'the', 'and', 'et', 'wine', 'wines', 'vin', 'vino', 'wein',
  'cuvee', 'reserve', 'riserva', 'reserva', 'grand', 'cru', 'aoc', 'doc', 'docg', 'igt',
]);

export function fold(s) {
  return String(s == null ? '' : s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss');
}

export function tokens(s) {
  return fold(s)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

import { GRAPES, parseGrapes } from './grapes.js';

// Andere namen van de druiven van deze wijn (Pinot Noir -> Spätburgunder, Pinot Nero…)
function grapeAliasTokens(w) {
  const out = [];
  for (const name of parseGrapes(w.grapeVariety).known) {
    const g = GRAPES.find((x) => x.name === name);
    if (g) for (const a of g.aliases) out.push(...tokens(a));
  }
  return out;
}

function wineTokens(w) {
  return {
    main: [...tokens(w.name), ...tokens(w.estate)],
    other: [...tokens(w.grapeVariety), ...grapeAliasTokens(w), ...tokens(w.region), ...tokens(w.country), ...tokens(w.classification), ...tokens(w.vintage)],
  };
}

function tokenHits(tok, list) {
  return list.some((h) => h === tok || (tok.length >= 3 && h.startsWith(tok)) || (tok.length >= 4 && h.includes(tok)));
}

/** Zoekt wijnen op een getypte tekst. Alle woorden moeten voorkomen. Beste eerst. */
export function searchWines(inventory, query) {
  const qt = tokens(query);
  if (qt.length === 0) return [];
  const out = [];
  for (const w of inventory) {
    const t = wineTokens(w);
    let score = 0;
    let all = true;
    for (const tok of qt) {
      if (tokenHits(tok, t.main)) score += 2;
      else if (tokenHits(tok, t.other)) score += 1;
      else {
        all = false;
        break;
      }
    }
    if (all) out.push({ wine: w, score });
  }
  out.sort((a, b) => b.score - a.score || a.wine.name.localeCompare(b.wine.name, 'nl'));
  return out.map((x) => x.wine);
}

/**
 * Koppelt een herkende fles (uit een foto) aan de voorraad.
 * Geeft { wines: [...beste eerst], auto } terug; `auto` is de wijn die we
 * direct kunnen openen als de match duidelijk is.
 */
export function matchRecognized(inventory, item) {
  const want = [...new Set([...tokens(item.estate), ...tokens(item.name)])].filter((t) => t.length >= 3 && !STOPWORDS.has(t));
  if (want.length === 0) return { wines: [], auto: null };
  const scored = [];
  for (const w of inventory) {
    const t = wineTokens(w);
    const pool = [...t.main, ...t.other];
    const hit = want.filter((tok) => tokenHits(tok, pool)).length;
    const cov = hit / want.length;
    if (cov >= 0.5) scored.push({ wine: w, cov });
  }
  scored.sort((a, b) => b.cov - a.cov);
  const vintage = Number(item.vintage) || 0;
  const sameVintage = (w) => !vintage || Number(w.vintage) === vintage;
  const strong = scored.filter((s) => s.cov >= 0.75 && sameVintage(s.wine));
  const auto = strong.length === 1 ? strong[0].wine : null;
  return { wines: scored.map((s) => s.wine), auto };
}
