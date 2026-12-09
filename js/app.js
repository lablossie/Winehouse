import { state, loadState, refreshFromServer, saveTasting, historyForWine, attachPhoto, clearPhoto, adjustCount, markDrunk, addWine, updateWine, deleteWine, resetData, setNav, setOwnerName } from './state.js';
import { sumBottles, escapeHtml } from './utils.js';
import { ripeningInfo } from './model.js';
import { renderVoorraad } from './render/voorraad.js';
import { renderRecentlyAdded } from './render/recentlyAdded.js';
import { renderDrinkSoon } from './render/binnenkort.js';
import { renderHistory } from './render/historie.js';
import { renderByPrice } from './render/byPrice.js';
import { modalHTML } from './render/modal.js';
import { batchModalHTML } from './render/batchModal.js';
import { renderWineDetail } from './render/wineDetail.js';
import { pairingModalHTML } from './render/pairingModal.js';
import { toDraftItem } from './wineDraft.js';
import { recognizeFromPhotos } from './photoRecognize.js';
import { findWinePairing } from './winePairing.js';
import { fetchWineEnrichment } from './wineEnrich.js';
import { ensureUnlocked } from './auth.js';
import { onPhotosChanged, makeThumbnail, fileToDataUrl, photoSrc } from './photos.js';
import { photoSlotHTML } from './render/modal.js';
import { tastingHTML } from './render/tastingModal.js';
import { lookupModalHTML } from './render/lookupModal.js';
import { renderSearchResults } from './render/searchResults.js';
import { searchWines, matchRecognized } from './search.js';
import { typeForColor, normalizeTasting, groupsFor } from './tasting.js';
import { OTHER, normalizeRegion, regionOptionsHTML, regionNames, regionNeedsReview } from './regions.js';
import { parseGrapes, grapeNeedsReview, knownGrapeString } from './grapes.js';
import { grapePickerInner } from './render/grapePicker.js';
import { estateGroups } from './estates.js';
import { reviewModalHTML } from './render/reviewModal.js';

const ui = {
  activeTab: 'stock',
  colorFilter: 'All',
  sortBy: 'name',
  searchQuery: '',
  modalOpen: false,
  modalMode: 'add', // 'add' | 'edit'
  editingId: null,
  formDraft: {},
  photoStatus: null,
  photoPreviews: [],
  batchModalOpen: false,
  batchItems: [],
  newPhoto: '',
  tasting: null, // proefnotitie in uitvoering (zie openTasting)
  lookup: null, // zoekresultaat van een fles-foto (zie handleLookupPhoto)
  review: null, // controle van streek/druif (zie openReview)
  detailId: null,
  pairingModalOpen: false,
  pairingQuery: '',
  pairingStatus: null,
  pairingResults: [],
};

const appEl = document.getElementById('app');

function totalBottles() {
  return sumBottles(state.inventory);
}
function urgentCount() {
  return state.inventory.filter((w) => ripeningInfo(w).status !== 'Kan nog wachten').length;
}
function totalValue() {
  return state.inventory.reduce((sum, w) => sum + w.quantity * Number(w.price || 0), 0);
}

// ---------------------------------------------------------------------------
// Terugknop (Android)
// Terug = één stap omhoog in de opbouw van de app, niet "naar waar je net was":
//   wijn -> producent -> streek -> land -> alle landen -> (twee keer) afsluiten.
// Elk scherm heeft een keten van "ouders". De browsergeschiedenis wordt steeds
// gelijkgetrokken met die keten, zodat de terugknop precies één ouder omhoog gaat.
// ---------------------------------------------------------------------------
let histStack = []; // index 0 = "afsluit-wachtpost", daarna de keten van het huidige scherm
let internalNav = null; // wachtende, door de app zelf gestarte history.go()
let exitArmedAt = 0;
let toastEl = null;

const ROOT_SNAP = { activeTab: 'stock', level: 'country', country: null, region: null, estate: null, detailId: null, modal: '' };
const snapKey = (sn) => [sn.activeTab, sn.level, sn.country, sn.region, sn.estate, sn.detailId, sn.modal].join('|');

function tastingChainSteps(t) {
  const order = ['1', '2', '3', '4'];
  if (t.step === 'start') return ['start'];
  if (t.step === 'quick') return t.fromStart ? ['start', 'quick'] : ['quick'];
  const steps = t.fromStart ? ['start'] : [];
  const upTo = t.step === '3b' ? ['1', '2', '3', '3b'] : order.slice(0, order.indexOf(t.step) + 1);
  return steps.concat(upTo);
}

