import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: process.env.DENTAL_BROWSER ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
const url = pathToFileURL(resolve(process.argv[2] ?? 'dist/index.html')).href;

try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
  const errors = [];
  desktop.on('pageerror', (error) => errors.push(error.message));
  await desktop.goto(url);
  await desktop.locator('.viewer.ready').waitFor({ timeout: 15000 });
  const stage = desktop.locator('#tooth-stage');
  const original = await stage.screenshot();
  const box = await stage.boundingBox();
  await desktop.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await desktop.mouse.down();
  await desktop.mouse.move(box.x + box.width / 2 + 150, box.y + box.height / 2 + 30, { steps: 6 });
  await desktop.mouse.up();
  assert.equal((await stage.screenshot()).equals(original), false, 'Dragging changes the view');
  await desktop.locator('#reset-tooth').click();
  // Move focus out of the viewer before comparing its pixels.
  await desktop.locator('.brand').focus();
  await desktop.mouse.move(0, 0);
  assert.equal((await stage.screenshot()).equals(original), true, 'Reset restores the original view');
  await stage.focus();
  await desktop.keyboard.press('ArrowLeft');
  await desktop.locator('.brand').focus();
  assert.equal((await stage.screenshot()).equals(original), false, 'Arrow keys change the view');
  await desktop.locator('#reset-tooth').click();
  await desktop.locator('#reset-tooth').evaluate((button) => button.blur());
  await desktop.screenshot({ path: 'desktop.png', fullPage: true });
  await desktop.getByRole('link', { name: 'Book an appointment' }).click();
  assert.equal(new URL(desktop.url()).hash, '#appointment');
  await desktop.locator('#patient').fill('Asha Sharma');
  await desktop.locator('#treatment').selectOption({ index: 1 });
  await desktop.getByRole('button', { name: 'Try demo booking' }).click();
  assert.match(await desktop.getByRole('status').textContent(), /Asha Sharma.*No appointment was booked/);
  assert.deepEqual(errors, []);
  await desktop.close();

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true
  });
  await mobile.goto(url);
  await mobile.locator('.viewer.ready').waitFor({ timeout: 15000 });
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth), 390);
  await mobile.screenshot({ path: 'mobile.png', fullPage: true, scale: 'css' });
  const mobileStage = mobile.locator('#tooth-stage');
  const beforeSwipe = await mobileStage.screenshot();
  const area = await mobileStage.boundingBox();
  const session = await mobile.context().newCDPSession(mobile);
  const x = Math.round(area.x + area.width / 3);
  const y = Math.round(area.y + area.height / 2);
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 125, y }] });
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  assert.equal((await mobileStage.screenshot()).equals(beforeSwipe), false, 'Touch swipe changes the view');
  await mobile.close();

  const fallback = await browser.newPage();
  await fallback.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...options) {
      return type.startsWith('webgl') ? null : getContext.call(this, type, ...options);
    };
  });
  await fallback.goto(url);
  assert.equal(await fallback.locator('#tooth-help').textContent(), '3D viewer unavailable on this device');
  assert.equal(await fallback.locator('.tooth-fallback').isVisible(), true);
  console.log('Desktop drag, reset, keyboard, demo form, mobile swipe, layout and WebGL fallback passed.');
} finally {
  await browser.close();
}
