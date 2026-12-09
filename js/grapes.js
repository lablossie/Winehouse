// Vaste lijst druivensoorten. Alles wat de gebruiker of de AI invoert wordt hierop
// teruggebracht, zodat "Spätburgunder", "Pinot Nero" en "Pinot Noir" allemaal
// "Pinot Noir" worden. Een blend is gewoon meerdere druiven.
//
// [naam, kleur, [andere namen...]]  (andere namen zonder accenten, kleine letters)

const GRAPE_DEFS = [
  // wit
  ['Chardonnay', 'wit', ['chardonnay', 'morillon', 'auxerrois blanc']],
  ['Sauvignon Blanc', 'wit', ['sauvignon blanc', 'sauvignon', 'fume blanc']],
  ['Riesling', 'wit', ['riesling', 'rheinriesling', 'weisser riesling']],
  ['Chenin Blanc', 'wit', ['chenin blanc', 'chenin', 'steen', 'pineau de la loire']],
  ['Pinot Gris', 'wit', ['pinot gris', 'pinot grigio', 'grauburgunder', 'grauer burgunder', 'rulander', 'grigio']],
  ['Pinot Blanc', 'wit', ['pinot blanc', 'pinot bianco', 'weissburgunder', 'weisser burgunder', 'klevner', 'auxerrois']],
  ['Gewürztraminer', 'wit', ['gewurztraminer', 'traminer', 'savagnin rose']],
  ['Viognier', 'wit', ['viognier']],
  ['Grüner Veltliner', 'wit', ['gruner veltliner', 'veltliner', 'gruner']],
  ['Albariño', 'wit', ['albarino', 'alvarinho']],
  ['Verdejo', 'wit', ['verdejo']],
  ['Muscat', 'wit', ['muscat', 'moscato', 'muskateller', 'moscatel', 'muscat blanc', 'muscat a petits grains', 'gelber muskateller']],
  ['Silvaner', 'wit', ['silvaner', 'sylvaner']],
  ['Müller-Thurgau', 'wit', ['muller-thurgau', 'muller thurgau', 'rivaner']],
  ['Scheurebe', 'wit', ['scheurebe']],
  ['Kerner', 'wit', ['kerner']],
  ['Elbling', 'wit', ['elbling']],
  ['Gutedel', 'wit', ['gutedel', 'chasselas', 'fendant']],
  ['Sémillon', 'wit', ['semillon']],
  ['Marsanne', 'wit', ['marsanne']],
  ['Roussanne', 'wit', ['roussanne']],
  ['Trebbiano', 'wit', ['trebbiano', 'ugni blanc', 'procanico']],
  ['Garganega', 'wit', ['garganega']],
  ['Vermentino', 'wit', ['vermentino', 'rolle', 'pigato', 'favorita']],
  ['Fiano', 'wit', ['fiano']],
  ['Greco', 'wit', ['greco']],
  ['Glera', 'wit', ['glera', 'prosecco']],
  ['Cortese', 'wit', ['cortese']],
  ['Arneis', 'wit', ['arneis']],
  ['Verdicchio', 'wit', ['verdicchio']],
  ['Furmint', 'wit', ['furmint']],
  ['Melon de Bourgogne', 'wit', ['melon de bourgogne', 'melon', 'muscadet']],
  ['Folle Blanche', 'wit', ['folle blanche']],
  ['Colombard', 'wit', ['colombard']],
  ['Macabeo', 'wit', ['macabeo', 'viura']],
  ['Xarel·lo', 'wit', ['xarello', 'xarel-lo', 'xarel lo']],
  ['Parellada', 'wit', ['parellada']],
  ['Godello', 'wit', ['godello']],
  ['Airén', 'wit', ['airen']],
  ['Assyrtiko', 'wit', ['assyrtiko']],
  ['Torrontés', 'wit', ['torrontes']],
  ['Pinot Meunier', 'rood', ['pinot meunier', 'meunier', 'schwarzriesling', 'mullerrebe']],
  // rood
  ['Pinot Noir', 'rood', ['pinot noir', 'spatburgunder', 'pinot nero', 'blauburgunder', 'blauer spatburgunder', 'pinot nero', 'burgunder', 'pinot']],
  ['Cabernet Sauvignon', 'rood', ['cabernet sauvignon', 'cabernet-sauvignon', 'cab sauv', 'cabernet s']],
  ['Merlot', 'rood', ['merlot']],
  ['Cabernet Franc', 'rood', ['cabernet franc', 'cab franc', 'breton']],
  ['Syrah', 'rood', ['syrah', 'shiraz']],
  ['Grenache', 'rood', ['grenache', 'garnacha', 'cannonau', 'grenache noir', 'garnacha tinta']],
  ['Mourvèdre', 'rood', ['mourvedre', 'monastrell', 'mataro']],
  ['Carignan', 'rood', ['carignan', 'carignane', 'carinena', 'carignano', 'mazuelo', 'samso']],
  ['Cinsault', 'rood', ['cinsault', 'cinsaut']],
  ['Tempranillo', 'rood', ['tempranillo', 'tinta roriz', 'aragonez', 'tinto fino', 'cencibel', 'tinta del pais', 'ull de llebre']],
  ['Sangiovese', 'rood', ['sangiovese', 'brunello', 'prugnolo gentile', 'morellino']],
  ['Nebbiolo', 'rood', ['nebbiolo', 'spanna', 'chiavennasca']],
  ['Barbera', 'rood', ['barbera']],
  ['Dolcetto', 'rood', ['dolcetto']],
  ['Corvina', 'rood', ['corvina', 'corvinone', 'rondinella', 'molinara']],
  ['Montepulciano', 'rood', ['montepulciano']],
  ['Nero d\'Avola', 'rood', ['nero d\'avola', 'nero davola', 'calabrese']],
  ['Nerello Mascalese', 'rood', ['nerello mascalese', 'nerello']],
  ['Primitivo', 'rood', ['primitivo', 'zinfandel', 'zin']],
  ['Aglianico', 'rood', ['aglianico']],
  ['Negroamaro', 'rood', ['negroamaro']],
  ['Lagrein', 'rood', ['lagrein']],
  ['Teroldego', 'rood', ['teroldego']],
  ['Malbec', 'rood', ['malbec', 'cot']],
  ['Carménère', 'rood', ['carmenere']],
  ['Pinotage', 'rood', ['pinotage']],
  ['Gamay', 'rood', ['gamay']],
  ['Zweigelt', 'rood', ['zweigelt', 'rotburger']],
  ['Blaufränkisch', 'rood', ['blaufrankisch', 'lemberger', 'kekfrankos', 'franconia']],
  ['Sankt Laurent', 'rood', ['sankt laurent', 'st. laurent', 'saint laurent', 'st laurent']],
  ['Dornfelder', 'rood', ['dornfelder']],
  ['Portugieser', 'rood', ['portugieser', 'blauer portugieser']],
  ['Tannat', 'rood', ['tannat']],
  ['Touriga Nacional', 'rood', ['touriga nacional', 'touriga']],
  ['Petit Verdot', 'rood', ['petit verdot']],
  ['Mencía', 'rood', ['mencia']],
  ['Bobal', 'rood', ['bobal']],
  ['Graciano', 'rood', ['graciano']],
  ['Pinot Noir Précoce', 'rood', ['fruhburgunder', 'pinot noir precoce']],
];

