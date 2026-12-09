import { escapeHtml } from '../utils.js';
import { cardHTML } from './card.js';
import { searchWines } from '../search.js';

export function renderSearchResults(state, query) {
  const matches = searchWines(state.inventory, query);
  if (matches.length === 0) {
    return `<div class="empty-state"><div class="glyph">&#128269;</div><p>Geen wijnen gevonden voor "${escapeHtml(query)}".</p></div>`;
  }
  return `<div class="search-count">${matches.length} ${matches.length === 1 ? 'wijn' : 'wijnen'} gevonden</div>` + matches.map((w) => cardHTML(w, true)).join('');
}
