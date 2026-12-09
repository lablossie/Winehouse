import { escapeHtml } from '../utils.js';
import { countryOptionsHTML, regionOptionsHTML } from '../regions.js';
import { grapePickerHTML } from './grapePicker.js';

export function reviewModalHTML(ui) {
  const r = ui.review;
  if (!r) return '';
  const estates = (r.estates || [])
    .map(
      (g, i) => `
      <div class="rv-row">
        <div class="rv-title"><strong>Is dit hetzelfde wijnhuis?</strong><small>${g.names.map((n) => `${escapeHtml(n.name)} (${n.count})`).join(' · ')}</small></div>
        <div class="field"><label>Samenvoegen onder</label>
          <select data-review-estate="${i}">
            ${g.names.map((n) => `<option value="${escapeHtml(n.name)}" ${g.target === n.name ? 'selected' : ''}>${escapeHtml(n.name)}</option>`).join('')}
            <option value="" ${g.target === '' ? 'selected' : ''}>Laten zoals het is (verschillende huizen)</option>
          </select>
        </div>
      </div>`
    )
    .join('');
  const rows = r.rows
    .map(
      (row, i) => `
      <div class="rv-row">
        <div class="rv-title"><strong>${escapeHtml(row.name)}</strong><small>${escapeHtml(row.estate)} · ${row.vintage}</small></div>
        <div class="field-row">
          <div class="field"><label>Land</label><select data-review-field="country" data-index="${i}">${countryOptionsHTML(row.country, escapeHtml)}</select></div>
          <div class="field"><label>Streek</label><select data-review-field="region" data-index="${i}">${regionOptionsHTML(row.country, row.region, escapeHtml)}</select></div>
        </div>
        <div class="field"><label>Druivenras</label>${grapePickerHTML(row.grapeVariety, 'review', i)}</div>
      </div>`
    )
    .join('');
  return `
    <div class="modal-backdrop" data-action="review-backdrop">
      <div class="modal">
        <h3>Wijnen controleren</h3>
        <p class="rv-intro">Wijnhuizen met bijna dezelfde naam kun je samenvoegen. Bij de wijnen hieronder past de streek of druif niet in de vaste lijst: kies de juiste, of laat het staan met "Anders…".</p>
        ${estates}
        ${rows}
        <div class="modal-actions">
          <button class="btn-secondary" data-action="review-close">Annuleren</button>
          <button class="btn-primary" data-action="review-save">Opslaan</button>
        </div>
      </div>
    </div>`;
}