/** De keten van schermen (van "alle landen" tot het huidige scherm). */
function currentChain() {
  const chain = [{ ...ROOT_SNAP }];
  if (ui.activeTab === 'stock') {
    const n = state.nav;
    const at = (level, extra) => ({ ...ROOT_SNAP, level, ...extra });
    if (n.level === 'other') chain.push(at('other'));
    if (n.level === 'region' || n.level === 'estate' || n.level === 'wines') chain.push(at('region', { country: n.country }));
    if (n.level === 'estate' || n.level === 'wines') chain.push(at('estate', { country: n.country, region: n.region }));
    if (n.level === 'wines') chain.push(at('wines', { country: n.country, region: n.region, estate: n.estate }));
  } else {
    chain.push({ ...ROOT_SNAP, activeTab: ui.activeTab });
  }
  if (ui.detailId) chain.push({ ...chain[chain.length - 1], detailId: ui.detailId });
  const last = chain[chain.length - 1];
  const withModal = (m) => chain.push({ ...last, modal: m });
  if (ui.tasting) {
    tastingChainSteps(ui.tasting).forEach((st) => withModal('tasting:' + st));
  } else if (ui.modalOpen || ui.batchModalOpen) {
    withModal(ui.modalMode === 'edit' ? 'edit:' + ui.editingId : 'add');
  } else if (ui.pairingModalOpen) {
    withModal('pairing');
  } else if (ui.lookup) {
    withModal('lookup');
  } else if (ui.review) {
    withModal('review');
  }
  return chain;
}

function showExitToast() {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.style.cssText =
      'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:rgba(30,30,30,.92);color:#fff;padding:10px 16px;border-radius:20px;font-size:14px;z-index:9999;transition:opacity .2s;pointer-events:none;max-width:90%;text-align:center;';
    toastEl.textContent = 'Druk nog een keer op terug om af te sluiten';
    document.body.appendChild(toastEl);
  }
  toastEl.style.opacity = '1';
  clearTimeout(showExitToast.t);
  showExitToast.t = setTimeout(() => {
    if (toastEl) toastEl.style.opacity = '0';
  }, 2000);
}

function applySnapshot(sn) {
  ui.activeTab = sn.activeTab;
  setNav(sn.level, sn.country, sn.region, sn.estate);
  ui.detailId = sn.detailId;
  ui.modalOpen = false;
  ui.modalMode = 'add';
  ui.editingId = null;
  ui.batchModalOpen = false;
  ui.batchItems = [];
  clearPhotoPreviews();
  ui.pairingModalOpen = false;
  ui.pairingStatus = null;
  ui.pairingResults = [];
  ui.lookup = null;
  ui.review = null;
  // Terug binnen een proefnotitie: naar de vorige stap, niet meteen afsluiten.
  if (sn.modal && sn.modal.startsWith('tasting:') && ui.tasting) {
    ui.tasting.step = sn.modal.slice('tasting:'.length);
  } else {
    ui.tasting = null;
  }
}

function pushEntries(entries) {
  for (const sn of entries) {
    histStack.push(sn);
    history.pushState({ d: histStack.length - 1 }, '');
  }
}

function syncHistory() {
  if (internalNav) return; // wachten tot de eigen history.go() klaar is
  const chain = currentChain();
  if (histStack.length === 0) {
    try {
      history.replaceState({ d: 0 }, '');
    } catch (e) {
      return;
    }
    histStack = [null];
    pushEntries(chain);
    return;
  }
  // Hoeveel schermen aan het begin van de keten staan al in de geschiedenis?
  let common = 0;
  while (common < chain.length && common + 1 < histStack.length && snapKey(histStack[common + 1]) === snapKey(chain[common])) common++;
  const top = histStack.length - 1;
  const stale = top - common; // entries die niet meer in de keten zitten
  const rest = chain.slice(common);
  if (stale === 0 && rest.length === 0) {
    histStack[top] = chain[chain.length - 1];
    return;
  }
  if (stale === 0) {
    pushEntries(rest);
    return;
  }
  // Eerst terug naar het gemeenschappelijke scherm, daarna (als dat nodig is) de rest erop zetten.
  const pending = { rest, to: common };
  internalNav = pending;
  setTimeout(() => {
    if (internalNav === pending) {
      internalNav = null; // popstate bleef uit: stapel opnieuw opbouwen
      histStack = histStack.slice(0, pending.to + 1);
      syncHistory();
    }
  }, 600);
  history.go(-stale);
}

window.addEventListener('popstate', (e) => {
  if (histStack.length === 0) return;
  const d = e.state && typeof e.state.d === 'number' ? e.state.d : 0;

  if (internalNav) {
    const pending = internalNav;
    internalNav = null;
    histStack = histStack.slice(0, d + 1);
    pushEntries(pending.rest);
    syncHistory(); // voor het geval er ondertussen iets veranderd is
    return;
  }

  const top = histStack.length - 1;
  if (d > top) {
    history.go(top - d); // vooruit-knop: terug naar waar we waren
    return;
  }
  if (d === 0) {
    // Op het beginscherm op terug gedrukt: twee keer kort na elkaar sluit de app.
    const now = Date.now();
    if (now - exitArmedAt < 2000) {
      exitArmedAt = 0;
      history.back();
      return;
    }
    exitArmedAt = now;
    showExitToast();
    histStack = histStack.slice(0, 2);
    history.pushState({ d: 1 }, '');
    if (snapKey(histStack[1]) !== snapKey(currentChain()[0]) || currentChain().length > 1) {
      applySnapshot(histStack[1]);
      render();
    }
    return;
  }
  histStack = histStack.slice(0, d + 1);
  applySnapshot(histStack[d]);
  render();
});

