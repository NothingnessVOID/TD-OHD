/** Real clipboard coverage for export time defaults, edits and both time-dependent sections. */
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { PROFILE_STORAGE_KEY } from '../src/lib/profile-storage.js';
const base=(process.env.E2E_URL || 'http://127.0.0.1:5177').replace(/\/$/,'');
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome',headless:true});
try {
  const context=await browser.newContext({permissions:['clipboard-read','clipboard-write'],locale:'en-US',timezoneId:'UTC'});
  const page=await context.newPage();
  let providerModuleUrl;
  page.on('request', request => {
    if (new URL(request.url()).pathname === '/src/lib/chart-engine/sharp-provider.js') providerModuleUrl ??= request.url();
  });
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
  const exportDate = page.locator('#copy-export-time-date');
  const exportTime = page.locator('#copy-export-time-time');
  const editExportTime = async (date, time) => {
    await exportDate.fill(date);
    await exportTime.fill(time);
    await exportTime.dispatchEvent('change');
  };
  const readExportTime = async () => [await exportDate.inputValue(), await exportTime.inputValue()];
  const moments = text => [...text.matchAll(/Selected moment: ([^\n]+)/g)].map(match => match[1]);
  const dreamSection = text => text.split('【Sleep chart】')[1];
  await page.clock.setFixedTime(new Date('2026-12-05T16:17:18Z'));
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
  await openCopy();
  assert.deepEqual(await readExportTime(), ['2026-01-02', '03:04:05']);
  await editExportTime('2026-07-02', '04:05:06');
  const second = await confirmCopy(first);
  assert.deepEqual(moments(second), ['2026-07-02 04:05:06 GMT+0']);
  assert.notEqual(second.split('【Transit】')[1], first.split('【Transit】')[1]);
  assert.equal(await page.locator('#transit-date').inputValue(), '2026-01-02');
  assert.equal(await page.locator('#transit-time').inputValue(), '03:04:05');
  await page.keyboard.press('Escape');await page.locator('.nav-link[data-view="timeline"]').click();
  await page.locator('#timeline-view .tl-graph svg').waitFor({timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#timeline-view .tl-planet[data-planet="sun"] strong')?.textContent);
  const timelineDateControl = page.locator('#timeline-view [data-field="date"]');
  const timelineTimeControl = page.locator('#timeline-view [data-field="time"]');
  await timelineDateControl.fill('2026-06-03');
  await timelineTimeControl.fill('09:10:11');
  await timelineTimeControl.dispatchEvent('change');
  await page.locator('#timeline-view .tl-moment-time').filter({ hasText: '09:10:11' }).waitFor();
  await openCopy();
  assert.deepEqual(await readExportTime(), ['2026-06-03', '09:10:11']);
  assert.equal(await includeTransit.isChecked(), true);
  assert.equal(await includeDream.isChecked(), false);
  const timelineText = await confirmCopy(second);
  privacy(timelineText);
  assert.deepEqual(moments(timelineText), ['2026-06-03 09:10:11 GMT+0']);
  const expectedSun = timelineText.match(/^Sun: (\d+\.[1-6])$/m)?.[1];
  await page.waitForFunction(expected => document.querySelector('#timeline-view .tl-planet[data-planet="sun"] strong')?.textContent === expected, expectedSun);
  const timelineDate=await page.locator('#timeline-view .tl-moment-date').textContent();assert.ok(timelineText.includes(timelineDate));
  await openCopy();
  await page.locator('#copy-export-time-now').click();
  assert.deepEqual(await readExportTime(), ['2026-12-05', '16:17:18']);
  await page.keyboard.press('Escape');
  assert.equal(await timelineDateControl.inputValue(), '2026-06-03');
  assert.equal(await timelineTimeControl.inputValue(), '09:10:11');
  await page.keyboard.press('Escape');
  await page.locator('.nav-link[data-view="chart"]').click();
  await openCopy();
  assert.equal(await includeTransit.isChecked(), false);
  assert.equal(await includeDream.isChecked(), false);
  assert.deepEqual(await readExportTime(), ['2026-12-05', '16:17:18'], 'birth chart starts from now, independently of the other pages');
  assert.ok(providerModuleUrl, 'the application loaded the transit provider');
  await page.evaluate(async providerUrl => {
    const { initializeEngine } = await import(providerUrl);
    const runtime = await initializeEngine();
    const original = runtime.transit;
    window.restoreExportTransit = () => { runtime.transit = original; };
    window.exportNowCalls = 0;
    runtime.transit = async (utc, ...args) => {
      if (utc === '2026-12-05T16:20:21.000Z') window.exportNowCalls++;
      if (utc === '2026-08-03T06:07:08.000Z') {
        await new Promise(resolve => { window.releaseOlderExport = resolve; });
        const response = await original(utc, ...args);
        window.olderExportFinished = true;
        return response;
      }
      return original(utc, ...args);
    };
  }, providerModuleUrl);
  await includeTransit.check();
  await includeDream.check();
  await editExportTime('2026-08-03', '06:07:08');
  await page.waitForFunction(() => typeof window.releaseOlderExport === 'function');
  assert.equal(await confirm.isEnabled(), false);
  assert.equal(await readClipboard(), timelineText);
  await page.clock.setFixedTime(new Date('2026-12-05T16:20:21Z'));
  await page.locator('#copy-export-time-now').click();
  assert.deepEqual(await readExportTime(), ['2026-12-05', '16:20:21']);
  await page.waitForFunction(() => !document.querySelector('#copy-data-confirm').disabled);
  await page.evaluate(() => window.releaseOlderExport());
  await page.waitForFunction(() => window.olderExportFinished);
  const combined = await confirmCopy(timelineText);
  assert.equal(await page.evaluate(() => window.exportNowCalls), 1, 'both optional sections use a single snapshot');
  await page.evaluate(() => window.restoreExportTransit());
  privacy(combined);
  assert.deepEqual(moments(combined), Array(2).fill('2026-12-05 16:20:21 GMT+0'));
  assert.ok(dreamSection(combined));
  const allTransit = combined.split('【Transit】')[1].split('【Sleep chart】')[0];
  const dreamGates = new Set([1, 5, 8, 12, 15, 19, 20, 27, 28, 38, 42, 50, 53, 57, 62]);
  const overlappingRows = allTransit.split('\n').filter(line => dreamGates.has(Number(line.match(/: (\d+)\.[1-6]$/)?.[1])));
  assert.ok(overlappingRows.length, 'the test moment has dream-gate transits');
  const overlay = dreamSection(combined).split('Sleep chart transit overlay\n')[1];
  assert.ok(overlay);
  assert.deepEqual(overlay.trim().split('\n').slice(1), overlappingRows);

  await page.keyboard.press('Escape');
  await page.locator('.nav-link[data-view="dream"]').click();
  await page.locator('#dream-transit-date').fill('2026-08-03');
  await page.locator('#dream-transit-time').fill('06:07:08');
  await page.locator('#dream-transit-time').dispatchEvent('change');
  await openCopy();
  assert.deepEqual(await readExportTime(), ['2026-08-03', '06:07:08']);
  assert.equal(await includeTransit.isChecked(), false);
  assert.equal(await includeDream.isChecked(), true);
  await editExportTime('2026-12-05', '16:20:21');
  const dreamText = await confirmCopy(combined);
  privacy(dreamText);
  assert.doesNotMatch(dreamText, /【Transit】|Sleep design moment/);
  assert.equal(dreamSection(dreamText), dreamSection(combined), 'the same export time gives the same personal dream chart and overlay');
  assert.equal(await page.locator('#dream-transit-date').inputValue(), '2026-08-03');
  assert.equal(await page.locator('#dream-transit-time').inputValue(), '06:07:08');

  await page.keyboard.press('Escape');
  await page.locator('#dream-compare').click();
  await page.locator('[data-add-person="export-mock-companion"]').click();
  await page.locator('.dream-compare-head').first().waitFor();
  await openCopy();
  assert.equal(await includeTransit.isChecked(), false);
  assert.equal(await includeDream.isChecked(), true);
  assert.match(await dialog.locator('.copy-data-banner').textContent(), /current person only/);
  assert.deepEqual(await readExportTime(), ['2026-12-05', '16:20:21'], 'the comparison has no visible moment and starts from now');
  await includeTransit.check();
  const fromComparison = await confirmCopy(dreamText);
  assert.equal(dreamSection(fromComparison), dreamSection(dreamText), 'a comparison export includes the active person only');
  assert.doesNotMatch(fromComparison, /Fictional Export Companion/);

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
  console.log('PASS: real clipboard, 3 locales, page time defaults, independent edits, Now, shared Transit/Sleep snapshot, stale results, mobile and focus');
  await context.close();

  const foldContext = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], timezoneId: 'America/New_York' });
  const foldPage = await foldContext.newPage();
  await foldPage.addInitScript(() => localStorage.setItem('ohd-language', 'en'));
  await foldPage.goto(`${base}/?d=2000-05-10&t=12%3A30&tz=8`);
  await foldPage.locator('#foundation-panel .foundation-item').first().waitFor({ timeout: 60000 });
  await foldPage.locator('.nav-link[data-view="transits"]').click();
  await foldPage.locator('#transit-date').fill('2026-11-01');
  await foldPage.locator('#transit-time').fill('01:30:00');
  await foldPage.locator('#transit-time').dispatchEvent('change');
  const winterFold = String(Date.parse('2026-11-01T06:30:00Z'));
  await foldPage.locator('#transit-choice').selectOption(winterFold);
  await foldPage.locator('#more-toggle').click();
  await foldPage.locator('#chart-share-menu > summary').click();
  await foldPage.locator('#copy-data').click();
  assert.equal(await foldPage.locator('#copy-export-time-choice').inputValue(), winterFold);
  const foldConfirm = foldPage.locator('#copy-data-confirm');
  const foldExportTime = foldPage.locator('#copy-export-time-time');
  await foldExportTime.fill('');
  await foldExportTime.dispatchEvent('change');
  assert.equal(await foldConfirm.isEnabled(), false, 'an invalid export time blocks selected time-based data');
  await foldExportTime.fill('01:30:00');
  await foldExportTime.dispatchEvent('change');
  await foldPage.locator('#copy-export-time-choice').selectOption(winterFold);
  await foldConfirm.click();
  await foldPage.waitForFunction(async () => (await navigator.clipboard.readText()).includes('2026-11-01 01:30:00 GMT-5'));
  assert.equal(await foldPage.locator('#transit-choice').inputValue(), winterFold);
  await foldContext.close();
  console.log('PASS: export preserves the selected UTC offset during the DST fold');
} finally {await browser.close();}
