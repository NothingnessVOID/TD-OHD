/** Real clipboard coverage using existing rendered chart and transit snapshots. */
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { PROFILE_STORAGE_KEY } from '../src/lib/profile-storage.js';
const base=(process.env.E2E_URL || 'http://127.0.0.1:5177').replace(/\/$/,'');
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome',headless:true});
try {
  const context=await browser.newContext({permissions:['clipboard-read','clipboard-write'],locale:'en-US'});
  const page=await context.newPage();
  await page.addInitScript(({ key, person }) => localStorage.setItem(key, JSON.stringify([person])), {
    key: PROFILE_STORAGE_KEY,
    person: { id: 'export-mock-companion', name: 'Fictional Export Companion', birthDate: [1999, '03', 21].join('-'), birthTime: '07:00', location: { timezone: 0 } },
  });
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`${base}/?d=2000-05-10&t=12%3A30&tz=8&n=PRIVATE_EXPORT_NAME`);
  await page.locator('#foundation-panel .foundation-item').first().waitFor({timeout:60000});
  const share=async()=>{
    if(!await page.locator('#more-menu').evaluate(node=>node.open)) await page.locator('#more-toggle').click();
    if(!await page.locator('#chart-share-menu').evaluate(node=>node.open)) await page.locator('#chart-share-menu > summary').click();
  };
  const dialog = page.locator('#copy-data-dialog');
  const includeTransit = page.locator('#copy-data-transit');
  const includeDream = page.locator('#copy-data-dream');
  const confirm = page.locator('#copy-data-confirm');
  const readClipboard = () => page.evaluate(() => navigator.clipboard.readText());
  await page.evaluate(() => navigator.clipboard.writeText('clipboard test marker'));
  const openCopy = async () => {
    await share();
    await page.locator('#copy-data').click();
    await dialog.waitFor();
  };
  const confirmCopy = async previous => {
    await confirm.click();
    await page.waitForFunction(async previous => await navigator.clipboard.readText() !== previous, previous);
    return readClipboard();
  };
  const copy = async (transit, dream) => {
    const previous = await readClipboard();
    await openCopy();
    assert.equal(await includeTransit.isChecked(), transit);
    assert.equal(await includeDream.isChecked(), dream);
    return confirmCopy(previous);
  };
  const privacy=text=>assert.doesNotMatch(text,/PRIVATE_EXPORT_NAME|2000-05-10|12:30|2000-02-11|Shanghai|上海|birthDate|birthTime|https?:\/\//);
  for(const [locale,title,p,d,excluded] of [
    ['en','Basic structure','Personality','Design','Excluded.'],
    ['zh-CN','基础结构','人格','设计','本次不包含。'],
    ['zh-Hant','基礎結構','人格','設計','本次不包含。'],
  ]) {
    if(!await page.locator('#more-menu').evaluate(node=>node.open)) await page.locator('#more-toggle').click();
    await page.locator('#language-menu > summary').click();
    await page.locator(`[data-language="${locale}"]`).click();
    await openCopy();
    assert.equal(await includeTransit.isChecked(), false);
    assert.equal(await includeDream.isChecked(), false);
    for (const option of ['transit', 'dream']) {
      assert.ok((await page.locator(`#copy-data-${option}-note`).textContent()).endsWith(excluded));
    }
    const text = await confirmCopy(await readClipboard());
    assert.ok(text.includes(`【${title}】`));assert.ok(text.includes(`${p} 23.2 ｜ ${d} 49.4`));
    privacy(text);assert.doesNotMatch(text,/【Transit】|【行运】|【行運】/);
    assert.deepEqual(await page.locator('#chart-share-menu button').evaluateAll(nodes=>nodes.map(n=>n.id)),['share-chart','copy-data','save-image','invite-compare']);
    await page.keyboard.press('Escape');
  }
  await page.locator('#more-toggle').click();await page.locator('#language-menu > summary').click();await page.locator('[data-language="en"]').click();await page.keyboard.press('Escape');
  await page.locator('.nav-link[data-view="transits"]').click();
  const setMoment=async(date,time)=>{
    await page.locator('#transit-date').fill(date);
    await page.locator('#transit-time').fill(time);
    await page.locator('#transit-time').dispatchEvent('change');
    await page.waitForFunction(async ({date,time})=>{
      const {getCurrentTransitExportData}=await import('/src/views/transits.js');
      const value=getCurrentTransitExportData();return value?.date===date&&value?.time===time;
    },{date,time},{timeout:60000});
  };
  await setMoment('2026-01-02','03:04:05');
  const first=await copy(true, false);privacy(first);
  assert.ok(first.includes('2026-01-02 03:04:05 GMT'));
  assert.deepEqual(await page.locator('#chart-share-menu button').evaluateAll(nodes=>nodes.map(n=>n.id)),['copy-data','save-image']);
  const renderedSun=await page.locator('#transits-view .tl-planet[data-planet="sun"] .bg-planet-act').textContent();
  assert.ok(first.split('【Transit】')[1].includes(`Sun: ${renderedSun}`));
  // Delay the next snapshot so clicking Copy data exercises the stale-data guard.
  await page.evaluate(async()=>{
    const providerUrl=performance.getEntriesByType('resource').map(r=>r.name).find(name=>/\/src\/lib\/chart-engine\/sharp-provider\.js(?:\?|$)/.test(name));
    const {initializeEngine}=await import(providerUrl);
    const runtime=await initializeEngine();
    const original=runtime.transit;
    window.exportSnapshotCalls=0;
    runtime.transit=async (...args)=>{
      window.exportSnapshotCalls++;
      await new Promise(resolve=>window.releaseExportSnapshot=resolve);
      runtime.transit=original;
      return original(...args);
    };
  });
  await page.locator('#transit-date').evaluate(node=>{node.value='2026-07-02';node.dispatchEvent(new Event('change',{bubbles:true}));});
  await page.waitForFunction(()=>typeof window.releaseExportSnapshot==='function');
  await openCopy();
  assert.equal(await includeTransit.isChecked(), true);
  if (await confirm.isEnabled()) await confirm.click();
  assert.equal(await readClipboard(), first, 'a selected but unavailable Transit does not copy the previous moment');
  assert.ok(await dialog.isVisible(), 'the user can change selections while Transit is unavailable');
  await includeTransit.uncheck();
  const natalOnly = await confirmCopy(first);
  assert.doesNotMatch(natalOnly, /【Transit】/);
  assert.equal(await page.evaluate(()=>window.exportSnapshotCalls),1,'copy performs no additional calculation');
  await page.evaluate(()=>window.releaseExportSnapshot());
  await page.waitForFunction(async()=> (await import('/src/views/transits.js')).getCurrentTransitExportData()?.date==='2026-07-02',null,{timeout:60000});
  const second=await copy(true, false);privacy(second);assert.ok(second.includes('2026-07-02 03:04:05 GMT'));assert.notEqual(first,second);
  const newSun=await page.locator('#transits-view .tl-planet[data-planet="sun"] .bg-planet-act').textContent();
  assert.ok(second.split('【Transit】')[1].includes(`Sun: ${newSun}`));assert.notEqual(newSun,renderedSun);
  await page.keyboard.press('Escape');await page.locator('.nav-link[data-view="timeline"]').click();
  await page.locator('#timeline-view .tl-graph svg').waitFor({timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#timeline-view .tl-planet[data-planet="sun"] strong')?.textContent);
  const timelineText=await copy(true, false);privacy(timelineText);assert.ok(timelineText.includes('【Transit】'));
  const timelineSun=await page.locator('#timeline-view .tl-planet[data-planet="sun"] strong').textContent();
  assert.ok(timelineText.split('【Transit】')[1].includes(`Sun: ${timelineSun}`));
  const timelineDate=await page.locator('#timeline-view .tl-moment-date').textContent();assert.ok(timelineText.includes(timelineDate));
  await page.keyboard.press('Escape');
  await page.locator('.nav-link[data-view="chart"]').click();
  await openCopy();
  assert.equal(await includeTransit.isChecked(), false);
  assert.equal(await includeDream.isChecked(), false);
  await includeTransit.check();
  await includeDream.check();
  const combined = await confirmCopy(timelineText);
  privacy(combined);
  assert.match(combined, /【Transit】\nSelected moment: 2026-07-02 03:04:05 GMT/);
  assert.match(combined, /【Sleep chart】/);

  await page.keyboard.press('Escape');
  await page.locator('.nav-link[data-view="dream"]').click();
  const dreamText = await copy(false, true);
  privacy(dreamText);
  assert.doesNotMatch(dreamText, /【Transit】|Sleep design moment/);
  assert.equal(combined.split('【Sleep chart】')[1], dreamText.split('【Sleep chart】')[1],
    'the same personal dream chart is copied before and after visiting the Dream page');
  await page.keyboard.press('Escape');
  await page.locator('#dream-transit-date').fill('2026-08-03');
  await page.locator('#dream-transit-time').fill('06:07:08');
  await page.locator('#dream-transit-time').dispatchEvent('change');
  await openCopy();
  await includeTransit.check();
  await includeDream.uncheck();
  const dreamTransitOnly = await confirmCopy(dreamText);
  privacy(dreamTransitOnly);
  assert.match(dreamTransitOnly, /【Transit】\nSelected moment: 2026-08-03 06:07:08 GMT/);
  assert.doesNotMatch(dreamTransitOnly, /【Sleep chart】/);

  await page.keyboard.press('Escape');
  await page.locator('#dream-compare').click();
  await page.locator('[data-add-person="export-mock-companion"]').click();
  await page.locator('.dream-compare-head').first().waitFor();
  await openCopy();
  assert.equal(await includeTransit.isChecked(), false);
  assert.equal(await includeDream.isChecked(), true);
  assert.match(await dialog.locator('.copy-data-banner').textContent(), /current person only/);
  const fromComparison = await confirmCopy(dreamTransitOnly);
  assert.equal(fromComparison, dreamText, 'a comparison export includes the active person only');
  assert.doesNotMatch(fromComparison, /Fictional Export Companion|\b\d{4}-\d{2}-\d{2}\b/);

  await page.keyboard.press('Escape');
  await page.locator('.nav-link[data-view="chart"]').click();
  await page.setViewportSize({ width: 390, height: 844 });
  await openCopy();
  const box = await dialog.boundingBox();
  assert.ok(box.x >= 0 && box.x + box.width <= 390);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.ok(await page.evaluate(() => ['copy-data', 'more-toggle'].includes(document.activeElement?.id)
    || document.activeElement === document.querySelector('#chart-share-menu > summary')),
  'focus returns to a share trigger');
  await page.setViewportSize({ width: 1280, height: 720 });
  for(const view of ['connection','team','wa','library']) {
    await page.keyboard.press('Escape');await page.locator(`.nav-link[data-view="${view}"]`).click();
    assert.equal(await page.locator('#copy-data').count(),0,`${view} has no Human Design data export`);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS: real clipboard, 3 locales, anonymous natal output, Transit and Timeline moments, Dream, combined opt-ins, mobile dialog, focus and excluded views');
  await context.close();
} finally {await browser.close();}