const needsReview = (w) => regionNeedsReview(w) || grapeNeedsReview(w);
const reviewCount = () => state.inventory.filter(needsReview).length + estateGroups(state.inventory).length;

function render() {
  const focused = document.activeElement;
  const preserveSearch = focused && focused.id === 'search-input';
  const selStart = preserveSearch ? focused.selectionStart : null;
  const selEnd = preserveSearch ? focused.selectionEnd : null;

  const total = totalBottles();
  const urgent = urgentCount();
  const value = totalValue();
  const valueLabel = value >= 1000 ? `€${(value / 1000).toFixed(1)}k` : `€${value.toFixed(0)}`;

  const oldTsBody = appEl.querySelector('.ts-body');
  const tsScroll = oldTsBody && ui.tasting ? { step: ui.tasting.step, top: oldTsBody.scrollTop } : null;

  appEl.innerHTML = `
    <div class="header">
      <p class="eyebrow">Wijncollectie</p>
      <h1 class="title">Wijnkelder</h1>
      <button class="owner-line" data-action="edit-owner">
        ${state.ownerName ? `van ${escapeHtml(state.ownerName)}` : '+ naam toevoegen'}
        <span class="owner-edit-icon">&#9998;</span>
      </button>
      <p class="subtitle">Voorraad, rijpheid en wat je als volgende opent</p>
      <div class="hairline"></div>
      <div class="stat-row">
        <div class="stat">
          <div class="stat-num">${total}</div>
          <div class="stat-label">flessen op voorraad</div>
        </div>
        <div class="stat urgent-stat">
          <div class="stat-num">${urgent}</div>
          <div class="stat-label">vragen aandacht</div>
        </div>
        <button class="stat" data-action="show-by-price">
          <div class="stat-num">${valueLabel}</div>
          <div class="stat-label">kelderwaarde <span class="stat-chevron">&rsaquo;</span></div>
        </button>
      </div>
      <button class="pairing-cta" data-action="open-pairing">
        <span class="pairing-cta-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v7a2 2 0 0 0 4 0V2M10 9v13M16 2c-1.3 1.4-2 3-2 5.5S14.7 11 16 11v11"/></svg>
        </span>
        <span class="pairing-cta-text">
          <span class="pairing-cta-title">Welke wijn past hierbij?</span>
          <span class="pairing-cta-sub">Kies een gerecht, Claude zoekt de match uit je voorraad</span>
        </span>
        <span class="chevron">&rsaquo;</span>
      </button>
    </div>

    ${
      !ui.detailId && reviewCount() > 0
        ? `<button class="review-banner" data-action="open-review"><span>&#9888; Wijnen controleren: ${reviewCount()} ${reviewCount() === 1 ? 'punt' : 'punten'} (streek, druif, wijnhuis)</span><span>&rsaquo;</span></button>`
        : ''
    }

    ${
      !ui.detailId
        ? `<div class="searchrow">
      <input class="search-input" id="search-input" type="text" enterkeyhint="search" autocomplete="off" placeholder="Zoek een wijn: naam, domein, druif…" value="${escapeHtml(ui.searchQuery)}">
      <label class="search-cam ${ui.lookup && ui.lookup.status === 'busy' ? 'busy' : ''}" title="Zoek met een foto van de fles" aria-label="Zoek met een foto van de fles">
        <svg viewBox="0 0 24 24" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg>
        <input type="file" accept="image/*" data-lookup-photo>
      </label>
    </div>`
        : ''
    }

    <div class="tabs">
      <button class="tab-add-btn" data-action="go-home" title="Terug naar start">
        <svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9a1 1 0 0 0 1 1H9v-5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v5h2.5a1 1 0 0 0 1-1v-9"/></svg>
      </button>
      <div class="tab-scroll">
        <button class="tab-btn ${ui.activeTab === 'stock' ? 'active' : ''}" data-action="set-tab" data-tab="stock">Voorraad</button>
        <button class="tab-btn ${ui.activeTab === 'recent' ? 'active' : ''}" data-action="set-tab" data-tab="recent">Onlangs toegevoegd</button>
        <button class="tab-btn ${ui.activeTab === 'soon' ? 'active' : ''}" data-action="set-tab" data-tab="soon">Drink binnenkort</button>
        <button class="tab-btn ${ui.activeTab === 'history' ? 'active' : ''}" data-action="set-tab" data-tab="history">Historie</button>
      </div>
      <button class="tab-add-btn primary" data-action="open-modal" title="Wijn toevoegen">
        <svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
      </button>
    </div>

    <div class="content">
      ${
        ui.detailId
          ? renderWineDetail(
              state.inventory.find((w) => w.id === ui.detailId),
              historyForWine(state.inventory.find((w) => w.id === ui.detailId) || {})
            )
          : ui.searchQuery.trim() !== ''
          ? renderSearchResults(state, ui.searchQuery)
          : `
        ${ui.activeTab === 'stock' ? renderVoorraad(state, ui.searchQuery, ui.colorFilter, ui.sortBy) : ''}
        ${ui.activeTab === 'recent' ? renderRecentlyAdded(state) : ''}
        ${ui.activeTab === 'soon' ? renderDrinkSoon(state) : ''}
        ${ui.activeTab === 'history' ? renderHistory(state) : ''}
        ${ui.activeTab === 'price' ? renderByPrice(state, ui.colorFilter) : ''}
      `
      }
    </div>

    ${
      !ui.detailId
        ? `
    <div class="footer-note">
      <button class="export-btn" data-action="export-csv">&#8681; Exporteer voorraad naar CSV</button>
      <button data-action="reset-data">Terug naar oorspronkelijke voorraad</button>
    </div>
    `
        : ''
    }

    ${modalHTML(ui, state)}
    ${batchModalHTML(ui)}
    ${pairingModalHTML(ui, state)}
    ${tastingHTML(ui)}
    ${lookupModalHTML(ui)}
    ${reviewModalHTML(ui)}
  `;

  const tsBody = appEl.querySelector('.ts-body');
  if (tsBody && tsScroll && tsScroll.step === ui.tasting.step) tsBody.scrollTop = tsScroll.top;

  if (preserveSearch) {
    const el = document.getElementById('search-input');
    if (el) {
      el.focus();
      try {
        el.setSelectionRange(selStart, selEnd);
      } catch (e) {
        /* ignore */
      }
    }
  }

  const activeTabEl = appEl.querySelector('.tab-btn.active');
  if (activeTabEl) {
    activeTabEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  syncHistory();
}

function clearPhotoPreviews() {
  ui.photoPreviews.forEach((url) => URL.revokeObjectURL(url));
  ui.photoPreviews = [];
}

function openAddModal() {
  ui.modalMode = 'add';
  ui.editingId = null;
  ui.formDraft = {};
  ui.newPhoto = '';
  ui.photoStatus = null;
  clearPhotoPreviews();
  ui.modalOpen = true;
  render();
}

function openEditModal(id) {
  ui.modalMode = 'edit';
  ui.editingId = id;
  ui.modalOpen = true;
  render();
}

function closeModal() {
  ui.newPhoto = '';
  ui.modalOpen = false;
  ui.modalMode = 'add';
  ui.editingId = null;
  clearPhotoPreviews();
  render();
}

function closeBatch() {
  ui.batchModalOpen = false;
  ui.batchItems = [];
  clearPhotoPreviews();
  render();
}

function openPairingModal() {
  ui.pairingModalOpen = true;
  ui.pairingQuery = '';
  ui.pairingStatus = null;
  ui.pairingResults = [];
  render();
}

function closePairingModal() {
  ui.pairingModalOpen = false;
  ui.pairingStatus = null;
  ui.pairingResults = [];
  render();
}

async function handlePairingSubmit() {
  const inputEl = document.getElementById('pairing-input');
  const dish = inputEl ? inputEl.value.trim() : '';
  if (!dish) return;
  ui.pairingQuery = dish;
  ui.pairingResults = [];
  ui.pairingStatus = { state: 'busy', message: 'Claude zoekt een passende wijn…' };
  render();
  try {
    const matches = await findWinePairing(dish, state.inventory);
    if (matches.length === 0) {
      ui.pairingStatus = { state: 'err', message: 'Geen passende wijn gevonden in je voorraad voor dit gerecht.' };
    } else {
      ui.pairingStatus = null;
    }
    ui.pairingResults = matches;
  } catch (e) {
    ui.pairingStatus = { state: 'err', message: e.message };
  }
  render();
}

function submitWine() {
  const country = document.getElementById('f-country').value || 'Duitsland';
  const region = document.getElementById('f-region').value;
  const estate = document.getElementById('f-estate').value.trim();
  const name = document.getElementById('f-name').value.trim();
  const vintage = document.getElementById('f-vintage').value;
  const quantity = document.getElementById('f-quantity').value;
  const grapeVariety = document.getElementById('f-grape').value.trim();
  const color = document.getElementById('f-color').value;
  const sparkling = document.getElementById('f-sparkling').checked;
  const classification = document.getElementById('f-classification').value;
  const price = document.getElementById('f-price').value;
  const notes = document.getElementById('f-notes').value.trim();

  if (!estate || !name || !vintage) {
    alert('Vul minimaal het domein, de naam en het jaartal in.');
    return;
  }

  const wine = { country, region, estate, name, vintage, grapeVariety, color, sparkling, classification, quantity, price, notes };
  wine.regionCustom = !!region && !regionNames(country).includes(region);
  if (ui.modalMode !== 'edit' && ui.newPhoto) wine.photoData = ui.newPhoto;
  if (ui.modalMode === 'edit') {
    updateWine(ui.editingId, wine);
  } else {
    const { wine: added, isNew } = addWine(wine);
    if (isNew && !added.description) {
      enrichWineAsync(added.id);
    }
  }
  closeModal();
}

// Best-effort background task: looks up general info + flavor profile for a
// newly added wine. Fails silently — the wine just stays without extra info
// if nothing is found or the request fails.
async function enrichWineAsync(id) {
  const wine = state.inventory.find((w) => w.id === id);
  if (!wine) return;
  const data = await fetchWineEnrichment(wine);
  if (!data) return;
  const updates = { description: data.description || '', flavorProfile: data.flavorProfile || [] };
  if ((!wine.price || wine.price === 0) && data.estimatedPrice > 0) {
    updates.price = data.estimatedPrice;
  }
  const grapes = knownGrapeString(data.grapeVariety);
  if (grapes) updates.grapeVariety = grapes;
  const verified = normalizeRegion(wine.country, data.region);
  if (verified) updates.region = verified;
  updateWine(id, updates);
  render();
}

async function handlePhotoFiles(files, mode) {
  clearPhotoPreviews();
  ui.photoPreviews = Array.from(files).map((f) => URL.createObjectURL(f));
  ui.photoStatus = { state: 'busy', message: mode === 'receipt' ? 'Bon wordt gelezen…' : 'Foto\u2019s worden herkend…' };
  render();
  try {
    const items = await recognizeFromPhotos(files, mode);
    ui.photoStatus = null;
    ui.batchItems = items.map(toDraftItem);
    ui.modalOpen = false;
    ui.batchModalOpen = true;
  } catch (e) {
    ui.photoStatus = { state: 'err', message: e.message };
  }
  render();
}

function exportCSV() {
  const header = ['Land', 'Streek', 'Domein', 'Naam', 'Jaartal', 'Druivenras', 'Kwalificering', 'Aantal', 'Prijs per fles', 'Totaal'];
  const rows = state.inventory.map((w) => [
    w.country,
    w.region,
    w.estate,
    w.name,
    w.vintage,
    w.grapeVariety,
    w.classification,
    w.quantity,
    Number(w.price).toFixed(2),
    (w.quantity * Number(w.price)).toFixed(2),
  ]);
  const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `wijnvoorraad-export-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}


