import { escapeHtml } from '../utils.js';
import { PALATE_SCALES, colorHex, TYPE_LABELS } from '../tasting.js';
import { starsHTML } from './tastingModal.js';

export function hasTasting(h) {
  const t = h && h.tasting;
  if (!t) return false;
  const c = t.conclusion || {};
  const a = t.appearance || {};
  const n = t.nose || {};
  const p = t.palate || {};
  return !!(
    c.rating ||
    c.quality ||
    c.ready ||
    c.note ||
    c.rebuy ||
    a.color ||
    (n.aromas && n.aromas.length) ||
    (n.intensity) ||
    (p.aromas && p.aromas.length) ||
    PALATE_SCALES.some((s) => p[s.key])
  );
}

function meterHTML(scale, value) {
  const idx = scale.options.indexOf(value);
  const bars = scale.options
    .map((o, i) => `<span class="tv-bar ${i <= idx ? 'on' : ''}"></span>`)
    .join('');
  return `<div class="tv-meter"><div class="tv-meter-top"><span>${escapeHtml(scale.label.split(' (')[0])}</span><span class="tv-meter-val">${escapeHtml(value.toLowerCase())}</span></div><div class="tv-bars">${bars}</div></div>`;
}

/** Eén bewaarde proefnotitie als kaart. */
export function tastingCardHTML(h, showTitle) {
  const t = h.tasting;
  const a = t.appearance || {};
  const n = t.nose || {};
  const p = t.palate || {};
  const c = t.conclusion || {};
  const hex = a.color ? colorHex(a.type, a.color) : '';
  const scales = PALATE_SCALES.filter((s) => p[s.key]);

  const tags = [c.quality, c.ready, c.rebuy === 'Ja' ? 'Opnieuw kopen' : c.rebuy === 'Nee' ? 'Niet opnieuw kopen' : '']
    .filter(Boolean)
    .map((x) => `<span class="tv-tag gold">${escapeHtml(x)}</span>`)
    .join('');

  return `
    <div class="tv-card">
      <div class="tv-head">
        <span class="tv-date">${showTitle ? `<strong>${escapeHtml(h.name)}</strong> · ` : ''}${escapeHtml(h.date)}</span>
        ${c.rating ? starsHTML(c.rating, false) : ''}
      </div>
      ${
        a.color
          ? `<div class="tv-row"><span class="tv-dot" style="background:${hex}"></span><div><div class="tv-label">UITERLIJK</div><div>${escapeHtml(a.color)}${a.intensity ? ', ' + escapeHtml(a.intensity.toLowerCase()) : ''}</div></div></div>`
          : ''
      }
      ${
        n.aromas && n.aromas.length
          ? `<div class="tv-block"><div class="tv-label">NEUS${n.intensity ? ' · ' + escapeHtml(n.intensity.toUpperCase()) : ''}</div><div class="tv-tags">${n.aromas.map((x) => `<span class="tv-tag">${escapeHtml(x)}</span>`).join('')}</div></div>`
          : n.intensity
          ? `<div class="tv-block"><div class="tv-label">NEUS · ${escapeHtml(n.intensity.toUpperCase())}</div></div>`
          : ''
      }
      ${
        scales.length || (p.aromas && p.aromas.length)
          ? `<div class="tv-block"><div class="tv-label">SMAAK</div>
              ${scales.length ? `<div class="tv-meters">${scales.map((s) => meterHTML(s, p[s.key])).join('')}</div>` : ''}
              ${p.aromas && p.aromas.length ? `<div class="tv-tags">${p.aromas.map((x) => `<span class="tv-tag">${escapeHtml(x)}</span>`).join('')}</div>` : ''}
            </div>`
          : ''
      }
      ${tags ? `<div class="tv-tags tv-conclusion">${tags}</div>` : ''}
      ${c.note ? `<p class="tv-note">${escapeHtml(c.note)}</p>` : ''}
      <button class="tv-edit" data-action="open-tasting" data-id="${escapeHtml(h.id)}">Notitie bewerken</button>
    </div>`;
}

export function addTastingButtonHTML(h) {
  return `<button class="tv-add" data-action="open-tasting" data-id="${escapeHtml(h.id)}">+ Notitie toevoegen</button>`;
}

export function typeLabel(type) {
  return TYPE_LABELS[type] || '';
}
