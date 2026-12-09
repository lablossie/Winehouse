import { escapeHtml, formatEuro } from '../utils.js';
import { ripeningInfo } from '../model.js';
import { photoSrc } from '../photos.js';
import { hasTasting, tastingCardHTML, addTastingButtonHTML } from './tastingView.js';

function hasClassification(classification) {
  return !!classification && !/not stated/i.test(classification);
}

function flavorChipsHTML(flavorProfile) {
  return `<div class="smaak-chips">${flavorProfile.map((s) => `<span class="smaak-chip">${escapeHtml(s)}</span>`).join('')}</div>`;
}

function infoRow(label, value) {
  if (!value) return '';
  return `<div class="info-row"><div class="info-row-label">${escapeHtml(label)}</div><div class="info-row-value">${escapeHtml(value)}</div></div>`;
}

export function renderWineDetail(wine, history) {
  if (!wine) return '';
  const r = ripeningInfo(wine);
  const hasNotes = !!(wine.description || (wine.flavorProfile && wine.flavorProfile.length));

  return `
    <button class="back-btn" data-action="close-detail">&lsaquo; Terug</button>

    <div class="detail-hero">
      <p class="eyebrow">${escapeHtml(wine.region)}, ${escapeHtml(wine.country)}</p>
      <div class="detail-hero-top">
        ${photoSrc(wine) ? `<img class="detail-photo" src="${photoSrc(wine)}" alt="">` : ''}
        <div class="detail-hero-title">
          <div class="wine-name">${escapeHtml(wine.name)}</div>
          <div class="wine-meta-domein" style="margin-top:5px;">${escapeHtml(wine.estate)}</div>
        </div>
        ${hasClassification(wine.classification) ? `<div class="detail-seal"><span>${escapeHtml(wine.classification.split(',')[0].trim().replace(/^VDP\.?\s*/i, 'VDP '))}</span></div>` : ''}
      </div>
      <div class="detail-hero-stats">
        <div class="detail-hero-stat"><div class="n">${wine.vintage}</div><div class="l">Jaartal</div></div>
        <div class="detail-hero-stat"><div class="n">${formatEuro(wine.price)}</div><div class="l">Per fles</div></div>
        <div class="detail-hero-stat"><div class="n">${wine.quantity}</div><div class="l">Op voorraad</div></div>
      </div>
      <div class="gauge-wrap" style="margin-top:14px;">
        <div class="gauge-label-row">
          <span class="gauge-status" style="color:${r.color}">${escapeHtml(r.status)}</span>
          <span>drink voor ~${r.drinkByYear}</span>
        </div>
        <div class="gauge" style="color:${r.color}">
          <div class="gauge-fill" style="width:${Math.round(r.progress * 100)}%"></div>
          <div class="gauge-glow" style="left:${Math.round(r.progress * 100)}%"></div>
        </div>
      </div>
    </div>

    <div class="detail-label" style="margin-top:22px;">Algemene informatie</div>
    <div class="info-grid">
      ${infoRow('Producent', wine.estate)}
      ${infoRow('Druivenras', wine.grapeVariety)}
      ${infoRow('Streek', `${wine.region}, ${wine.country}`)}
      ${infoRow('Kwalificering', hasClassification(wine.classification) ? wine.classification : '')}
      ${infoRow('Opmerkingen', wine.notes)}
    </div>
    ${wine.description ? `<p class="detail-text" style="margin-top:12px;">${escapeHtml(wine.description)}</p>` : ''}

    <div class="detail-label" style="margin-top:24px;">Smaak &amp; aroma</div>
    ${
      wine.flavorProfile && wine.flavorProfile.length
        ? flavorChipsHTML(wine.flavorProfile)
        : `<div class="detail-empty">Nog geen smaakprofiel gevonden voor deze wijn.</div>`
    }

    ${!hasNotes ? `<div class="detail-empty" style="margin-top:8px;">Nog geen extra informatie over deze wijn online gevonden.</div>` : ''}

    ${
      history && history.length
        ? `<div class="detail-label" style="margin-top:24px;">Mijn proefnotities</div>
           ${history.map((h) => (hasTasting(h) ? tastingCardHTML(h, false) : `<div class="tv-card tv-card-empty"><span class="tv-date">${escapeHtml(h.date)}</span>${addTastingButtonHTML(h)}</div>`)).join('')}`
        : ''
    }

    <button class="btn-secondary" style="width:100%; margin-top:22px;" data-action="open-edit" data-id="${escapeHtml(wine.id)}">Wijn bewerken</button>
  `;
}