export const GRAPES = GRAPE_DEFS.map(([name, kleur, aliases]) => ({ name, kleur, aliases: aliases.map(fold) }));
export const GRAPE_NAMES = GRAPES.map((g) => g.name);

function fold(s) {
  return String(s == null ? '' : s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/[’`]/g, "'")
    .trim();
}

// Alle losse namen -> druif, voor snelle opzoeking (langste naam eerst bij "bevat").
const ALIAS = new Map();
for (const g of GRAPES) {
  ALIAS.set(fold(g.name), g.name);
  for (const a of g.aliases) if (!ALIAS.has(a)) ALIAS.set(a, g.name);
}
const ALIAS_SORTED = [...ALIAS.keys()].filter((a) => a.length >= 5).sort((a, b) => b.length - a.length);

/** Eén druivennaam (vrije tekst) -> naam uit de lijst, of '' als hij er niet in staat. */
export function normalizeGrape(input) {
  let t = fold(input)
    .replace(/\(.*?\)/g, ' ')
    .replace(/\d+\s*%/g, ' ')
    .replace(/\b(blend|cuvee|assemblage|rebe|trauben)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!t) return '';
  if (ALIAS.has(t)) return ALIAS.get(t);
  for (const a of ALIAS_SORTED) if (t.includes(a)) return ALIAS.get(a);
  return '';
}

/** Splitst "Grenache, Syrah & Mourvèdre" in losse stukjes. */
export function splitGrapes(text) {
  return String(text == null ? '' : text)
    .split(/[,;/&+]|\ben\b|\band\b|\bund\b|\bet\b|\s-\s/i)
    .map((x) => x.trim())
    .filter(Boolean);
}

/** Geeft { known: [namen uit de lijst], unknown: [teksten die niet passen] }. */
export function parseGrapes(text) {
  const known = [];
  const unknown = [];
  for (const part of splitGrapes(text)) {
    const g = normalizeGrape(part);
    if (g) {
      if (!known.includes(g)) known.push(g);
    } else if (!unknown.includes(part)) {
      unknown.push(part);
    }
  }
  return { known, unknown };
}

/** Tekst die in de wijn wordt opgeslagen: bekende druiven, daarna onbekende (zodat niets verdwijnt). */
export function grapeString(text) {
  const { known, unknown } = parseGrapes(text);
  return [...known, ...unknown].join(', ');
}

/** Alleen wat in de lijst staat (voor AI-uitkomsten: nooit iets verzinnen). */
export function knownGrapeString(text) {
  return parseGrapes(text).known.join(', ');
}

/** Normaliseert de druif van een wijn in place. true = er is iets veranderd. */
export function cleanWineGrapes(w) {
  if (!w.grapeVariety) return false;
  const next = grapeString(w.grapeVariety);
  if (next && next !== w.grapeVariety) {
    w.grapeVariety = next;
    return true;
  }
  return false;
}

export function grapeNeedsReview(w) {
  return !!w.grapeVariety && parseGrapes(w.grapeVariety).unknown.length > 0;
}

/** Opties voor het "druif toevoegen"-keuzemenu (zonder wat al gekozen is). */
export function grapeAddOptionsHTML(selected, esc) {
  const group = (kleur, label) =>
    `<optgroup label="${label}">${GRAPES.filter((g) => g.kleur === kleur && !selected.includes(g.name))
      .map((g) => `<option value="${esc(g.name)}">${esc(g.name)}</option>`)
      .join('')}</optgroup>`;
  return `<option value="">+ Druif toevoegen…</option>${group('rood', 'Rood')}${group('wit', 'Wit')}<option value="__other">Anders…</option>`;
}

export function grapePromptList() {
  return GRAPE_NAMES.join(', ');
}