// ---------------------------------------------------------------------------
// Proefnotitie (kijken, ruiken, proeven, oordeel)
// ---------------------------------------------------------------------------
const TASTING_PREV = { 1: 'start', 2: '1', 3: '2', '3b': '3', 4: '3', quick: 'start' };
const TASTING_NEXT = { 1: '2', 2: '3', 3: '4' };

function openTasting(historyId, step) {
  const entry = state.history.find((h) => h.id === historyId);
  if (!entry) return;
  const wine = state.inventory.find((w) => w.id === entry.wineId);
  const type = entry.tasting && entry.tasting.appearance && entry.tasting.appearance.type ? entry.tasting.appearance.type : typeForColor(entry.color || (wine && wine.color));
  ui.tasting = {
    historyId,
    step,
    fromStart: step === 'start',
    label: `${entry.name} · ${entry.vintage}`,
    groupKey: null,
    hint: false,
    hintInfo: {
      grapeVariety: (wine && wine.grapeVariety) || entry.grapeVariety || '',
      flavorProfile: (wine && wine.flavorProfile) || entry.flavorProfile || [],
    },
    ...normalizeTasting(entry.tasting, type),
  };
  render();
}

function setTastingValue(path, value, el) {
  const t = ui.tasting;
  const [section, key] = path.split('.');
  if (section === 'appearance' && key === 'type') {
    if (t.appearance.type !== value) {
      t.appearance.type = value;
      t.appearance.color = '';
      t.nose.aromas = [];
      t.palate.aromas = [];
      t.groupKey = null;
    }
    return;
  }
  if (key === 'rating') {
    const n = Number(value);
    t.conclusion.rating = t.conclusion.rating === n ? 0 : n;
    return;
  }
  // nog een keer op dezelfde keuze tikken haalt hem weg
  t[section][key] = t[section][key] === value ? '' : value;
}

