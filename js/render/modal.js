import { escapeHtml } from '../utils.js';
import { countryOptionsHTML, regionOptionsHTML } from '../regions.js';
import { photoSrc } from '../photos.js';
import { grapePickerHTML } from './grapePicker.js';

const CLASSIFICATION_OPTIONS = [
  'Q.b.A. trocken',
  'Qualitätswein trocken',
  'VDP.Gutswein',
  'VDP.Ortswein',
  'VDP.Grosse Lage',
  'Großes Gewächs',
  'Blanc de Noir',
  'not stated on receipt',
];

export const COLOR_OPTIONS = ['White', 'Rosé', 'Red'];

function classificationSelectHTML(current) {
  const options = [...CLASSIFICATION_OPTIONS];
  if (current && !options.includes(current)) options.push(current);
  return options.map((k) => `<option ${current === k ? 'selected' : ''}>${escapeHtml(k)}</option>`).join('');
}

const COLOR_LABEL_NL = { White: 'Wit', 'Rosé': 'Rosé', Red: 'Rood' };
function colorSelectHTML(current) {
  return COLOR_OPTIONS.map((k) => `<option value="${k}" ${current === k ? 'selected' : ''}>${escapeHtml(COLOR_LABEL_NL[k] || k)}</option>`).join('');
}

// Foto van de fles (klein plaatje): toevoegen, vervangen of weghalen.
export function photoSlotHTML(src) {
  return `
    ${src ? `<img class="wine-photo-preview" src="${src}" alt="">` : '<div class="wine-photo-empty">&#127863;</div>'}
    <div class="wine-photo-actions">
      <label class="photo-upload-btn">
        &#128247; ${src ? 'Foto vervangen' : 'Foto toevoegen'}
        <input type="file" accept="image/*" data-wine-photo>
      </label>
      ${src ? '<button type="button" class="btn-secondary" data-action="remove-wine-photo">Foto weghalen</button>' : ''}
    </div>`;
}

function photoPreviewStripHTML(previews) {
  if (!previews || previews.length === 0) return '';
  return `<div class="photo-preview-strip">${previews.map((url) => `<img class="photo-preview-thumb" src="${url}" alt="">`).join('')}</div>`;
}

function photoUploadHTML(ui) {
  const status = ui.photoStatus;
  const statusHTML = status ? `<div class="import-status ${status.state}">${escapeHtml(status.message)}</div>` : '';
  const busy = !!(status && status.state === 'busy');
  return `
    <div class="photo-upload-box">
      <div class="photo-upload-row">
        <label class="photo-upload-btn ${busy ? 'disabled' : ''}">
          &#128247; Foto('s) van fles(sen)
          <input type="file" accept="image/*" multiple data-photo-mode="label" ${busy ? 'disabled' : ''}>
        </label>
        <label class="photo-upload-btn ${busy ? 'disabled' : ''}">
          &#129534; Foto van bon
          <input type="file" accept="image/*" multiple data-photo-mode="receipt" ${busy ? 'disabled' : ''}>
        </label>
      </div>
      <p class="photo-upload-hint">Kies een of meer foto's — Claude herkent de wijn(en) automatisch.</p>
      ${photoPreviewStripHTML(ui.photoPreviews)}
      ${statusHTML}
    </div>
    <div class="divider-or">of handmatig invullen</div>`;
}

