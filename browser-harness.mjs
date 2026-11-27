import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
const require = createRequire('/home/hatch/workspace/projects/makefun/work/tools/shots/package.json');
export const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
export const base = 'http://localhost:8093';
export async function openHarness(viewport = { width: 1280, height: 800 }) {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const requests = [], errors = [], external = [];
  const root = resolve('app');
  const routed = process.env.BF_INTERCEPT === '1';
  context.on('request', request => {
    requests.push(request.url());
    if (new URL(request.url()).origin !== base) external.push(request.url());
  });
  if (routed) await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== base) { external.push(url.href); await route.abort(); return; }
    const file = resolve(root, '.' + (url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname)));
    if (!file.startsWith(root + sep)) { await route.fulfill({status:403, body:'Forbidden'}); return; }
    try {
      const body = await readFile(file);
      const contentType = {'.html':'text/html', '.css':'text/css', '.js':'text/javascript'}[extname(file)] || 'application/octet-stream';
      await route.fulfill({status:200, contentType, body});
    } catch { await route.fulfill({status:404, body:'Not found'}); }
  });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  return { browser, page, requests, errors, external, routed };
}
export async function saveNetwork(file, state) {
  await writeFile(file, JSON.stringify({ mode: state.routed ? 'Playwright localhost file interception (socket bind denied)' : 'HTTP static server', requests: state.requests, external: state.external, consoleErrors: state.errors }, null, 2) + '\n');
}