function tastingData() {
  const { appearance, nose, palate, conclusion } = ui.tasting;
  return { appearance, nose, palate, conclusion };
}

function closeTasting() {
  ui.tasting = null;
  render();
}

function handleTastingAction(action, el) {
  const t = ui.tasting;
  switch (action) {
    case 'tasting-begin':
      t.step = '1';
      break;
    case 'tasting-quick':
      t.step = 'quick';
      break;
    case 'tasting-dismiss':
      closeTasting();
      return;
    case 'tasting-prev': {
      const prev = TASTING_PREV[t.step];
      if (!prev || (prev === 'start' && !t.fromStart)) {
        closeTasting();
        return;
      }
      t.step = prev;
      break;
    }
    case 'tasting-next':
      t.step = TASTING_NEXT[t.step] || t.step;
      break;
    case 'tasting-wheel':
      t.step = '3b';
      break;
    case 'tasting-set':
      setTastingValue(el.dataset.path, el.dataset.value, el);
      break;
    case 'tasting-hint':
      t.hint = !t.hint;
      break;
    case 'tasting-group':
      t.groupKey = el.dataset.value;
      break;
    case 'tasting-aroma': {
      const list = t[el.dataset.list].aromas;
      const v = el.dataset.value;
      const i = list.indexOf(v);
      if (i >= 0) list.splice(i, 1);
      else list.push(v);
      break;
    }
    case 'tasting-save':
      saveTasting(t.historyId, tastingData());
      closeTasting();
      return;
    default:
      return;
  }
  render();
}


