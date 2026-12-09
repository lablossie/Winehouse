import { escapeHtml } from '../utils.js';

function recognizedLabel(item) {
  return [item.estate, item.name, item.vintage].filter(Boolean).join(' · ');
}

export function lookupModalHTML(ui) {
  const l = ui.lookup;
  if (!l) return '';

  let body = '';
  if (l.status === 'busy') {
    body = `<p class="lk-msg">Fles wordt herkend…</p>`;
  } else if (l.status === 'err') {
    body = `<p class="lk-msg err">${escapeHtml(l.message)}</p>
      <div class="modal-actions"><button class="btn-secondary" data-action="lookup-close">Sluiten</button></div>`;
  } else {
    body = l.results
      .map((r, i) => {
        const cands = r.wines
          .map(
            (w) => `<button class="lk-cand" data-action="lookup-open" data-id="${escapeHtml(w.id)}">
              <span><strong>${escapeHtml(w.name)}</strong><small>${escapeHtml(w.estate)} · ${w.vintage} · ${w.quantity} fles${w.quantity === 1 ? '' : 'sen'}</small></span>
              <span class="lk-chev">&rsaquo;</span>
            </button>`
          )
          .join('');
        return `<div class="lk-group">
          <div class="lk-found">Herkend: <strong>${escapeHtml(recognizedLabel(r.item) || 'onbekende fles')}</strong></div>
          ${
            r.wines.length
              ? `<div class="lk-sub">Staat dit in je kelder?</div>${cands}`
              : `<div class="lk-sub">Deze wijn staat niet in je kelder.</div>`
          }
          <button class="btn-secondary lk-add" data-action="lookup-add" data-index="${i}">+ Toevoegen aan mijn kelder</button>
        </div>`;
      })
      .join('') + `<div class="modal-actions"><button class="btn-secondary" data-action="lookup-close">Sluiten</button></div>`;
  }

  return `
    <div class="modal-backdrop" data-action="lookup-backdrop">
      <div class="modal">
        <h3>Fles zoeken</h3>
        ${body}
      </div>
    </div>`;
}
