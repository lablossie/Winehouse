import { escapeHtml } from '../utils.js';
import {
  TYPE_LABELS,
  COLORS,
  APPEARANCE_INTENSITY,
  NOSE_INTENSITY,
  PALATE_SCALES,
  QUALITY,
  READY,
  groupsFor,
  countsByGroup,
  wheelSVG,
  hintFor,
} from '../tasting.js';

const STEP_INDEX = { 1: 0, 2: 1, 3: 2, '3b': 2, 4: 3 };
const STEP_NAMES = ['Uiterlijk', 'Neus', 'Smaak', 'Oordeel'];

function chipsHTML(path, options, selected) {
  return options
    .map(
      (o) =>
        `<button type="button" class="ts-chip ${o === selected ? 'on' : ''}" data-action="tasting-set" data-path="${path}" data-value="${escapeHtml(o)}">${escapeHtml(o)}</button>`
    )
    .join('');
}

function segmentedHTML(path, options, selected) {
  return `<div class="ts-seg">${options
    .map(
      (o) =>
        `<button type="button" class="ts-seg-btn ${o === selected ? 'on' : ''}" data-action="tasting-set" data-path="${path}" data-value="${escapeHtml(o)}">${escapeHtml(o)}</button>`
    )
    .join('')}</div>`;
}

function glassSVG(color) {
  return `<svg width="54" height="72" viewBox="0 0 60 80" aria-hidden="true">
    <path d="M14 6h32c3 18-1 32-16 36C15 38 11 24 14 6z" fill="#262d2b" stroke="#5b6360" stroke-width="2"/>
    <path d="M16.5 18h27c-.8 13-6.5 21-13.5 23-7-2-12.7-10-13.5-23z" fill="${color}"/>
    <path d="M20 20c-.5 7 1.5 12 5 15" stroke="#fff" stroke-opacity=".28" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    <path d="M30 42v27M18 72h24" stroke="#5b6360" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`;
}

function starsHTML(rating, interactive) {
  const star = (on) =>
    `<svg width="${interactive ? 38 : 16}" height="${interactive ? 38 : 16}" viewBox="0 0 24 24" fill="${on ? '#c3a56b' : 'none'}" stroke="${on ? '#c3a56b' : '#5b6360'}" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>`;
  let out = '';
  for (let i = 1; i <= 5; i++) {
    out += interactive
      ? `<button type="button" class="ts-star" data-action="tasting-set" data-path="conclusion.rating" data-value="${i}" aria-label="${i} van 5 sterren">${star(i <= rating)}</button>`
      : star(i <= rating);
  }
  return interactive ? `<div class="ts-stars" role="group" aria-label="Sterren">${out}</div>` : `<span class="ts-stars-ro" role="img" aria-label="${rating} van 5 sterren">${out}</span>`;
}

export { starsHTML };

function hintBlock(t) {
  const h = hintFor(t.hintInfo, t.appearance.type);
  if (!h.items.length) {
    return `<div class="ts-hint"><div class="ts-hint-head">Geen hint beschikbaar voor deze wijn.</div></div>`;
  }
  const chips = h.items
    .map(
      (i) =>
        `<button type="button" class="ts-hint-chip ${i.key ? 'key' : ''}" data-action="tasting-group" data-value="${i.groupKey}">${i.key ? '&#9733; ' : ''}${escapeHtml(i.aroma)}<small>${escapeHtml(i.group)}</small></button>`
    )
    .join('');
  return `<div class="ts-hint">
    <div class="ts-hint-head">Dit zit er typisch in${h.source === 'profiel' ? ' (volgens het smaakprofiel van deze wijn)' : ' (typisch voor de druif)'}.<br><strong>&#9733; = moet je er echt uit halen.</strong> Tik op een aroma om naar het vak te gaan.</div>
    <div class="ts-hint-chips">${chips}</div>
  </div>`;
}

function hintToggle(t) {
  return `<button type="button" class="ts-hintbtn ${t.hint ? 'on' : ''}" data-action="tasting-hint">&#128161; Hint${t.hint ? ' verbergen' : ''}</button>${t.hint ? hintBlock(t) : ''}`;
}