export function modalHTML(ui, state) {
  if (!ui.modalOpen) return '';
  const isEdit = ui.modalMode === 'edit';
  const item = isEdit ? state.inventory.find((x) => x.id === ui.editingId) : null;
  if (isEdit && !item) return '';

  const f = ui.formDraft || {};
  const val = (key, fallback) => escapeHtml(isEdit ? item[key] : f[key] !== undefined ? f[key] : fallback);

  return `
    <div class="modal-backdrop" data-action="backdrop-close">
      <div class="modal">
        <h3>${isEdit ? 'Wijn bewerken' : 'Nieuwe wijn toevoegen'}</h3>

        ${!isEdit ? photoUploadHTML(ui) : ''}

        <div class="field">
          <label>Foto van de fles</label>
          <div class="wine-photo-slot" id="wine-photo-slot">${photoSlotHTML(isEdit ? photoSrc(item) : ui.newPhoto || '')}</div>
        </div>
        <div class="field-row">
          <div class="field">
            <label>Land</label>
            <select id="f-country">${countryOptionsHTML(isEdit ? item.country : f.country || 'Duitsland', escapeHtml)}</select>
          </div>
          <div class="field">
            <label>Streek</label>
            <select id="f-region">${regionOptionsHTML(isEdit ? item.country : f.country || 'Duitsland', isEdit ? item.region : f.region !== undefined ? f.region : 'Ahr', escapeHtml)}</select>
          </div>
        </div>
        <div class="field">
          <label>Domein</label>
          <input id="f-estate" list="estate-list" autocomplete="off" placeholder="bv. Meyer-Näkel" value="${val('estate', '')}">
          <datalist id="estate-list">${[...new Set((state.inventory || []).map((w) => w.estate).filter(Boolean))].sort().map((e) => `<option value="${escapeHtml(e)}"></option>`).join('')}</datalist>
        </div>
        <div class="field">
          <label>Naam</label>
          <input id="f-name" placeholder="bv. Spätburgunder" value="${val('name', '')}">
        </div>
        <div class="field-row">
          <div class="field">
            <label>Jaartal</label>
            <input id="f-vintage" type="number" placeholder="2024" value="${val('vintage', '')}">
          </div>
          <div class="field">
            <label>Aantal</label>
            <input id="f-quantity" type="number" value="${val('quantity', 1)}" min="0">
          </div>
        </div>
        <div class="field">
          <label>Druivenras</label>
          <input type="hidden" id="f-grape" value="${val('grapeVariety', 'Pinot Noir')}">
          ${grapePickerHTML(isEdit ? item.grapeVariety : f.grapeVariety !== undefined ? f.grapeVariety : 'Pinot Noir', 'form')}
        </div>
        <div class="field-row">
          <div class="field">
            <label>Kleur</label>
            <select id="f-color">
              ${colorSelectHTML(isEdit ? item.color : f.color || 'Red')}
            </select>
          </div>
          <div class="field checkbox-field">
            <label>&nbsp;</label>
            <label class="checkbox-label">
              <input type="checkbox" id="f-sparkling" ${(isEdit ? item.sparkling : f.sparkling) ? 'checked' : ''}>
              Mousserend
            </label>
          </div>
        </div>
        <div class="field">
          <label>Kwalificering</label>
          <select id="f-classification">
            ${classificationSelectHTML(isEdit ? item.classification : f.classification)}
          </select>
        </div>
        <div class="field">
          <label>Prijs per fles (€)</label>
          <input id="f-price" type="number" step="0.01" placeholder="15.00" value="${isEdit && item.price ? escapeHtml(item.price) : f.price || ''}">
        </div>
        <div class="field">
          <label>Opmerkingen (optioneel)</label>
          <textarea id="f-notes" placeholder="bv. cadeau van Jan, gekocht op vakantie…">${val('notes', '')}</textarea>
        </div>
        <div class="modal-actions">
          ${isEdit ? `<button class="btn-secondary" data-action="delete-wine" data-id="${escapeHtml(item.id)}" style="color:var(--urgent);">Verwijderen</button>` : `<button class="btn-secondary" data-action="close-modal">Annuleren</button>`}
          <button class="btn-primary" data-action="submit-wine">${isEdit ? 'Opslaan' : 'Toevoegen'}</button>
        </div>
        ${isEdit ? `<button class="btn-secondary" style="width:100%; margin-top:10px;" data-action="close-modal">Annuleren</button>` : ''}
      </div>
    </div>`;
}