// ---------------------------------------------------------------------------
// Fles zoeken met een foto: herkennen, koppelen aan de voorraad, openen
// ---------------------------------------------------------------------------
function showWine(wine) {
  ui.lookup = null;
  ui.searchQuery = '';
  ui.activeTab = 'stock';
  setNav('wines', wine.country, wine.region, wine.estate);
  ui.detailId = wine.id;
  render();
}

async function handleLookupPhoto(file) {
  ui.lookup = { status: 'busy' };
  render();
  try {
    const items = await recognizeFromPhotos([file], 'label');
    const results = items.map((item) => ({ item, ...matchRecognized(state.inventory, item) }));
    if (results.length === 1 && results[0].auto) {
      showWine(results[0].auto);
      return;
    }
    ui.lookup = { status: 'done', results: results.map((r) => ({ item: r.item, wines: r.wines })) };
  } catch (e) {
    ui.lookup = { status: 'err', message: e.message || 'Herkennen is mislukt.' };
  }
  render();
}


// ---------------------------------------------------------------------------
// Druivenkeuze en controle van streek/druif
// ---------------------------------------------------------------------------
const grapeTokens = (value) => {
  const { known, unknown } = parseGrapes(value);
  return [...known, ...unknown];
};

function applyGrapeChange(picker, fn) {
  const ctx = picker.dataset.ctx;
  if (ctx === 'form') {
    const hidden = document.getElementById('f-grape');
    const next = fn(grapeTokens(hidden.value)).join(', ');
    hidden.value = next;
    picker.innerHTML = grapePickerInner(next);
  } else if (ctx === 'batch') {
    const item = ui.batchItems[Number(picker.dataset.index)];
    item.grapeVariety = fn(grapeTokens(item.grapeVariety)).join(', ');
    render();
  } else if (ctx === 'review') {
    const row = ui.review.rows[Number(picker.dataset.index)];
    row.grapeVariety = fn(grapeTokens(row.grapeVariety)).join(', ');
    render();
  }
}

function openReview() {
  ui.review = {
    estates: estateGroups(state.inventory),
    rows: state.inventory.filter(needsReview).map((w) => ({
      id: w.id,
      name: w.name,
      estate: w.estate,
      vintage: w.vintage,
      country: w.country,
      region: w.region,
      grapeVariety: w.grapeVariety || '',
    })),
  };
  render();
}

function saveReview() {
  for (const g of ui.review.estates || []) {
    if (!g.target) continue;
    for (const w of state.inventory.filter((x) => x.country === g.country && g.names.some((n) => n.name === x.estate) && x.estate !== g.target)) {
      updateWine(w.id, { estate: g.target });
    }
  }
  for (const row of ui.review.rows) {
    const custom = !!row.region && !regionNames(row.country).includes(row.region);
    updateWine(row.id, { country: row.country, region: row.region, grapeVariety: row.grapeVariety, regionCustom: custom });
  }
  ui.review = null;
  render();
}

