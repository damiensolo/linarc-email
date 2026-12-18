// Interaction check for the Communication navigation (docs/navigation/communication-ia.md, D-92): the three header icons
// open panels over the page, one at a time; an item opens in Communication with its section selected and the way back to
// the record; a notification's action lands on the record; the menu rows; badges; All projects; a draft survives; the
// phone menu. Needs the dev server. Run from the repo root:
//   node scripts/interact-communication-nav.mjs <port> <out-dir>
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(pathToFileURL(process.cwd() + '/package.json'));
const puppeteer = (await import(pathToFileURL(require.resolve('puppeteer-core')))).default;
const [port = '5173', out = '.'] = process.argv.slice(2);
const EDGE = process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, ignoreDefaultArgs: ['--hide-scrollbars'] });
const errors = [];
let failed = false;
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) failed = true; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' || m.text().includes('[Vue warn]')) errors.push(`${m.type()}: ${m.text()}`); });
  await page.setViewport({ width: 1440, height: 900 });
  const open = async (q) => { await page.goto(`http://localhost:${port}/?p=${q}`, { waitUntil: 'networkidle0' }); await sleep(500); };
  const click = async (text, scope = 'body') => {
    const done = await page.evaluate((text, scope) => {
      const els = [...document.querySelectorAll(scope)].flatMap((r) => [...r.querySelectorAll('button, [role="menuitem"], [role="option"], [role="tab"], [role="listitem"], a, li, span, div')]).filter((e) => e.getClientRects().length && e.textContent.trim() === text);
      const el = els[els.length - 1];
      if (el) el.click();
      return !!el;
    }, text, scope);
    if (!done) throw new Error(`nothing to click: "${text}"`);
    await sleep(800);
  };
  const icon = async (name) => { await page.evaluate((n) => document.querySelector(`[data-test$="AccountSettings${n}"]`).click(), name); await sleep(800); };
  const label = (name) => page.evaluate((n) => document.querySelector(`[data-test$="AccountSettings${n}"]`).getAttribute('aria-label'), name);
  const dialogs = () => page.evaluate(() => [...document.querySelectorAll('[role="dialog"] h2')].map((h) => h.textContent.trim()));
  const row = async (text) => {
    const done = await page.evaluate((t) => { const el = [...document.querySelectorAll('[role="dialog"] [role="option"]')].find((e) => e.textContent.includes(t)); if (el) el.click(); return !!el; }, text);
    if (!done) throw new Error(`no panel row "${text}"`);
    await sleep(900);
  };
  const esc = async () => { await page.keyboard.press('Escape'); await sleep(500); };
  const url = () => page.url().replace('&theme=light', '');
  const text = () => page.evaluate(() => document.body.innerText);
  const selected = () => page.evaluate(() => { const n = document.querySelector('[role="navigation"][aria-label="Communication"] [aria-current], [role="navigation"][aria-label="Communication"] [aria-selected="true"]'); return n ? n.textContent.trim() : ''; });
  const shot = (n) => page.screenshot({ path: `${out}/${n}.png` });

  // --- from an RFI, as Alex (the project engineer)
  await open('correspondence-context-rfi&theme=light#RFI-142');
  await page.evaluate(() => { const i = [...document.querySelectorAll('input')].find((x) => x.placeholder === 'Viewing as'); i.focus(); i.click(); });
  await sleep(400);
  await page.evaluate(() => { const o = [...document.querySelectorAll('li, [role="option"], span, div')].filter((x) => x.offsetParent && x.textContent.trim() === 'GC project engineer').pop(); o.click(); });
  await sleep(900);
  await open('correspondence-context-rfi&theme=light#RFI-142');
  await page.evaluate(() => { window.__same = 1; });
  const order = await page.evaluate(() => [...document.querySelectorAll('[role="toolbar"][aria-label="Account and notifications"] [role="button"]')].map((b) => b.getAttribute('aria-label').replace(/[:( ].*$/, '')));
  check(order.slice(0, 4).join() === 'Email,Chat,Notifications,Help', `1 header order: ${order.join(', ')}`);
  check(/\(3 unread\)/.test(await label('Email')) && /\(3 unread\)/.test(await label('Message')), `1 badges: ${await label('Email')} · ${await label('Message')} · ${await label('Notifications')}`);

  await icon('Email');
  check((await dialogs()).join() === 'Email' && url().includes('correspondence-context-rfi'), '2 Email opens its panel; the RFI stays');
  check((await page.evaluate(() => (document.querySelector('[role="dialog"] h3') || {}).textContent)) === 'About RFI-142', '2 About RFI-142 comes first');
  await shot('nav-email-panel');
  await esc();
  await icon('Message');
  check((await dialogs()).join() === 'Chat', '3 Chat opens its panel, alone');
  await shot('nav-chat-panel');
  await esc();
  await icon('Notifications');
  check((await dialogs()).join() === 'Notifications', '3 Notifications opens its drawer, alone');
  await esc();
  await icon('Help');
  check(await page.evaluate(() => { const m = document.querySelector('[role="menu"][aria-label="Help"]'); return !!m && /What's new/.test(m.textContent) && /Contact support/.test(m.textContent); }), "4 Help holds What's new and Contact support");
  await shot('nav-help');
  await click('Help center');

  const bellBefore = await label('Notifications');
  await icon('Email');
  await row('Kenji');
  check(url().includes('correspondence-thread#THR-1039') && (await selected()) === 'Email', `5 the email opens in Communication with Email selected (${(url().split('?')[1])}; ${await selected()})`);
  check(/\(2 unread\)/.test(await label('Email')) && (await label('Notifications')) === bellBefore, `5 reading it lowers Email (${await label('Email')}), not the bell`);
  await shot('nav-thread-from-rfi');
  // D-102: the screen opened from the record has one back button, and it names the record; no link in the title bar
  const backTo = () => page.evaluate(() => [...document.querySelectorAll('[aria-label="Back to RFI-142"]')].filter((e) => e.getClientRects().length).length);
  check((await backTo()) === 1 && !(await page.evaluate(() => [...document.querySelectorAll('button')].some((b) => b.getClientRects().length && b.textContent.trim() === 'Back to RFI-142'))), '6 the thread\'s back button is the way back to RFI-142');
  check(await page.evaluate(() => !document.querySelector('[aria-label="Back to Email"]')), '6 and it is the only back button');
  await click('Chat', '[role="navigation"]');
  check((await backTo()) === 0, '6 moving on inside Communication drops it (the Chat list has no back)');
  await page.goBack();
  await sleep(900);
  await page.evaluate(() => document.querySelector('[aria-label="Back to RFI-142"]').click());
  await sleep(900);
  check(url().includes('correspondence-context-rfi') && url().endsWith('#RFI-142'), '6 browser Back to the thread, then its back button returns to RFI-142');
  check(await page.evaluate(() => window.__same === 1), '6 no page reload on the way');

  await icon('Message');
  await row('Kenji answered by email');
  check(url().includes('chat-home#chat-rfi-142') && (await selected()) === 'Chat', '7 a chat opens its conversation');
  check(await page.evaluate(() => [...document.querySelectorAll('[aria-label="Back to RFI-142"]')].some((e) => e.getClientRects().length)), '7 and its back button returns to RFI-142');
  check(/\(2 unread\)/.test(await label('Message')), `7 reading it lowers Chat (${await label('Message')})`);
  await page.type('form textarea', 'On it.');
  await page.keyboard.press('Enter');
  await sleep(400);
  check((await text()).includes('On it.'), '7 a message is sent');
  await shot('nav-chat');

  // --- a notification's action lands on the record
  await icon('Notifications');
  await click('Add to Q&A', '[role="dialog"]');
  check(url().includes('correspondence-context-rfi#RFI-142'), `8 a notification's action opens the record (${url().split('?')[1]})`);

  // --- the main menu
  for (const [name, slug] of [['Email', 'correspondence-list'], ['Chat', 'chat-home'], ['Notifications', 'notifications-list']]) {
    await page.evaluate(() => document.querySelector('.top-nav-bar__module [role="button"]').click());
    await sleep(500);
    if (name === 'Email') await shot('nav-menu');
    const ok = await page.evaluate((n) => {
      const menu = document.querySelector('[aria-label="Modules"]');
      const el = menu && [...menu.querySelectorAll('a, button, [role="menuitem"], [role="button"]')].find((e) => e.textContent.trim().startsWith(n));
      if (el) el.click();
      return !!el;
    }, name);
    await sleep(900);
    check(ok && url().includes(slug), `9 menu › Communication › ${name} opens ${slug}`);
  }

  // --- All projects
  await open('correspondence-list&theme=light#list');
  check(!(await text()).includes('[NHT-02]'), '10 Email opens on the current project');
  const pick = async (from, to) => { await click(from, '.top-nav-bar'); await click(to); await sleep(600); };
  await pick('Riverside Medical Center', 'All projects');
  check((await text()).includes('[NHT-02]') && (await text()).includes('PROJECT'), '10 All projects adds Northern Heights and a Project column');
  await shot('nav-all-projects');
  await click('Chat', '[role="navigation"]');
  check((await text()).includes('General'), '10 the filter holds in Chat');
  await click('Notifications', '[role="navigation"]');
  await click('All', '[role="radiogroup"], [aria-label="View"]');
  check((await text()).includes('Lobby stone'), '10 and in Notifications');
  await pick('All projects', 'Riverside Medical Center');
  check(!(await text()).includes('Lobby stone'), '10 back on one project they go');

  // --- a draft survives
  await open('correspondence-context-dwg&theme=light#A-302-Rev3');
  await icon('Email');
  await click('Compose', '[role="dialog"]');
  await sleep(600);
  check((await dialogs()).join() === 'Compose', '11 Compose replaces the Email panel');
  await page.evaluate(() => document.querySelector('[role="dialog"] .ProseMirror, [role="dialog"] [contenteditable="true"]').focus());
  await page.keyboard.type('Half a thought');
  await sleep(700);
  await page.evaluate(() => document.querySelector('[role="dialog"] [aria-label="Close"]').click());
  await sleep(700);
  await icon('Notifications');
  await esc();
  await icon('Email');
  await click('Compose', '[role="dialog"]');
  await sleep(600);
  check((await text()).includes('Half a thought'), '11 an unsent draft survives opening and closing a panel');
  await shot('nav-compose');

  // --- phone
  await page.setViewport({ width: 390, height: 844 });
  await open('correspondence-context-rfi&theme=light#RFI-142');
  await page.evaluate(() => document.querySelector('[data-test$="OverflowMenu"]').click());
  await sleep(600);
  await shot('nav-phone-menu');
  const rows = await page.evaluate(() => [...document.querySelectorAll('[role="button"]')].map((b) => b.textContent.trim()).filter((t) => /^(Email|Chat|Notifications)( ·|$)/.test(t)));
  check(rows.length === 3, `12 the phone menu has the three (${rows.join(' | ')})`);
  await page.evaluate(() => [...document.querySelectorAll('[role="button"]')].find((b) => /^Chat/.test(b.textContent.trim())).click());
  await sleep(900);
  check((await dialogs()).includes('Chat'), '12 and opens the panel');
  check(await page.evaluate(() => document.documentElement.scrollWidth <= 390), '12 no sideways scroll at 390');
} catch (e) {
  errors.push(`script: ${e.message}`);
} finally {
  await browser.close();
}
errors.forEach((e) => console.log(`ERROR ${e.slice(0, 400)}`));
console.log(failed || errors.length ? 'INTERACT FAILED' : 'INTERACT OK');
process.exit(failed || errors.length ? 1 : 0);
