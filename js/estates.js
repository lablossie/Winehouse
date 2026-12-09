// Wijnhuizen die waarschijnlijk dezelfde zijn: "Le Fonti" en "Le Fonti di Panzano".
const GENERIC = new Set([
  'de', 'di', 'da', 'del', 'della', 'la', 'le', 'les', 'il', 'el', 'los', 'las', 'van', 'von', 'du', 'des', 'the', 'et', 'e', 'y', 'dos', 'do',
  'chateau', 'domaine', 'domaines', 'weingut', 'bodega', 'bodegas', 'tenuta', 'azienda', 'agricola', 'cantina', 'cantine', 'fattoria', 'castello', 'maison', 'vignobles', 'cave', 'estate', 'winery', 'vineyards', 'casa', 'quinta', 'podere', 'schloss', 'clos', 'cellars',
]);

const fold = (x) => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function estateTokens(name) {
  return fold(name).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
}

const meaningful = (tokens) => tokens.filter((t) => !GENERIC.has(t));

function related(a, b) {
  const ta = estateTokens(a);
  const tb = estateTokens(b);
  if (ta.join(' ') === tb.join(' ')) return true;
  const [s, l] = ta.length <= tb.length ? [ta, tb] : [tb, ta];
  const ms = meaningful(s);
  if (!ms.length) return false;
  // alle betekenisvolle woorden van de korte naam zitten in de lange, en ze beginnen hetzelfde
  return ms.every((t) => l.includes(t)) && ms[0] === meaningful(l)[0];
}

/** -> [{ country, names: [{name, count}], target }] voor groepen met 2 of meer varianten */
export function estateGroups(inventory) {
  const byKey = new Map(); // country|estate -> count
  for (const w of inventory) {
    if (!w.estate) continue;
    const k = `${w.country || ''}|${w.estate}`;
    byKey.set(k, (byKey.get(k) || 0) + 1);
  }
  const items = [...byKey].map(([k, count]) => {
    const i = k.indexOf('|');
    return { country: k.slice(0, i), name: k.slice(i + 1), count };
  });
  const parent = items.map((_, i) => i);
  const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      if (items[i].country === items[j].country && related(items[i].name, items[j].name)) parent[find(i)] = find(j);
    }
  }
  const groups = new Map();
  items.forEach((it, i) => {
    const r = find(i);
    if (!groups.has(r)) groups.set(r, []);
    groups.get(r).push(it);
  });
  return [...groups.values()]
    .filter((g) => g.length > 1)
    .map((g) => {
      const names = g.map(({ name, count }) => ({ name, count })).sort((a, b) => b.name.length - a.name.length);
      return { country: g[0].country, names, target: names[0].name };
    });
}
