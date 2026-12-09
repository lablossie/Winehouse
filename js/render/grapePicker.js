import { escapeHtml } from '../utils.js';
import { parseGrapes, grapeAddOptionsHTML } from '../grapes.js';

/** Binnenkant van de druivenkeuze: gekozen druiven als chips + een keuzemenu om er een toe te voegen. */
export function grapePickerInner(value) {
  const { known, unknown } = parseGrapes(value);
  const chip = (n, unk) =>
    `<span class="gp-chip ${unk ? 'unk' : ''}">${escapeHtml(n)}<button type="button" data-action="grape-remove" data-value="${escapeHtml(n)}" aria-label="Verwijder ${escapeHtml(n)}">&times;</button></span>`;
  return `
    <div class="gp-chips">${[...known.map((n) => chip(n, false)), ...unknown.map((n) => chip(n, true))].join('')}</div>
    <select class="grape-add" aria-label="Druif toevoegen">${grapeAddOptionsHTML(known, escapeHtml)}</select>`;
}

/** ctx = 'form' | 'batch' | 'review'; index alleen voor batch en review. */
export function grapePickerHTML(value, ctx, index) {
  return `<div class="grape-picker" data-ctx="${ctx}" ${index !== undefined ? `data-index="${index}"` : ''}>${grapePickerInner(value)}</div>`;
}
