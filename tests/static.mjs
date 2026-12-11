import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { resolve, sep } from 'node:path';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';

export const root = fileURLToPath(new URL('../storybook-static/', import.meta.url));
export const base = 'https://example.invalid/CoglatasMockApp/';
export const launch = () => chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined});

export async function staticPage(browser, viewport = {width: 1536, height: 1024}) {
  const page = await browser.newPage({viewport, locale: 'ja-JP', reducedMotion: 'reduce', serviceWorkers:'block'});
  page.setDefaultTimeout(10000);
  const failures = [];
  page.on('pageerror', err => failures.push(err.message));
  page.on('console', msg => { if(msg.type()==='error') failures.push(msg.text().slice(0,250)); });
  // Emulate a static deployment under a project subdirectory without a server.
  // Fail on missing assets, cross-origin requests and unexpected API traffic.
  await page.route('**/*', async route => {
    const request = route.request();
    const url = request.url();
    const suffix = new URL(url).pathname.slice(new URL(base).pathname.length);
    const path = resolve(root,decodeURIComponent(suffix || 'index.html'));
    if (!url.startsWith(base) || request.method() !== 'GET' || !path.startsWith(resolve(root)+sep) ||
        !existsSync(path) || /^(api|hubs)\//.test(suffix)) {
      failures.push(request.method()+' '+url);
      return route.abort();
    }
    await route.fulfill({path});
  });
  page.on('websocket', socket => failures.push(socket.url()));
  return { page, failures, check: () => assert.deepEqual(failures, []) };
}
