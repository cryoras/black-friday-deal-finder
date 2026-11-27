import { VERDICTS, percentOff, savings, usd, checkedTime } from './verdict.js';

export const escape = value => String(value).replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`);
const stamp = deal => `<span class="stamp ${VERDICTS[deal.verdict].className}">${deal.verdict}</span>`;
const storeLink = deal => `<a class="store-link" href="${escape(deal.url)}" target="_blank" rel="noopener noreferrer">View at ${escape(deal.store)} <span aria-hidden="true">↗</span></a>`;

export function renderStats(deals) {
  const average = deals.length ? Math.round(deals.reduce((sum, deal) => sum + percentOff(deal), 0) / deals.length) : 0;
  return `<div><strong>${deals.length}</strong><span>CHECKED DEALS</span></div><div><strong>${average}<small>%</small></strong><span>AVG. DISCOUNT</span></div><div><strong>${deals.filter(deal => deal.verdict === 'TRUE LOW').length}</strong><span>TRUE LOWS</span></div>`;
}

export function renderDealCard(deal, index = 0) {
  return `<article class="deal-card" data-id="${deal.id}" data-store="${escape(deal.store)}" data-category="${escape(deal.category)}" data-discount="${percentOff(deal)}" data-price="${deal.price}">
    <div class="card-top"><span class="entry-no">${String(index + 1).padStart(2, '0')} / ${escape(deal.category)}</span>${stamp(deal)}</div>
    <h3><a href="#/deal/${deal.id}">${escape(deal.title)}</a></h3>
    <div class="price-line"><strong>${usd(deal.price)}</strong><div><s>${usd(deal.was)}</s><small>${escape(deal.referenceLabel)}</small></div><span class="discount">−${percentOff(deal)}%</span></div>
    <div class="card-action"><span class="store-chip">${escape(deal.store)}</span>${storeLink(deal)}</div>
    <p class="checked">Checked ${checkedTime(deal.checked)} — source: ${escape(deal.source)}</p>
  </article>`;
}

export function renderDealDetail(deal) {
  return `<nav class="back-nav"><a href="#/">← Back to the ledger</a><span>THE PRICE FILE / ${escape(deal.category).toUpperCase()}</span></nav>
  <article class="detail"><div class="detail-main"><p class="eyebrow">${escape(deal.store)} · ${escape(deal.category)} · USD</p><h1>${escape(deal.title)}</h1>${stamp(deal)}<div class="detail-price">${usd(deal.price)}</div><p class="reference"><s>${usd(deal.was)}</s> ${escape(deal.referenceLabel)} <span class="discount">−${percentOff(deal)}%</span></p><p class="saving">You save ${usd(savings(deal))} against this reference.</p>${storeLink(deal)}<p class="checked">Checked ${checkedTime(deal.checked)} — source: ${escape(deal.source)}</p><p class="fine">Prices exclude tax and delivery. Confirm the selected variant, seller and final total before buying.</p></div>
  <aside class="evidence-panel"><p class="eyebrow">THE EVIDENCE</p><h2>Is it really a deal?</h2><p>${escape(deal.evidence)}</p><h3>Price history note</h3><p>${escape(VERDICTS[deal.verdict].description)}</p><p>This is a recorded price check, not a continuous tracker. We do not have a complete historical price series.</p><dl><dt>Price read in</dt><dd><a href="${escape(deal.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escape(deal.source)} ↗</a></dd><dt>Research completed</dt><dd><time datetime="${deal.checked}">${checkedTime(deal.checked)}</time></dd><dt>Reference basis</dt><dd>${escape(deal.referenceLabel)}</dd></dl></aside></article>`;
}