appEl.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;

  if (action === 'backdrop-close' || action === 'backdrop-close-batch' || action === 'backdrop-close-pairing' || action === 'tasting-dismiss-backdrop' || action === 'lookup-backdrop' || action === 'review-backdrop') {
    if (e.target !== el) return; // click landed inside the modal, not on the backdrop itself
  }

  if (action === 'tasting-dismiss-backdrop') {
    if (ui.tasting) closeTasting();
    return;
  }
  if (action === 'grape-remove') {
    const picker = el.closest('.grape-picker');
    if (picker) applyGrapeChange(picker, (list) => list.filter((x) => x !== el.dataset.value));
    return;
  }
  if (action === 'open-review') {
    openReview();
    return;
  }
  if (action === 'review-close' || action === 'review-backdrop') {
    ui.review = null;
    render();
    return;
  }
  if (action === 'review-save') {
    saveReview();
    return;
  }
  if (action === 'lookup-backdrop' || action === 'lookup-close') {
    ui.lookup = null;
    render();
    return;
  }
  if (action === 'lookup-open') {
    const w = state.inventory.find((x) => x.id === el.dataset.id);
    if (w) showWine(w);
    return;
  }
  if (action === 'lookup-add') {
    const r = ui.lookup && ui.lookup.results && ui.lookup.results[Number(el.dataset.index)];
    if (r) {
      ui.batchItems = [toDraftItem(r.item)];
      ui.lookup = null;
      ui.modalOpen = false;
      ui.batchModalOpen = true;
      render();
    }
    return;
  }
  if (action.startsWith('tasting-') && ui.tasting) {
    handleTastingAction(action, el);
    return;
  }

  switch (action) {
    case 'open-tasting':
      openTasting(el.dataset.id, '1');
      break;
    case 'set-tab':
      ui.activeTab = el.dataset.tab;
      ui.detailId = null;
      render();
      break;
    case 'nav':
      ui.detailId = null;
      setNav(el.dataset.level, el.dataset.country, el.dataset.region, el.dataset.estate);
      render();
      break;
    case 'adjust':
      adjustCount(el.dataset.id, Number(el.dataset.delta));
      render();
      break;
    case 'drink': {
      const entry = markDrunk(el.dataset.id);
      render();
      if (entry) openTasting(entry.id, 'start');
      break;
    }
    case 'go-home':
      ui.activeTab = 'stock';
      ui.searchQuery = '';
      ui.colorFilter = 'All';
      ui.detailId = null;
      setNav('country');
      render();
      break;
    case 'show-by-price':
      ui.activeTab = 'price';
      ui.colorFilter = 'All';
      ui.searchQuery = '';
      ui.detailId = null;
      render();
      break;
    case 'set-color-filter':
      ui.colorFilter = el.dataset.color;
      render();
      break;
    case 'set-sort':
      ui.sortBy = el.dataset.sort;
      render();
      break;
    case 'edit-owner': {
      const name = window.prompt('Van wie is deze kelder?', state.ownerName || '');
      if (name !== null) {
        setOwnerName(name);
        render();
      }
      break;
    }
    case 'open-modal':
      openAddModal();
      break;
    case 'open-edit':
      openEditModal(el.dataset.id);
      break;
    case 'open-detail':
      ui.detailId = el.dataset.id;
      render();
      break;
    case 'close-detail':
      ui.detailId = null;
      render();
      break;
    case 'remove-wine-photo':
      if (ui.modalMode === 'edit' && ui.editingId) clearPhoto(ui.editingId);
      else ui.newPhoto = '';
      refreshPhotoSlot();
      break;
    case 'close-modal':
    case 'backdrop-close':
      closeModal();
      break;
    case 'submit-wine':
      submitWine();
      break;
    case 'delete-wine':
      if (confirm('Deze wijn volledig uit je voorraad verwijderen?')) {
        deleteWine(el.dataset.id);
        ui.detailId = null;
        closeModal();
      }
      break;
    case 'export-csv':
      exportCSV();
      break;
    case 'reset-data':
      if (confirm('Weet je zeker dat je je voorraad wilt terugzetten naar de oorspronkelijke lijst? De historie wordt ook gewist.')) {
        resetData();
        render();
      }
      break;
    case 'remove-batch-item':
      ui.batchItems.splice(Number(el.dataset.index), 1);
      render();
      break;
    case 'close-batch':
    case 'backdrop-close-batch':
      closeBatch();
      break;
    case 'submit-batch':
      ui.batchItems.forEach((b) => {
        if (!b.estate || !b.name) return;
        b.regionCustom = !!b.region && !regionNames(b.country).includes(b.region);
        const { wine: added, isNew } = addWine(b);
        if (isNew && !added.description) {
          enrichWineAsync(added.id);
        }
      });
      closeBatch();
      break;
    case 'open-pairing':
      openPairingModal();
      break;
    case 'close-pairing':
    case 'backdrop-close-pairing':
      closePairingModal();
      break;
    case 'submit-pairing':
      handlePairingSubmit();
      break;
    case 'open-detail-from-pairing':
      ui.pairingModalOpen = false;
      ui.pairingResults = [];
      ui.pairingStatus = null;
      ui.detailId = el.dataset.id;
      render();
      break;
    default:
      break;
  }
});

appEl.addEventListener('input', (e) => {
  if (e.target.id === 'ts-note' && ui.tasting) {
    ui.tasting.conclusion.note = e.target.value;
    return;
  }
  if (e.target.id === 'search-input') {
    ui.searchQuery = e.target.value;
    render();
    return;
  }
  if (e.target.dataset && e.target.dataset.batchField) {
    const idx = Number(e.target.dataset.index);
    if (e.target.tagName === 'SELECT' && (e.target.dataset.batchField === 'country' || e.target.dataset.batchField === 'region')) return; // afgehandeld in 'change'
    ui.batchItems[idx][e.target.dataset.batchField] = e.target.value;
    return;
  }
  if (e.target.dataset && e.target.dataset.batchCheckbox) {
    const idx = Number(e.target.dataset.index);
    ui.batchItems[idx][e.target.dataset.batchCheckbox] = e.target.checked;
  }
});

