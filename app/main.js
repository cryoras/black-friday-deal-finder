import { deals } from './deals.js';
import { filterDeals, sortDeals } from './filters.js';
import { escape, renderDealCard, renderDealDetail, renderStats } from './views.js';

const $ = selector => document.querySelector(selector);
const state = { query: '', category: '', store: '', minDiscount: 0, sort: 'verdict' };
const categories = [...new Set(deals.map(deal => deal.category))].sort();
$('#stats').innerHTML = renderStats(deals);
$('#store').insertAdjacentHTML('beforeend', [...new Set(deals.map(deal => deal.store))].sort().map(store => `<option>${escape(store)}</option>`).join(''));
$('#categories').innerHTML = ['', ...categories].map(category => `<button type="button" data-category="${escape(category)}" aria-pressed="${!category}">${escape(category || 'All departments')}</button>`).join('');

function updateList() {
  const filtered = sortDeals(filterDeals(deals, state), state.sort);
  $('#count').textContent = `${filtered.length} of ${deals.length} deals`;
  $('#deals').innerHTML = filtered.length ? filtered.map(renderDealCard).join('') : `<div class="empty"><h3>No entries match this search.</h3><p>Try fewer words or clear the filters to see all ${deals.length} deals.</p><button type="button" id="empty-reset">Show every deal</button></div>`;
  const active = [state.query && `Search: ${state.query}`, state.category, state.store, Number(state.minDiscount) > 0 && `${state.minDiscount}%+ off`].filter(Boolean);
  $('#active-filters').textContent = active.length ? `SHOWING / ${active.join(' · ')}` : '';
  $('#active-filters').hidden = !active.length;
  document.querySelectorAll('#categories button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === state.category)));
  $('#empty-reset')?.addEventListener('click', reset);
}

function reset() {
  Object.assign(state, { query: '', category: '', store: '', minDiscount: 0, sort: 'verdict' });
  $('#filters').reset();
  updateList();
}
$('#filters').addEventListener('submit', event => event.preventDefault());
$('#search').addEventListener('input', event => { state.query = event.target.value; updateList(); });
for (const [id, key] of [['store', 'store'], ['min-discount', 'minDiscount'], ['sort', 'sort']]) {
  $(`#${id}`).addEventListener('change', event => { state[key] = event.target.value; updateList(); });
}
$('#categories').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) { state.category = button.dataset.category; updateList(); }
});
$('#reset').addEventListener('click', reset);

function route() {
  const match = location.hash.match(/^#\/deal\/([^/?]+)$/);
  const isDetail = Boolean(match);
  $('#finder').hidden = isDetail;
  $('#detail').hidden = !isDetail;
  $('.intro').hidden = isDetail;
  if (isDetail) {
    const deal = deals.find(deal => deal.id === match[1]);
    $('#detail').innerHTML = deal ? renderDealDetail(deal) : `<div class="empty"><h1>This price file does not exist.</h1><a href="#/">Return to all deals</a></div>`;
    document.title = `${deal ? deal.title : 'File not found'} | The Price Ledger`;
  } else {
    document.title = 'The Price Ledger — Black Friday Edition';
    updateList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}
window.addEventListener('hashchange', route);
route();
