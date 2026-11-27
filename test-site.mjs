import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { openHarness, base, saveNetwork } from './browser-harness.mjs';
import { deals } from './app/deals.js';
import { filterDeals, sortDeals } from './app/filters.js';
import { percentOff } from './app/verdict.js';
const state = await openHarness().catch(async error => {
  const message = 'FAIL browser launch: environment denied Chromium socket operations. DOM, network and visual checks could not run.\n';
  await writeFile('research/test-results.txt', message);
  console.error(message + error.message.split('\n').slice(0, 2).join('\n'));
  process.exit(1);
});
const { page, browser } = state;
const report = [];
async function check(name, fn) {
  try { await fn(); report.push('PASS ' + name); console.log(report.at(-1)); }
  catch (error) { report.push('FAIL ' + name + ': ' + error.message); console.error(report.at(-1)); }
}
const ids = () => page.locator('.deal-card').evaluateAll(cards => cards.map(card => card.dataset.id));
const expectIds = async expected => assert.deepEqual(await ids(), expected.map(deal => deal.id));
const reset = () => page.locator('#reset').click();
await page.goto(base + '/#/');
await page.waitForSelector('.deal-card');
await check('initial list renders all 30 cards (>20)', async () => { assert.equal(await page.locator('.deal-card').count(), 30); assert.match(await page.locator('#count').innerText(), /30 of 30/); });
await check('every card has prices, store link, verdict, checked time and source', async () => {
  for (const deal of deals) {
    const card = page.locator(`[data-id="${deal.id}"]`);
    assert.equal(await card.locator('.store-link').getAttribute('href'), deal.url);
    assert.equal(await card.locator('.discount').innerText(), `−${percentOff(deal)}%`);
    assert.equal(await card.locator('.stamp').innerText(), deal.verdict);
    assert.match(await card.locator('.checked').innerText(), /27 Nov 2026.*WIB.*UTC.*source:/);
    assert.ok(await card.locator('s').innerText());
  }
});
await check('search reduces the list to exact matching records', async () => {
  await page.locator('#search').fill('Sony');
  await expectIds(sortDeals(filterDeals(deals, {query:'Sony'})));
  assert.ok((await ids()).length > 0 && (await ids()).length < 30);
  for (const title of await page.locator('.deal-card h3').allTextContents()) assert.match(title, /Sony/);
});
await reset();
await check('category chips filter and expose selected state', async () => {
  await page.getByRole('button', {name:'Gaming', exact:true}).click();
  await expectIds(sortDeals(filterDeals(deals, {category:'Gaming'})));
  assert.equal(await page.getByRole('button', {name:'Gaming', exact:true}).getAttribute('aria-pressed'), 'true');
});
await reset();
await check('store filter returns only Best Buy records', async () => {
  await page.locator('#store').selectOption('Best Buy');
  await expectIds(sortDeals(filterDeals(deals, {store:'Best Buy'})));
  assert.equal((await ids()).length, 5);
});
await check('minimum discount combines with store filter', async () => {
  const before = (await ids()).length;
  await page.locator('#min-discount').selectOption('40');
  await expectIds(sortDeals(filterDeals(deals, {store:'Best Buy',minDiscount:40})));
  assert.ok((await ids()).length < before);
  assert.ok((await page.locator('.deal-card').evaluateAll(cards => cards.map(c=>Number(c.dataset.discount)))).every(n=>n>=40));
});
await check('category, query, store and minimum discount combine', async () => {
  await page.getByRole('button', {name:'Audio',exact:true}).click();
  await page.locator('#search').fill('Sony');
  await expectIds(sortDeals(filterDeals(deals,{query:'Sony',category:'Audio',store:'Best Buy',minDiscount:40})));
  assert.equal((await ids()).length, 1);
});
await reset();
await check('all five sort modes produce exact expected order', async () => {
  for (const key of ['discount','price','savings','newest','verdict']) {
    await page.locator('#sort').selectOption(key);
    await expectIds(sortDeals(deals,key));
  }
});
await check('empty state and clear filters work', async () => {
  await page.locator('#search').fill('zzzz-no-such-product');
  assert.equal((await ids()).length,0);
  assert.match(await page.locator('.empty').innerText(), /No entries match/);
  await page.getByRole('button',{name:'Show every deal'}).click();
  assert.equal((await ids()).length,30);
});
await check('detail route shows full price, checked time, verdict and source', async () => {
  await page.locator('[data-id="beats-studio-pro"] h3 a').click();
  assert.match(page.url(), /#\/deal\/beats-studio-pro$/);
  assert.equal(await page.locator('.detail-price').innerText(),'$99');
  assert.equal(await page.locator('.detail .stamp').innerText(),'TRUE LOW');
  assert.match(await page.locator('.detail .checked').innerText(), /27 Nov 2026.*WIB.*UTC/);
  assert.match(await page.locator('.evidence-panel').innerText(), /Kiplinger.*best price of 2026/s);
  assert.equal(await page.locator('#finder').isVisible(),false);
  await page.getByRole('link',{name:'Back to the ledger'}).click();
  assert.equal((await ids()).length,30);
});
await check('invalid detail has a useful return link', async () => { await page.goto(base+'/#/deal/nonexistent'); assert.match(await page.locator('#detail').innerText(), /does not exist/); await page.goto(base+'/#/'); });
await check('phone layout fits 390px without page overflow', async () => {
  await page.setViewportSize({width:390,height:844});
  const size = await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth,columns:getComputedStyle(document.querySelector('.deals')).gridTemplateColumns}));
  assert.ok(size.scroll<=size.width,JSON.stringify(size));
  assert.equal(size.columns.split(' ').length,1);
});
await check('pure filters and sorts preserve source array', async () => { const before=JSON.stringify(deals); filterDeals(deals,{query:'sony audio'}); sortDeals(deals,'price');assert.equal(JSON.stringify(deals),before);assert.equal(filterDeals(deals,{query:'SONY Audio'}).length,2); });
await check('zero external network requests', async()=>assert.deepEqual(state.external,[]));
await check('zero console or page errors',async()=>assert.deepEqual(state.errors,[]));
await saveNetwork('research/test-network.json',state);
await writeFile('research/test-results.txt',report.join('\n')+'\n');
await browser.close();
if(report.some(line=>line.startsWith('FAIL')))process.exitCode=1;