// Vraagt bij "Anders…" om een eigen streek; geeft de nieuwe waarde of null.
function askCustomRegion() {
  const v = (window.prompt('Welke streek? (bv. een kleine streek die niet in de lijst staat)') || '').trim();
  return v || null;
}

function refreshPhotoSlot() {
  const slot = document.getElementById('wine-photo-slot');
  if (!slot) return;
  const wine = ui.modalMode === 'edit' ? state.inventory.find((w) => w.id === ui.editingId) : null;
  slot.innerHTML = photoSlotHTML(wine ? photoSrc(wine) : ui.newPhoto);
}

async function handleWinePhotoFile(file) {
  try {
    const thumb = await makeThumbnail(await fileToDataUrl(file), null);
    if (ui.modalMode === 'edit' && ui.editingId) attachPhoto(ui.editingId, thumb);
    else ui.newPhoto = thumb;
    refreshPhotoSlot();
  } catch (err) {
    alert(err.message || 'Kon de foto niet verwerken.');
  }
}

onPhotosChanged(() => {
  if (ui.modalOpen || ui.batchModalOpen) return; // niet storen tijdens het invullen
  render();
});

appEl.addEventListener('change', (e) => {
  const t = e.target;
  if (t.type === 'file' && t.hasAttribute('data-lookup-photo')) {
    const file = t.files && t.files[0];
    t.value = '';
    if (file) handleLookupPhoto(file);
    return;
  }
  if (t.type === 'file' && t.hasAttribute('data-wine-photo')) {
    const file = t.files && t.files[0];
    t.value = '';
    if (file) handleWinePhotoFile(file);
    return;
  }
  if (t.classList && t.classList.contains('grape-add')) {
    let v = t.value;
    const picker = t.closest('.grape-picker');
    if (!v || !picker) return;
    if (v === '__other') v = (window.prompt('Welke druif? (die niet in de lijst staat)') || '').trim();
    if (v) applyGrapeChange(picker, (list) => (list.includes(v) ? list : [...list, v]));
    else applyGrapeChange(picker, (list) => list);
    return;
  }
  if (t.dataset && t.dataset.reviewEstate !== undefined && ui.review) {
    ui.review.estates[Number(t.dataset.reviewEstate)].target = t.value;
    return;
  }
  if (t.dataset && t.dataset.reviewField && ui.review) {
    const row = ui.review.rows[Number(t.dataset.index)];
    if (t.dataset.reviewField === 'country') {
      row.country = t.value;
      row.region = normalizeRegion(row.country, row.region);
    } else {
      row.region = t.value === OTHER ? askCustomRegion() || '' : t.value;
    }
    render();
    return;
  }
  if (t.id === 'f-country') {
    const region = document.getElementById('f-region');
    region.innerHTML = regionOptionsHTML(t.value, '', escapeHtml);
    return;
  }
  if (t.id === 'f-region' && t.value === OTHER) {
    const custom = askCustomRegion();
    t.innerHTML = regionOptionsHTML(document.getElementById('f-country').value, custom || '', escapeHtml);
    return;
  }
  if (t.dataset && t.dataset.batchField === 'country') {
    const item = ui.batchItems[Number(t.dataset.index)];
    item.country = t.value;
    item.region = normalizeRegion(item.country, item.region);
    render();
    return;
  }
  if (t.dataset && t.dataset.batchField === 'region') {
    const item = ui.batchItems[Number(t.dataset.index)];
    item.region = t.value === OTHER ? askCustomRegion() || '' : t.value;
    render();
    return;
  }
  if (e.target.type === 'file' && e.target.dataset.photoMode) {
    // Snapshot as a plain array before clearing .value — some browsers
    // reuse the same live FileList instance, so clearing .value empties
    // it in place and a captured reference would see 0 files too.
    const files = Array.from(e.target.files || []);
    const mode = e.target.dataset.photoMode;
    e.target.value = '';
    if (files.length > 0) {
      handlePhotoFiles(files, mode);
    }
  }
});

appEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.id === 'search-input') {
    e.preventDefault();
    const found = searchWines(state.inventory, ui.searchQuery);
    if (found.length === 1) showWine(found[0]);
    else e.target.blur(); // toetsenbord weg, zodat je de lijst ziet
    return;
  }
  if (e.key === 'Enter' && e.target.id === 'pairing-input') {
    e.preventDefault();
    handlePairingSubmit();
  }
});

(async function init() {
  await ensureUnlocked(appEl);
  await loadState();
  render();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* not a problem, e.g. during local testing */
    });
  }

  // Refresh the inventory when the app comes back into view or after being
  // open for a while, so changes from a partner trickle in.
  const maybeRefresh = () => {
    if (document.visibilityState !== 'visible') return;
    refreshFromServer().then((changed) => {
      if (changed) render();
    });
  };
  document.addEventListener('visibilitychange', maybeRefresh);
  setInterval(maybeRefresh, 15000);
})();
