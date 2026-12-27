import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: process.env.DENTAL_BROWSER ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
const target = process.argv[2] ?? 'dist/index.html';
const url = target.startsWith('https://') ? target : pathToFileURL(resolve(target)).href;

async function captureTooth(stage) {
  return stage.locator('canvas').evaluate((canvas) => canvas.toDataURL());
}

async function preserveFrames(page) {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, options) {
      if (type === 'webgl2') return getContext.call(this, type, { ...options, preserveDrawingBuffer: true });
      return getContext.call(this, type, options);
    };
  });
}

try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 950 }, reducedMotion: 'reduce' });
  await preserveFrames(desktop);
  const errors = [];
  desktop.on('pageerror', (error) => errors.push(error.message));
  await desktop.goto(url);
  await desktop.locator('.viewer.ready').waitFor({ timeout: 15000 });
  const stage = desktop.locator('#tooth-stage');
  const original = await captureTooth(stage);
  assert.equal(await desktop.evaluate(async () => {
    await document.fonts.ready;
    return document.fonts.check('48px "Instrument Serif"') && document.fonts.check('16px "Manrope Variable"');
  }), true);
  const box = await stage.boundingBox();
  await desktop.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await desktop.mouse.down();
  await desktop.mouse.move(box.x + box.width / 2 + 150, box.y + box.height / 2 + 30, { steps: 6 });
  await desktop.mouse.up();
  assert.notEqual(await captureTooth(stage), original, 'Dragging changes the view');
  await desktop.locator('#reset-tooth').click();
  // Move focus out of the viewer before comparing its pixels.
  await desktop.locator('.brand').focus();
  await desktop.mouse.move(0, 0);
  assert.equal(await captureTooth(stage), original, 'Reset restores the original view');
  await desktop.getByRole('button', { name: 'Side', exact: true }).click();
  const side = await captureTooth(stage);
  assert.notEqual(side, original, 'Side preset changes the view');
  await desktop.getByRole('button', { name: 'Top', exact: true }).click();
  assert.notEqual(await captureTooth(stage), side, 'Top preset changes the view');
  await desktop.getByRole('button', { name: 'Front', exact: true }).click();
  assert.equal(await captureTooth(stage), original, 'Front preset restores the original view');
  await stage.focus();
  await desktop.keyboard.press('ArrowLeft');
  await desktop.locator('.brand').focus();
  assert.notEqual(await captureTooth(stage), original, 'Arrow keys change the view');
  await desktop.locator('#reset-tooth').click();
  await desktop.locator('#reset-tooth').evaluate((button) => button.blur());
  const portrait = desktop.locator('.care-image img');
  const studio = desktop.locator('.studio-image img');
  for (const photo of [portrait, studio]) {
    await photo.scrollIntoViewIfNeeded();
    await photo.evaluate((image) => image.decode());
  }
  await desktop.evaluate(() => window.scrollTo(0, 0));
  await desktop.screenshot({ path: 'desktop.png', fullPage: true });
  await desktop.getByText('Cosmetic dentistry', { exact: true }).first().click();
  await desktop.getByRole('link', { name: 'Plan a consultation' }).click();
  assert.equal(new URL(desktop.url()).hash, '#appointment');
  assert.equal(await desktop.locator('#treatment').inputValue(), 'Cosmetic dentistry');
  await desktop.locator('#patient').fill('Asha');
  await desktop.locator('#time-window').selectOption('Morning');
  await desktop.getByRole('button', { name: 'Preview my visit' }).click();
  assert.match(await desktop.getByRole('status').textContent(), /Asha · Cosmetic dentistry · Morning.*No appointment was booked/);
  const faq = desktop.getByText('What if I’m nervous about dental visits?');
  await faq.click();
  assert.equal(await faq.evaluate((element) => element.parentElement.open), true);
  assert.deepEqual(errors, []);
  await desktop.close();

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, reducedMotion: 'reduce'
  });
  await preserveFrames(mobile);
  await mobile.goto(url);
  await mobile.locator('.viewer.ready').waitFor({ timeout: 15000 });
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth), 390);
  const menu = mobile.getByRole('button', { name: 'Menu' });
  await menu.click();
  assert.equal(await mobile.getByRole('navigation').isVisible(), true);
  await mobile.getByRole('navigation').getByText('FAQs').click();
  assert.equal(await mobile.getByRole('navigation').isVisible(), false);
  await mobile.evaluate(() => window.scrollTo(0, 0));
  await mobile.screenshot({ path: 'mobile.png', fullPage: true, scale: 'css' });
  const mobileStage = mobile.locator('#tooth-stage');
  await mobileStage.scrollIntoViewIfNeeded();
  const beforeSwipe = await captureTooth(mobileStage);
  const area = await mobileStage.boundingBox();
  const session = await mobile.context().newCDPSession(mobile);
  const x = Math.round(area.x + area.width / 3);
  const y = Math.round(area.y + area.height / 2);
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 125, y }] });
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  assert.notEqual(await captureTooth(mobileStage), beforeSwipe, 'Touch swipe changes the view');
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
  console.log('3D presets, mouse, keyboard, reset, service links, appointment planner, FAQ, mobile layout/menu/swipe, and WebGL fallback passed.');
} finally {
  await browser.close();
}