function wheelBlock(t, key, aromaList, centerLabel) {
  const groups = groupsFor(t.appearance.type);
  const hintMap = t.hint ? new Map(hintFor(t.hintInfo, t.appearance.type).items.map((i) => [i.aroma, i.key])) : new Map();
  const sel = groups.find((g) => g.key === t.groupKey) || groups[0];
  const counts = countsByGroup(groups, t[key].aromas);
  const total = t[key].aromas.length;
  return `
    ${hintToggle(t)}
    <div class="ts-wheel">${wheelSVG(groups, sel.key, counts, centerLabel, total)}</div>
    <div class="ts-label">${escapeHtml(sel.label.toUpperCase())}: WAT ${key === 'nose' ? 'RUIK' : 'PROEF'} JE?</div>
    <div class="ts-chips">
      ${sel.aromas
        .map(
          (a) =>
            `<button type="button" class="ts-chip ${t[key].aromas.includes(a) ? 'on' : ''} ${hintMap.has(a) ? (hintMap.get(a) ? 'hint key' : 'hint') : ''}" data-action="tasting-aroma" data-list="${key}" data-value="${escapeHtml(a)}">${escapeHtml(a)}</button>`
        )
        .join('')}
    </div>`;
}

function stepBody(t, step) {
  const type = t.appearance.type;
  if (step === '1') {
    const colors = COLORS[type];
    return `
      <h2 class="ts-title">Kijk naar de wijn</h2>
      <p class="ts-intro">Houd het glas schuin tegen een wit vlak. Welke kleur zie je het best terug?</p>
      <div class="ts-typetabs">
        ${Object.keys(TYPE_LABELS)
          .map(
            (k) =>
              `<button type="button" class="ts-typetab ${k === type ? 'on' : ''}" data-action="tasting-set" data-path="appearance.type" data-value="${k}">${TYPE_LABELS[k]}</button>`
          )
          .join('')}
      </div>
      <div class="ts-label">WELKE KLEUR ${escapeHtml(TYPE_LABELS[type].toUpperCase())}?</div>
      <div class="ts-swatches">
        ${colors
          .map(
            (c) => `
          <button type="button" class="ts-swatch ${t.appearance.color === c.name ? 'on' : ''}" data-action="tasting-set" data-path="appearance.color" data-value="${escapeHtml(c.name)}">
            ${glassSVG(c.color)}
            <span class="ts-swatch-name">${escapeHtml(c.name)}</span>
            <span class="ts-swatch-hint">${escapeHtml(c.hint)}</span>
          </button>`
          )
          .join('')}
      </div>
      <div class="ts-label">HOE DIEP IS DE KLEUR?</div>
      ${segmentedHTML('appearance.intensity', APPEARANCE_INTENSITY, t.appearance.intensity)}`;
  }
  if (step === '2') {
    return `
      <h2 class="ts-title">Ruik aan de wijn</h2>
      <p class="ts-intro">Draai het glas en ruik. Tik een vak in het wiel aan.</p>
      ${segmentedHTML('nose.intensity', NOSE_INTENSITY, t.nose.intensity)}
      ${wheelBlock(t, 'nose', null, 'Neus')}`;
  }
  if (step === '3') {
    const scales = PALATE_SCALES.filter((s) => !(s.redOnly && type !== 'rood'));
    return `
      <h2 class="ts-title">Neem een slok</h2>
      <p class="ts-intro">Laat de wijn door je mond gaan. Wat valt je op?</p>
      ${scales
        .map(
          (s) => `
        <div class="ts-scale">
          <div class="ts-scale-label">${escapeHtml(s.label)}</div>
          ${segmentedHTML('palate.' + s.key, s.options, t.palate[s.key])}
        </div>`
        )
        .join('')}
      <button type="button" class="ts-linkrow" data-action="tasting-wheel">
        <span>
          <span class="ts-scale-label">Smaken</span>
          <span class="ts-linkrow-sub">${t.palate.aromas.length ? escapeHtml(t.palate.aromas.join(', ')) : 'Nog niets gekozen'}</span>
        </span>
        <span class="ts-linkrow-go">Aromawiel &rsaquo;</span>
      </button>`;
  }
  if (step === '3b') {
    return `
      <h2 class="ts-title">Wat proef je?</h2>
      <p class="ts-intro">Tik een vak aan en vink aan wat je proeft.</p>
      ${wheelBlock(t, 'palate', null, 'Smaak')}`;
  }
  // stap 4
  return `
    <h2 class="ts-title">Jouw oordeel</h2>
    <div class="ts-label">KWALITEIT</div>
    <div class="ts-chips">${chipsHTML('conclusion.quality', QUALITY, t.conclusion.quality)}</div>
    <div class="ts-label">IS HIJ KLAAR OM TE DRINKEN?</div>
    <div class="ts-chips">${chipsHTML('conclusion.ready', READY, t.conclusion.ready)}</div>
    <div class="ts-label">MIJN CIJFER</div>
    ${starsHTML(t.conclusion.rating, true)}
    <div class="ts-label">EIGEN NOTITIE</div>
    <textarea id="ts-note" class="ts-note" placeholder="bv. lekker bij de pasta van zaterdag…">${escapeHtml(t.conclusion.note)}</textarea>
    <div class="ts-rebuy">
      <span>Opnieuw kopen?</span>
      <div class="ts-rebuy-btns">${chipsHTML('conclusion.rebuy', ['Ja', 'Nee'], t.conclusion.rebuy)}</div>
    </div>`;
}

