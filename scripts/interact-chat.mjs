// Interaction check for Communication › Chat (docs/chat/spec.md, docs/chat/flows.md): the list and its filters, opening
// and reading, sending, reactions, threads, edit and delete, pin, mark as unread, a new message, a new channel, mute,
// Add to Q&A and Create a record from a message, offline and Retry, the guest's reduced view, a closed record's
// read-only chat, the record's Chat panel on the RFI, and the phone layout. Needs the dev server. From the repo root:
//   node scripts/interact-chat.mjs <port> <out-dir>
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(pathToFileURL(process.cwd() + '/package.json'));
const puppeteer = (await import(pathToFileURL(require.resolve('puppeteer-core')))).default;
const [port = '5173', out = ''] = process.argv.slice(2);
const EDGE = process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const KEY = 'linarc-prototypes:session:v1';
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
  const open = async (q) => { const [slug, hash = ''] = q.split('#'); await page.goto(`http://localhost:${port}/?p=${slug}&chrome=0${hash ? `#${hash}` : ''}`, { waitUntil: 'networkidle0' }); await sleep(500); };
  /** Start again from the seed, as a role and with sandbox settings. */
  const fresh = async (q, settings = {}) => {
    await open(q);
    await page.evaluate((k, s) => window.sessionStorage.setItem(k, JSON.stringify({ settings: s })), KEY, settings);
    await page.reload({ waitUntil: 'networkidle0' });
    await sleep(500);
  };
  const url = () => decodeURIComponent(page.url());
  const text = (sel = 'body') => page.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length).map((e) => e.innerText).join('\n'), sel);
  const has = async (t, sel) => (await text(sel)).includes(t);
  /** Click the last visible element whose own text or aria-label is exactly `label`. */
  const click = async (label, scope = 'body') => {
    const done = await page.evaluate((label, scope) => {
      const els = [...document.querySelectorAll(scope)].flatMap((r) => [...r.querySelectorAll('button, [role="menuitem"], [role="option"], [role="tab"], a')])
        .filter((e) => e.offsetParent && (e.getAttribute('aria-label') === label || e.textContent.trim() === label));
      const el = els[els.length - 1];
      if (el) el.click();
      return !!el;
    }, label, scope);
    if (!done) throw new Error(`nothing to click: "${label}" in ${scope}`);
    await sleep(500);
  };
  const row = async (t) => {
    const done = await page.evaluate((t) => { const el = [...document.querySelectorAll('nav[aria-label="Conversations"] [role="option"]')].find((e) => e.offsetParent && e.textContent.includes(t)); if (el) el.click(); return !!el; }, t);
    if (!done) throw new Error(`no conversation row "${t}"`);
    await sleep(600);
  };
  /** Click a control of the message that contains `t` (its action bar is in the DOM; hover only shows it). */
  const onMessage = async (t, label, scope = '') => {
    const done = await page.evaluate((t, label, scope) => {
      const m = [...document.querySelectorAll(`${scope} [data-message-id]`)].filter((e) => e.offsetParent && e.textContent.includes(t)).pop();
      if (!m) return 'no message';
      m.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
      const b = [...m.querySelectorAll('button')].find((e) => e.getAttribute('aria-label') === label || e.textContent.trim() === label);
      if (!b) return 'no control';
      b.click();
      return '';
    }, t, label, scope);
    if (done) throw new Error(`${done}: "${label}" on "${t}"`);
    await sleep(500);
  };
  const menu = async (t, item, scope = '') => { await onMessage(t, 'More actions', scope); await click(item, '[role="menu"]'); };
  const MAIN = 'section[aria-label]:not([aria-labelledby])';
  const send = async (t, scope = MAIN) => { await page.click(`${scope} form textarea`); await page.type(`${scope} form textarea`, t); await page.keyboard.press('Enter'); await sleep(500); };
  const shot = async (name) => { if (out) await page.screenshot({ path: `${out}/${name}.png` }); };
  const LIST = 'nav[aria-label="Conversations"]';

  // --- 1 the list (GC project manager, the default)
  await fresh('chat-home');
  const list = await text(LIST);
  check(['DIRECT MESSAGES', 'CHANNELS', 'RECORDS'].every((s) => list.toUpperCase().includes(s)), '1 the list has Direct messages, Channels and Records');
  check(await has('Select a conversation to read it here.'), '1 nothing is open until one is chosen');
  await click('Unread (5)', LIST).catch(async () => check(false, `1 Unread carries its count (${(await text(`${LIST} [role="radiogroup"], ${LIST}`)).slice(0, 80)})`));
  check(!(await has('Owner meeting prep', LIST)) && (await has('MEP coordination', LIST)), '1 Unread keeps only conversations with something new');
  await click('All', LIST);
  await page.type(`${LIST} input`, 'isolators');
  await sleep(300);
  check((await has('Dave Miller', LIST)) && !(await has('Field coordination', LIST)), '1 search finds a conversation by a word in a message');
  await page.evaluate((s) => { const i = document.querySelector(`${s} input`); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); }, LIST);
  await sleep(300);

  // --- 2 open, read, send
  await row('Field coordination');
  check(url().endsWith('#chat-field'), '2 a row opens its conversation and the link follows');
  check(await page.evaluate(() => !!document.querySelector('[role="separator"][aria-label="New messages"]')), '2 the New line marks where reading stopped');
  check(await page.evaluate(() => window.history.length) <= 3, '2 moving between conversations adds no history entry');
  await send('Pour confirmed for 6 am.', MAIN);
  check(await has('Pour confirmed for 6 am.', '[role="log"]'), '2 Enter sends the message');
  check(await has('You: Pour confirmed', LIST), '2 the row shows what you sent');

  // --- 3 reactions
  await onMessage('Pour confirmed', 'Add a reaction');
  await page.evaluate(() => { const b = [...document.querySelectorAll('[role="group"] button')].filter((e) => e.offsetParent && e.textContent.trim() === '👍').pop(); b.click(); });
  await sleep(400);
  check(await page.evaluate(() => [...document.querySelectorAll('[data-message-id]')].some((m) => m.textContent.includes('Pour confirmed') && m.querySelector('[aria-pressed="true"]'))), '3 a reaction is added as yours');

  // --- 4 a thread
  await onMessage('Concrete pump on the north side', 'Reply in thread');
  check(url().includes('#chat-field/cm-7') && (await has('Thread', 'aside')), '4 Reply in thread opens the thread beside the conversation');
  await send('Hardware is on the 10 am truck.', 'aside');
  check((await has('Hardware is on the 10 am truck.', 'aside')) && (await has('3 replies', `${MAIN} [role="log"]`)), '4 a reply stays in the thread and the count goes up');
  await shot('chat-thread');
  await click('Close panel');
  check(url().endsWith('#chat-field'), '4 closing the panel returns to the conversation');

  // --- 5 edit, delete, pin, mark as unread
  await menu('Pour confirmed', 'Edit');
  await page.keyboard.type(' Gate 2.');
  await click('Save', MAIN);
  check((await has('Pour confirmed for 6 am. Gate 2.', '[role="log"]')) && (await has('Edited', '[role="log"]')), '5 an edit shows as Edited');
  await menu('Pour confirmed', 'Pin');
  await click('View details', 'body').catch(async () => { await click('More'); await click('View details', '[role="menu"]'); });
  await click('Pinned', 'aside');
  check(await has('Pour confirmed', 'aside'), '5 a pinned message is listed in the details');
  await click('Close panel');
  await menu('Pour confirmed', 'Delete');
  await click('Delete', '[role="dialog"]');
  check((await has('Message deleted', '[role="log"]')) && !(await has('Pour confirmed', '[role="log"]')), '5 a deleted message leaves its place');
  await menu('the inspector moved the framing walk', 'Mark as unread');
  check(await page.evaluate((s) => { const r = [...document.querySelectorAll(`${s} [role="option"]`)].find((e) => e.textContent.includes('Field coordination')); return /\d/.test(r.querySelector('.tl-count') ? r.querySelector('.tl-count').textContent : ''); }, LIST), '5 Mark as unread brings the count back');

  // --- 6 a new message, a new channel, mute
  await click('New message');
  check(url().endsWith('#new'), '6 New message asks who it is to');
  await page.type('.rf input', 'Ray');
  await sleep(400);
  await page.evaluate(() => { const o = [...document.querySelectorAll('[role="listbox"] [role="option"]')].find((e) => e.textContent.includes('Ray Castellano')); o.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); o.click(); });
  await sleep(300);
  await click('Open conversation');
  check(/#chat-/.test(url()) && (await has('Ray Castellano', `${MAIN} header`)), `6 it opens the conversation with that person (${url().split('#')[1]})`);
  await click('New channel');
  await page.type('[role="dialog"] input', 'Level 4 pour');
  await click('Create channel', '[role="dialog"]');
  check((await has('Level 4 pour', `${MAIN} header`)) && (await has('Level 4 pour', LIST)), '6 a new channel opens and joins the list');
  await click('More');
  await click('Mute', '[role="menu"]');
  await click('More');
  check(await has('Unmute', '[role="menu"]'), '6 Mute turns into Unmute');
  await page.keyboard.press('Escape');

  // --- 7 a message becomes part of a record
  await row('RFI-142');
  await menu('We have the track down on both sides', 'Add to RFI-142 Q&A');
  await page.evaluate(() => [...document.querySelectorAll('[role="dialog"] button')].find((b) => b.textContent.trim().startsWith('Add as Step')).click());
  await sleep(700);
  check(await has('Added to the Q&A of RFI-142', '[role="log"]'), '7 Add to Q&A leaves a line under the message');
  await menu('Kenji answered by email', 'Create a record');
  const types = await text('[role="dialog"]');
  check(types.includes('Create field issue') && types.includes('The message stays in the conversation'), '7 Create a record starts on a field issue, not an RFI');
  // the drafted description must be visited; Assigned to needs a person (as scripts/interact-correspondence-link.mjs)
  await page.click('[role="dialog"] textarea');
  await page.evaluate(() => document.querySelector('[role="dialog"] textarea').blur());
  await sleep(300);
  await page.evaluate(() => { const lab = [...document.querySelectorAll('[role="dialog"] label, [role="dialog"] span')].find((l) => l.textContent.trim() === 'Assigned to'); const i = lab.closest('[class*="field"], div').parentElement.querySelector('input'); i.focus(); i.click(); });
  await sleep(500);
  await page.evaluate(() => { const leaves = [...document.querySelectorAll('[role="option"] *, li *')].filter((x) => !x.closest('nav') && x.getClientRects().length && x.children.length === 0 && x.textContent.trim().startsWith('Carlos Reyes')); const o = leaves[leaves.length - 1]; if (o) { o.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); o.click(); } });
  await sleep(500);
  await shot('chat-promote');
  await click('Create field issue', '[role="dialog"]');
  await sleep(500);
  check(/Created FI-\d+/.test(await text('[role="log"]')), '7 the message links to the record it became');

  // --- 8 the record's page: the same conversation, and the step's way back
  await open('correspondence-context-rfi#RFI-142/qa');
  check(await has('From chat · View message'), '8 the Q&A step says it came from chat');
  await click('From chat · View message');
  check((await has('RFI-142 chat', '[role="dialog"]')) && (await has('We have the track down', '[role="dialog"]')), '8 and opens the chat on the record, on that message');
  await send('Lead board is on site Monday.', '[role="dialog"]');
  check(await has('Lead board is on site Monday.', '[role="dialog"] [role="log"]'), '8 a message can be sent from the record');
  await shot('chat-on-rfi');
  await open('chat-home#chat-rfi-142');
  check(await has('Lead board is on site Monday.', '[role="log"]'), '8 and it is the same conversation in Chat');

  // --- 9 offline, Not sent, Retry
  await fresh('chat-home#chat-field', { chatOffline: true });
  await send('Crane is booked.');
  check((await has('Not sent', '[role="log"]')) && (await has('Retry', '[role="log"]')), '9 offline, a message is kept as Not sent with Retry');
  await page.evaluate((k) => { const s = JSON.parse(window.sessionStorage.getItem(k)); s.settings.chatOffline = false; window.sessionStorage.setItem(k, JSON.stringify(s)); }, KEY);
  await page.reload({ waitUntil: 'networkidle0' });
  await sleep(500);
  await onMessage('Crane is booked.', 'Retry');
  check((await has('Crane is booked.', '[role="log"]')) && !(await has('Not sent', '[role="log"]')), '9 Retry sends it once back online');

  // --- 10 a closed record is read-only; a guest sees less
  await fresh('chat-home#chat-rfi-131');
  check(await page.evaluate(() => { const t = document.querySelector('form textarea'); return !t || t.disabled; }), '10 the chat of a closed record takes no new messages');
  await fresh('chat-home', { role: 'guest_sub' });
  check(!(await has('New channel')) && !(await has('Owner meeting prep', LIST)) && !(await has('Field coordination', LIST)), '10 a guest has no New channel and none of the internal channels');
  check(await has('Level 3 framing', LIST), '10 and sees the channel they were added to');
  await fresh('chat-home', { role: 'gc_super' });
  check(await has('Field coordination', LIST), '10 the superintendent has the field channels');

  // --- 11 the phone: one part at a time
  await page.setViewport({ width: 390, height: 844 });
  await fresh('chat-home');
  check((await has('CHANNELS', LIST).catch(() => false)) || (await text(LIST)).toUpperCase().includes('CHANNELS'), '11 the phone opens on the list');
  await row('Field coordination');
  check(!(await page.evaluate((s) => !!document.querySelector(s).offsetParent, LIST)) && (await has('Field coordination', `${MAIN} header`)), '11 a row takes the whole screen');
  check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), '11 no sideways scroll at 390');
  await shot('chat-phone');
  await click('All conversations');
  check(await page.evaluate((s) => !!document.querySelector(s).offsetParent, LIST), '11 Back returns to the list');

  check(errors.length === 0, `no console errors or Vue warnings${errors.length ? `:\n     ${[...new Set(errors)].slice(0, 8).join('\n     ')}` : ''}`);
} catch (e) {
  console.log(`FAIL ${e.message}`);
  if (errors.length) console.log([...new Set(errors)].slice(0, 6).join('\n'));
  failed = true;
} finally {
  await browser.close();
}
console.log(failed ? 'INTERACT FAILED' : 'INTERACT OK');
process.exit(failed ? 1 : 0);
