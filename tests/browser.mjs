import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { launch, base, root, staticPage } from './static.mjs';
import { exercise } from './journeys.mjs';
import { product } from './product.mjs';

const browser = await launch();
const entries = Object.values(JSON.parse(readFileSync(root+'index.json')).entries);
const screens = entries.filter(entry => /^(penpot-|demo--)/.test(entry.id));

// Storybook navigation and documentation metadata are English; mock UI text stays Japanese.
for (const entry of entries) {
  assert.doesNotMatch(entry.title, /[\u3040-\u30ff\u3400-\u9fff]/u, entry.id);
  assert.doesNotMatch(entry.name, /[\u3040-\u30ff\u3400-\u9fff]/u, entry.id);
}

async function scenario(label, run, size) {
  const { page, failures, check } = await staticPage(browser, size);
  try {
    await run(page);
    check();
    console.log('PASS',label);
  } catch(err) {
    console.error('FAIL',label,page.frames().map(frame=>frame.url()),failures);
    throw err;
  } finally {
    await page.close();
  }
}

async function activeDemo(page) {
  const preview = page.frameLocator('#storybook-preview-iframe');
  await preview.frameLocator('demo-app iframe').locator('#view > *').first().waitFor();
  return page.frames().find(frame=>frame.url().startsWith(base+'demo.html'));
}

try {
  await scenario('Storybook opens on home and supports continuous navigation', async page=>{
    await page.goto(base);
    const demo = await activeDemo(page);
    assert.ok(page.url().endsWith('/story/demo--full-app'));
    await exercise(demo);
    await page.getByText('From Conversation to Task',{exact:true}).click();
    await page.frameLocator('#storybook-preview-iframe').frameLocator('demo-app iframe').locator('.chat-log').waitFor();
    await page.getByText('Start from Home',{exact:true}).click();
    await page.frameLocator('#storybook-preview-iframe').frameLocator('demo-app iframe').locator('#view .home').waitFor();
  });
  await scenario('Mobile presentation and keyboard drawer', async page=>{
    await page.goto(base+'demo.html');
    await page.locator('.burger').press('Enter');
    await page.locator('#rail .brand:focus').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('.burger:focus').waitFor();
    await exercise(page);
  }, {width:390, height:844});
  await scenario('Screen stories do not read, overwrite or clear full-demo state',async page=>{
    await page.goto(base+'demo.html');
    const key = 'coglatas.mock.1';
    await page.locator('#rail a[href="#/team"]').click();
    await page.locator('.chat-log').waitFor();
    await page.locator('[data-action=chat-read-all]').click();
    const saved = await page.evaluate(k=>localStorage.getItem(k),key);
    assert.ok(saved);
    await page.goto(base+'demo.html?fixture=1#/home');
    assert.equal(await page.evaluate(()=>window.C.unreadCount()),12);
    await page.locator('#rail a[href="#/dm"]').click();
    await page.locator('.chat-log').waitFor();
    await page.locator('[data-action=chat-read-all]').click();
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),saved);
    await page.locator('#rail [data-action="help"]').click();
    await page.locator('[data-action="reset"]').click();
    await page.locator('[data-action="confirm-reset"]').click();
    await page.locator('#view .home').waitFor();
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),saved);
  });
  assert.ok(screens.length >= 47);
  assert.ok(screens.some(entry=>entry.id==='demo--create-task'));
  await scenario('All '+screens.length+' demo & Penpot stories render',async page=>{
    for (const {id} of screens) {
      await page.goto(base+'iframe.html?id='+id+'&viewMode=story');
      const view = page.frameLocator('demo-app iframe').locator('#view');
      await view.locator(':scope > *').first().waitFor();
      const text = await view.innerText();
      assert.ok(text.trim().length>0,id);
      assert.doesNotMatch(text,/ページが見つかりません|undefined|NaN/,id);
    }
  });
  await scenario('Angular workflow and permissions', page=>product(page,base));
  await scenario('Mobile Angular workflow and permissions', page=>product(page,base), {width:390, height:844});
} finally {
  await browser.close();
}
