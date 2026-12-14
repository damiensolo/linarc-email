// Interaction check for correspondence-thread (2026-10-17): the bounce → Update contact and resend (THR-1031), Source
// trace and promote with D-44 gating (THR-1042: Create RFI enabled only once the question was visited), reply, an
// internal note, guest role (no notes, no Delivery tab, no promote), reset. Needs the dev server. Run from the repo root:
//   node scripts/interact-correspondence-thread.mjs <port> <out-dir>
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(pathToFileURL(process.cwd() + '/package.json'));
const puppeteer = (await import(pathToFileURL(require.resolve('puppeteer-core')))).default;
const [port = '5177', out = '.'] = process.argv.slice(2);
const EDGE = process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, ignoreDefaultArgs: ['--hide-scrollbars'] });
const errors = [];
let failed = false;
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) failed = true; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const isDisabled = (b) => b.disabled || b.getAttribute('aria-disabled') === 'true' || /disabled/.test(b.className);
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' || m.text().includes('[Vue warn]')) errors.push(`${m.type()}: ${m.text().slice(0, 300)}`); });
  await page.setViewport({ width: 1440, height: 900 });
  const has = (t) => page.evaluate((t) => document.body.innerText.includes(t), t);
  const buttons = () => page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent).map((b) => b.textContent.trim()).filter(Boolean));
  const click = async (text, tag = 'button') => {
    const ok = await page.evaluate((text, tag) => {
      const els = [...document.querySelectorAll(tag)].filter((e) => e.offsetParent !== null && e.textContent.trim() === text);
      const el = els[els.length - 1];
      if (!el) return false;
      el.scrollIntoView({ block: 'center' });
      el.click();
      return true;
    }, text, tag);
    if (!ok) throw new Error(`no visible "${text}"`);
    await sleep(400);
  };
  // The composer is the product's editor (TextEditorV2): click into it and type (its change event is debounced 500ms).
  const typeMessage = async (text) => {
    const hs = await page.$$('.ProseMirror');
    let target = null;
    for (const h of hs) if (await h.evaluate((e) => !!e.offsetParent)) target = h;
    if (!target) throw new Error('no composer editor');
    await target.evaluate((e) => e.scrollIntoView({ block: 'center' }));
    await target.click();
    await page.keyboard.type(text);
    await sleep(700);
  };
  // SelectV2 closes its list on any scroll (its scroll listener is capture-phase), so bring the select on screen and
  // let that scroll settle before focusing it: a focus that scrolls would open the list and close it again.
  const openSelect = async (match) => {
    const found = await page.evaluate((match) => { const i = [...document.querySelectorAll('input')].find((i) => i.placeholder === match || i.getAttribute('aria-label') === match || i.value === match); if (!i) return false; i.scrollIntoView({ block: 'center' }); return true; }, match);
    if (!found) return false;
    await sleep(300);
    return page.evaluate((match) => { const i = [...document.querySelectorAll('input')].find((i) => i.placeholder === match || i.getAttribute('aria-label') === match || i.value === match); i.focus(); i.click(); return true; }, match);
  };

  // The Delivery tab's *Last message* block (D-83): the sent-by line, one row per recipient, the reminder count
  const lastMessage = () => page.evaluate(() => { const el = [...document.querySelectorAll('section[aria-label="Last message"]')].find((e) => e.offsetParent); return el ? el.innerText.replace(/\s+/g, ' ') : ''; });

  // --- THR-1031: bounce → Update contact and resend
  await page.goto(`http://localhost:${port}/?p=correspondence-thread&theme=light#THR-1031`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  const b1 = await buttons();
  check(b1.includes('Update contact and resend'), `bounce action present (buttons: ${b1.join(' | ')})`);
  await click('Delivery');
  const lm31 = await lastMessage();
  check(lm31.includes('Sent by Sarah Jenkins · 12 Oct, 11:00') && lm31.includes('Valerie Chen') && lm31.includes('Delivery failed 12 Oct, 11:00') && lm31.includes('vchen-old@riversidehealth.org: 550 5.1.1'), `Delivery › Last message: the failed recipient with the time and the reason (${lm31})`);
  await page.screenshot({ path: `${out}/thread-delivery-failed.png` });
  await click('Linked items');
  if (!b1.includes('Update contact and resend')) {
    console.log('    notice html:', await page.evaluate(() => { const n = document.querySelector('.inline-notice'); return n ? n.outerHTML.slice(0, 700) : 'no .inline-notice'; }));
  } else {
    await click('Update contact and resend');
    check((await has('New email address')), 'fix-contact modal opened');
    const prefilled = await page.evaluate(() => { const i = [...document.querySelectorAll('input')].find((i) => i.value.includes('@')); return i ? i.value : ''; });
    check(prefilled === 'vchen@riversidehealth.org', `address pre-filled: ${prefilled}`);
    await click('Update and resend');
    await sleep(900);
    check(await has('Contact updated and message resent'), 'resend acknowledged');
    check(!(await buttons()).includes('Update contact and resend') && (await has('Resent')), 'bounce notice gone, resent message shown');
    await click('Delivery');
    check((await has('Contact updated')), 'Delivery tab shows the contact update');
    const lm31b = await lastMessage();
    check(lm31b.includes('Valerie Chen') && lm31b.includes('Delivered') && !lm31b.includes('Delivery failed'), `Last message is now the resend, Delivered (${lm31b})`);
    await page.screenshot({ path: `${out}/thread-after-resend.png` });
  }

  // --- THR-1028 on closed RFI-131 (D-85): one line, no reply box; the RFI's Email tab disables Compose with its tooltip
  await page.goto(`http://localhost:${port}/?p=correspondence-thread&theme=light#THR-1028`, { waitUntil: 'networkidle0' });
  await sleep(700);
  check(await has("RFI-131 is closed, so email can't be sent from it.") && !(await buttons()).includes('Send'), 'closed record: the line replaces the reply box');
  await page.screenshot({ path: `${out}/thread-closed-record.png` });
  await page.goto(`http://localhost:${port}/?p=correspondence-context-rfi&theme=light#RFI-131`, { waitUntil: 'networkidle0' });
  await sleep(700);
  await click('Email');
  await sleep(500);
  const compose = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.offsetParent && x.textContent.trim() === 'Compose'); return b ? (b.disabled || b.getAttribute('aria-disabled') === 'true' || /disabled/.test(b.className)) : null; });
  check(compose === true && await has("RFI-131 is closed, so email can't be sent from it."), `closed RFI tab: Compose disabled (${compose}) and the line`);
  await page.screenshot({ path: `${out}/rfi-closed-email-tab.png` });

  // --- THR-1042: trace, promote
  await page.goto(`http://localhost:${port}/?p=correspondence-thread&theme=light#THR-1042`, { waitUntil: 'networkidle0' });
  await sleep(300);
  const b2 = await buttons();
  check(b2.includes('Promote to record'), `Promote action present (${b2.filter((b) => /Promote|Source|Send|Post/.test(b)).join(' | ')})`);
  await click('Delivery');
  const lm42 = await lastMessage();
  check(lm42.includes('Sent by Alex Morgan · 15 Oct, 09:12') && lm42.includes('Dave Miller Apex Mechanical Systems Files downloaded 15 Oct, 11:06') && lm42.includes('Sarah Jenkins Vanguard Construction Group · Cc Delivered 15 Oct, 09:12') && !lm42.includes('Reminders sent'), `Delivery › Last message: sent by, one row per recipient, no reminder line yet (${lm42})`);
  check(await has('History') && await has('Reply received'), 'Delivery › History keeps the event rows');
  await page.screenshot({ path: `${out}/thread-delivery.png` });
  await click('Linked items');
  await click('Source');
  check(await page.evaluate(() => !!document.querySelector('.ts-highlight')), 'Source trace highlights an entry');
  await click('Promote to record');
  await sleep(400);
  check(await has('Drafted by AI'), 'promote panel open with the AI chip');
  const before = await page.evaluate((fn) => { const b = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Create RFI'); return b ? eval(fn)(b) : null; }, isDisabled.toString());
  check(before === true, `Create RFI disabled before the question is visited (${before})`);
  await page.screenshot({ path: `${out}/thread-promote-panel.png` });
  await page.evaluate(() => { const t = document.querySelector('textarea#fv2-question'); t.focus(); t.blur(); });
  await sleep(300);
  const after = await page.evaluate((fn) => { const b = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Create RFI'); return b ? eval(fn)(b) : null; }, isDisabled.toString());
  check(after === false, `Create RFI enabled after visiting the question (disabled=${after})`);
  await click('Create RFI');
  await sleep(1000);
  check(await has('RFI-143 created'), 'confirmation shows RFI-143 created');
  check(await has('Promoted to RFI-143'), 'promotion event row in the thread');
  check(await has('Waiting on them'), 'thread status moved to Waiting');
  check(!(await buttons()).includes('Promote to record'), 'Promote action gone after promotion');
  await page.screenshot({ path: `${out}/thread-after-promote.png` });

  // --- reply, then an internal note
  await typeMessage('Thanks Dave, RFI-143 is with Thornton.');
  await sleep(200);
  await click('Send');
  await sleep(1000);
  check((await has('Thanks Dave, RFI-143 is with Thornton.')) && (await has('Sent. Replies land in this thread.')), 'reply appended and acknowledged');
  check(await openSelect('Message type') || await openSelect('Reply to all'), 'opened the mode select');
  await sleep(400);
  await click('Internal team note', 'li, [role="option"], span, div');
  await sleep(300);
  await typeMessage('Team: watch the $4,200 claim.');
  await sleep(200);
  await click('Post note');
  await sleep(1000);
  check((await has('Team: watch the $4,200 claim.')) && (await has('Note posted for your team.')), 'note posted and acknowledged');

  // --- guest role: no notes, no Delivery tab, no promote
  check(await openSelect('Viewing as'), 'opened the role switcher');
  await sleep(400);
  await click('Subcontractor (guest)', 'li, [role="option"], span, div');
  await sleep(1200);
  const guestText = await page.evaluate(() => document.body.innerText);
  check(!guestText.includes('Internal team note (hidden') && !guestText.includes('watch the $4,200'), 'guest sees no internal notes');
  const gb = await buttons();
  check(!gb.includes('Delivery') && !gb.includes('Promote to record'), 'guest has no Delivery tab and no Promote');
  await page.screenshot({ path: `${out}/thread-guest.png` });

  await click('Reset demo data');
  await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});
  await sleep(600);
  check((await buttons()).includes('Promote to record'), 'reset restores the unpromoted thread');
} finally {
  await browser.close();
}
errors.forEach((e) => console.log('  ' + e));
console.log(failed || errors.length ? 'THREAD INTERACT FAILED' : 'THREAD INTERACT OK');
process.exit(failed || errors.length ? 1 : 0);
