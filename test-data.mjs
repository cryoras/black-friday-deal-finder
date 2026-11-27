import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { deals } from './app/deals.js';
import { filterDeals, sortDeals } from './app/filters.js';
import { percentOff, savings, VERDICTS } from './app/verdict.js';

const lines = [];
function check(name, run) { run(); lines.push(`PASS ${name}`); console.log(lines.at(-1)); }
check('30 unique deals, six stores, eight categories', () => {
  assert.equal(deals.length, 30);
  assert.equal(new Set(deals.map(deal => deal.id)).size, 30);
  assert.equal(new Set(deals.map(deal => deal.store)).size, 6);
  assert.equal(new Set(deals.map(deal => deal.category)).size, 8);
});
check('all price pairs, source metadata and HTTPS retailer domains', () => {
  const hosts = { Walmart:'walmart.com', Amazon:'amazon.com', 'Best Buy':'bestbuy.com', LEGO:'lego.com', Nike:'nike.com', Dyson:'dyson.com' };
  for (const deal of deals) {
    const url = new URL(deal.url);
    assert.equal(url.protocol, 'https:');
    assert.equal(url.hostname.replace(/^www\./, ''), hosts[deal.store]);
    assert.ok(deal.was > deal.price && deal.price > 0);
    assert.ok(deal.checked.startsWith('2026-11-27'));
    assert.ok(deal.source && deal.sourceUrl && deal.evidence && VERDICTS[deal.verdict]);
    assert.equal(percentOff(deal), Math.round(100 * (deal.was - deal.price) / deal.was));
  }
});
check('search is case-insensitive and supports multiple words', () => {
  assert.equal(filterDeals(deals, {query:'SONY audio'}).length, 2);
  assert.equal(filterDeals(deals, {query:'nonexistentproduct'}).length, 0);
  assert.equal(filterDeals(deals, {query:'   '}).length, 30);
});
check('combined category, store, search and discount filters', () => {
  const expected = deals.filter(deal => deal.store === 'Best Buy' && deal.category === 'Audio' && /Sony/.test(deal.title) && percentOff(deal) >= 40);
  assert.deepEqual(filterDeals(deals, {store:'Best Buy',category:'Audio',query:'Sony',minDiscount:40}), expected);
  for (const category of new Set(deals.map(deal => deal.category))) assert.deepEqual(filterDeals(deals,{category}), deals.filter(deal=>deal.category===category));
  for (const store of new Set(deals.map(deal => deal.store))) assert.deepEqual(filterDeals(deals,{store}), deals.filter(deal=>deal.store===store));
  for (const minDiscount of [25,40,50,60]) assert.deepEqual(filterDeals(deals,{minDiscount}),deals.filter(deal=>percentOff(deal)>=minDiscount));
});
check('five sort modes, stable ties and no source mutation', () => {
  const before = JSON.stringify(deals);
  const comparators = {
    price:(a,b)=>a.price-b.price,
    discount:(a,b)=>percentOff(b)-percentOff(a),
    savings:(a,b)=>savings(b)-savings(a),
    newest:(a,b)=>b.checked.localeCompare(a.checked),
    verdict:(a,b)=>VERDICTS[a.verdict].rank-VERDICTS[b.verdict].rank || percentOff(b)-percentOff(a),
  };
  for (const [key, compare] of Object.entries(comparators)) {
    const result = sortDeals(deals,key);
    assert.equal(result.length,30);
    assert.ok(result.every((deal,i)=>!i||compare(result[i-1],deal)<=0));
  }
  assert.equal(JSON.stringify(deals),before);
});
check('static source has no external asset loading or active network APIs', () => {
  for (const file of readdirSync('app')) {
    const source=readFileSync('app/'+file,'utf8');
    assert.ok(!/fetch\s*\(|XMLHttpRequest|WebSocket|@import|@font-face/.test(source),file);
    assert.ok(!/(?:src|href)=["']https?:\/\//.test(file==='index.html'?source:''),file);
  }
});
check('app and index fit competition size caps', () => {
  const files = readdirSync('app');
  assert.ok(files.length<=993);
  assert.ok(files.reduce((sum,file)=>sum+statSync('app/'+file).size,0)<=16777216);
  assert.ok(statSync('app/index.html').size<=1048576);
});
writeFileSync('research/data-test-results.txt',lines.join('\n')+'\n');
writeFileSync('research/link-audit.txt',deals.map(deal=>`${deal.id}\n${deal.url}\nSource: ${deal.source} — ${deal.sourceUrl}\nUSD ${deal.price} / ${deal.was}; ${percentOff(deal)}% off; research completed ${deal.checked}\n`).join('\n'));