function footerHTML(step) {
  if (step === '4') {
    return `<button class="btn-secondary" data-action="tasting-prev">&lsaquo; Terug</button>
            <button class="btn-primary ts-wide" data-action="tasting-save">Opslaan</button>`;
  }
  if (step === '3b') {
    return `<button class="btn-primary ts-wide" data-action="tasting-prev">Klaar</button>`;
  }
  const next = { 1: 'Neus', 2: 'Smaak', 3: 'Oordeel' }[step];
  return `<button class="btn-secondary" data-action="tasting-next">Overslaan</button>
          <button class="btn-primary ts-wide" data-action="tasting-next">Volgende: ${next} &rsaquo;</button>`;
}

export function tastingHTML(ui) {
  const t = ui.tasting;
  if (!t) return '';
  const step = t.step;

  if (step === 'start') {
    return `
      <div class="modal-backdrop" data-action="tasting-dismiss-backdrop">
        <div class="modal ts-sheet">
          <div class="ts-eyebrow">FLES OPGEDRONKEN</div>
          <h3 class="ts-sheet-title">Hoe was hij?</h3>
          <div class="ts-sheet-sub">${escapeHtml(t.label)}</div>
          <button class="ts-bigbtn primary" data-action="tasting-begin">
            <span><strong>Proefnotitie maken</strong><small>In 4 stappen: kijken, ruiken, proeven, oordeel. Ongeveer 3 minuten.</small></span>
            <span class="ts-chev">&rsaquo;</span>
          </button>
          <button class="ts-bigbtn" data-action="tasting-quick">
            <span><strong>Alleen sterren geven</strong><small>Snel: 1 tik en klaar.</small></span>
            <span class="ts-chev">&rsaquo;</span>
          </button>
          <button class="ts-skip" data-action="tasting-dismiss">Overslaan</button>
        </div>
      </div>`;
  }

  if (step === 'quick') {
    return `
      <div class="modal-backdrop" data-action="tasting-dismiss-backdrop">
        <div class="modal ts-sheet">
          <div class="ts-eyebrow">SNELLE NOTITIE</div>
          <h3 class="ts-sheet-title">Hoeveel sterren?</h3>
          <div class="ts-sheet-sub">${escapeHtml(t.label)}</div>
          ${starsHTML(t.conclusion.rating, true)}
          <div class="ts-rebuy">
            <span>Opnieuw kopen?</span>
            <div class="ts-rebuy-btns">${chipsHTML('conclusion.rebuy', ['Ja', 'Nee'], t.conclusion.rebuy)}</div>
          </div>
          <div class="modal-actions">
            <button class="btn-secondary" data-action="tasting-prev">&lsaquo; Terug</button>
            <button class="btn-primary" data-action="tasting-save">Opslaan</button>
          </div>
        </div>
      </div>`;
  }

  const idx = STEP_INDEX[step];
  return `
    <div class="ts-screen" role="dialog" aria-label="Proefnotitie">
      <div class="ts-top">
        <button class="ts-back" data-action="tasting-prev">&lsaquo; Terug</button>
        <span class="ts-wine">${escapeHtml(t.label)}</span>
      </div>
      <div class="ts-progress">
        ${STEP_NAMES.map((n, i) => `<span class="ts-pbar ${i <= idx ? 'on' : ''}"></span>`).join('')}
      </div>
      <div class="ts-pnames">
        ${STEP_NAMES.map((n, i) => `<span class="${i === idx ? 'on' : ''}">${n.toUpperCase()}</span>`).join('')}
      </div>
      <div class="ts-body">${stepBody(t, step)}</div>
      <div class="ts-footer">${footerHTML(step)}</div>
    </div>`;
}
