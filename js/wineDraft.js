import { normalizeCountry, normalizeRegion } from './regions.js';
import { knownGrapeString } from './grapes.js';

const COLOR_OPTIONS = ['White', 'Rosé', 'Red'];

export function toDraftItem(raw) {
  const country = normalizeCountry(raw.country) || (raw.country ? 'Overig' : 'Duitsland');
  return {
    country,
    region: normalizeRegion(country, raw.region),
    estate: raw.estate || '',
    name: raw.name || '',
    vintage: raw.vintage || '',
    grapeVariety: knownGrapeString(raw.grapeVariety),
    color: COLOR_OPTIONS.includes(raw.color) ? raw.color : 'Red',
    sparkling: raw.sparkling === true,
    classification: raw.classification || 'not stated on label',
    quantity: raw.quantity || 1,
    price: raw.price || 0,
    notes: '',
    photoData: typeof raw.photoData === 'string' ? raw.photoData : '',
  };
}
