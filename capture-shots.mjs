import assert from 'node:assert/strict';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { openHarness, base, saveNetwork } from './browser-harness.mjs';
const specs=JSON.parse(await readFile('shots.json','utf8'));
await mkdir('screenshots',{recursive:true});
const state=await openHarness();
try {
  for(const shot of specs){
    await state.page.setViewportSize(shot.viewport);
    // Reset the complete list state before every shot, including detail shots.
    await state.page.goto(base+'/#/');
    await state.page.waitForFunction(()=>window.__shotReady);
    await state.page.locator('#reset').click();
    await state.page.goto(base+'/'+shot.path);
    await state.page.waitForFunction(()=>window.__shotReady);
    if(shot.filters){
      await state.page.getByRole('button',{name:shot.filters.category,exact:true}).click();
      await state.page.locator('#min-discount').selectOption(String(shot.filters.minDiscount));
    }
    await state.page.evaluate(()=>document.fonts.ready);
    let bytes=Infinity,quality=82;
    while(bytes>262144 && quality>=32){
      await state.page.screenshot({path:'screenshots/'+shot.file,type:'jpeg',quality,fullPage:false});
      bytes=(await stat('screenshots/'+shot.file)).size;
      quality-=10;
    }
    assert.ok(bytes<=262144,shot.file+' exceeds screenshot cap');
    assert.ok(Math.max(shot.viewport.width,shot.viewport.height)<=1280);
    assert.ok(Math.min(shot.viewport.width,shot.viewport.height)>=360);
    console.log(`PASS ${shot.file}: ${shot.viewport.width}x${shot.viewport.height}, ${bytes} bytes`);
  }
  assert.deepEqual(state.external,[],'External requests during screenshots');
  assert.deepEqual(state.errors,[],'Console errors during screenshots');
  await saveNetwork('research/screenshot-network.json',state);
  console.log(`PASS network audit: ${state.requests.length} localhost requests, zero external requests and console errors`);
} finally { await state.browser.close(); }
