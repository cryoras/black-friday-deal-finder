import { percentOff, savings, VERDICTS } from './verdict.js';

export function filterDeals(deals, { query = '', category = '', store = '', minDiscount = 0 } = {}) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return deals.filter(deal => {
    const text = `${deal.title} ${deal.store} ${deal.category} ${deal.verdict}`.toLowerCase();
    return words.every(word => text.includes(word)) && (!category || deal.category === category) && (!store || deal.store === store) && percentOff(deal) >= Number(minDiscount);
  });
}

export function sortDeals(deals, sortKey = 'verdict') {
  const byTitle = (a, b) => a.title.localeCompare(b.title, 'en');
  const sorts = {
    verdict: (a, b) => VERDICTS[a.verdict].rank - VERDICTS[b.verdict].rank || percentOff(b) - percentOff(a) || byTitle(a, b),
    discount: (a, b) => percentOff(b) - percentOff(a) || byTitle(a, b),
    price: (a, b) => a.price - b.price || byTitle(a, b),
    savings: (a, b) => savings(b) - savings(a) || byTitle(a, b),
    newest: (a, b) => b.checked.localeCompare(a.checked) || byTitle(a, b),
  };
  return [...deals].sort(sorts[sortKey] || sorts.verdict);
}
