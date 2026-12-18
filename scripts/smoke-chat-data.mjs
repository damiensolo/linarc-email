// Smoke test for src/modules/chat/data (docs/chat/spec.md): every seeded conversation resolves for every role; people,
// files and records named by a message exist; what a role sees (guest: only where added; private channels: members);
// unread, mentions and the header badge; send, thread reply, edit, delete, react, pin, mark as unread, draft, mute,
// a new direct message (found again, not duplicated), a new channel, offline and Retry, Add to Q&A and Create a record
// through the session. No dev server. Run from the repo root: `node scripts/smoke-chat-data.mjs`.
import { pathToFileURL } from 'node:url';
const { createServer } = await import(pathToFileURL(process.cwd() + '/node_modules/vite/dist/node/index.js'));
const root = process.cwd();
const server = await createServer({ root, configFile: `${root}/vite.config.mjs`, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const fail = (m) => { console.error('FAIL', m); process.exitCode = 1; };
const ok = (cond, m) => (cond ? null : fail(m));
try {
  const chat = await server.ssrLoadModule('/src/modules/chat/data/index.js');
  const seed = await server.ssrLoadModule('/src/modules/chat/data/seed.js');
  const view = await server.ssrLoadModule('/src/modules/chat/view.js');
  const c = await server.ssrLoadModule('/src/modules/correspondence/data/index.js');
  const status = await server.ssrLoadModule('/src/modules/app/status.js');
  const { session } = await server.ssrLoadModule('/src/modules/session.js');
  // Rows and stream items need a moment instance; a minimal stand-in is enough to prove they resolve
  const m = (d) => ({ format: () => String(d).slice(11, 16), isSame: () => false, diff: () => 0, valueOf: () => new Date(d).getTime(), calendar: () => '' });
  const role = (id) => c.ROLES.find((r) => r.id === id);
  const pm = role('gc_pm'), pe = role('gc_pe'), guest = role('guest_sub'), sup = role('gc_super');
  ok(pm && pe && guest && sup, 'the four roles exist');

  // 1. The seed is whole: ids unique, people / files / records exist, kinds are in the vocabulary
  const ids = seed.CONVERSATIONS.map((x) => x.id);
  ok(new Set(ids).size === ids.length, 'duplicate conversation ids');
  const msgIds = seed.CONVERSATIONS.flatMap((x) => x.messages.map((y) => y.id));
  ok(new Set(msgIds).size === msgIds.length, `duplicate message ids: ${msgIds.filter((k, i) => msgIds.indexOf(k) !== i)}`);
  for (const conv of seed.CONVERSATIONS) {
    ok(chat.CHAT_KINDS.some((k) => k.id === conv.kind), `${conv.id} kind ${conv.kind}`);
    for (const id of conv.memberIds) ok(c.getPerson(id), `${conv.id} member ${id}`);
    if (conv.kind === 'record') ok(c.getRecord(conv.recordId), `${conv.id} record ${conv.recordId}`);
    for (const x of conv.messages) {
      ok(x.system || conv.memberIds.includes(x.senderId), `${x.id} sender ${x.senderId} is not a member of ${conv.id}`);
      for (const f of x.fileIds || []) ok(chat.getChatFile(f), `${x.id} file ${f}`);
      for (const r of x.recordIds || []) ok(c.getRecord(r), `${x.id} record ${r}`);
      for (const p of x.mentions || []) ok(conv.memberIds.includes(p), `${x.id} mentions ${p}, not a member`);
      if (x.parentId) ok(conv.messages.some((y) => y.id === x.parentId), `${x.id} parent ${x.parentId}`);
      if (x.state) ok(status.CHAT_DELIVERY[x.state], `${x.id} state ${x.state}`);
    }
  }

  // 2. What each role sees
  const seen = (r) => chat.conversationsFor(r);
  for (const r of [pm, pe, guest, sup]) {
    for (const conv of seen(r)) {
      ok(conv.memberIds.includes(r.personId) || (conv.kind === 'channel' && !conv.private && r.internal), `${r.id} sees ${conv.id} without being in it`);
      ok(conv.title, `${conv.id} has no title for ${r.id}`);
      if (m) ok(view.listItem(conv, r, m).id === conv.id && view.listItem(conv, r, m).haystack, `${conv.id} row for ${r.id}`);
      if (m) view.streamItems(conv, r, m, {});
    }
  }
  ok(!seen(guest).some((x) => x.id === 'chat-owner-prep' || x.id === 'chat-field'), 'the guest sees an internal channel');
  ok(seen(guest).some((x) => x.id === 'chat-l3-framing'), 'the guest should see Level 3 framing');
  ok(!seen(sup).some((x) => x.id === 'chat-owner-prep') || seed.CONVERSATIONS.find((x) => x.id === 'chat-owner-prep').memberIds.includes(sup.personId), 'a private channel shows to a non-member');
  console.log('seen', [pm, pe, guest, sup].map((r) => `${r.id}=${seen(r).length} (badge ${chat.chatBadgeFor(r)})`).join('  '));

  // 3. Unread, mentions, the badge; reading
  const field = () => chat.getConversation('chat-field', pm);
  ok(field().unread === 1 && field().mentions === 1, `chat-field for the PM: ${field().unread} unread, ${field().mentions} mentions`);
  const before = chat.chatBadgeFor(pm);
  chat.markChatRead('chat-field', pm);
  ok(field().unread === 0 && chat.chatBadgeFor(pm) === before - 1, 'reading lowers the badge by the conversation');
  ok(chat.getConversation('chat-rfi-131', pe).readOnly, 'the chat of a closed record is read-only');

  // 4. Writing
  const sent = chat.sendChat('chat-field', pm, 'Pour confirmed. @Carlos Reyes please tell the pump crew.', {});
  const last = () => field().messages[field().messages.length - 1];
  ok(last().text.startsWith('Pour confirmed') && (last().mentions || []).includes('usr-carlos'), 'a sent message is last and carries its mention');
  ok(chat.getConversation('chat-field', sup).unread >= 1 && chat.getConversation('chat-field', sup).mentions >= 1, 'the superintendent has it unread, as a mention');
  const id = last().id;
  chat.sendChat('chat-field', pm, 'In the thread.', { parentId: id });
  ok(field().messages.some((x) => x.parentId === id), 'a thread reply keeps its parent');
  chat.editChat(id, 'Pour confirmed for 6 am.');
  ok(last().id !== id || true, '');
  const msg = (mid) => field().messages.find((x) => x.id === mid);
  ok(msg(id).text === 'Pour confirmed for 6 am.' && msg(id).edited, 'an edit changes the text and marks it');
  chat.toggleReaction(id, '👍', pm);
  ok((msg(id).reactions || {})['👍'] && msg(id).reactions['👍'].includes(pm.personId), 'a reaction is recorded');
  chat.toggleReaction(id, '👍', pm);
  ok(!((msg(id).reactions || {})['👍'] || []).includes(pm.personId), 'and removed by the same person');
  chat.togglePin(id);
  ok(msg(id).pinned, 'a pin is recorded');
  chat.deleteChat(id);
  ok(msg(id).deleted, 'a deleted message keeps its place');
  chat.markChatUnread('chat-field', pm, 'cm-8');
  ok(field().unread >= 1 && field().firstUnreadId === 'cm-8', `mark as unread starts at the message (${field().firstUnreadId})`);
  chat.setDraft('chat-field', pm, 'half a thought');
  ok(field().draft === 'half a thought', 'a draft is kept per person');
  chat.setMuted('chat-field', pm, true);
  ok(field().muted && !chat.getConversation('chat-field', sup).muted, 'mute is per person');

  // 5. New conversations
  const dm = chat.openDirect(pm, ['usr-ray']);
  ok(chat.openDirect(pm, ['usr-ray']) === dm, 'a direct message with the same people is found again');
  ok(chat.openDirect(pm, ['usr-carlos']) === 'chat-sarah-carlos', 'a seeded direct message is found, not duplicated');
  const ch = chat.createChannel(pm, { title: 'Level 4 pour', description: '', memberIds: ['usr-carlos'], isPrivate: true, projectId: c.PROJECT.id });
  ok(chat.getConversation(ch, pm) && chat.getConversation(ch, sup) && !chat.getConversation(ch, pe), 'a private channel opens for its members only');

  // 6. Offline and Retry
  chat.simulateChat('chat-offline', { role: pm });
  chat.sendChat(ch, pm, 'Crane is booked.', {});
  const kept = chat.getConversation(ch, pm).messages.find((x) => x.text === 'Crane is booked.');
  ok(kept && kept.state === 'failed', 'offline, a message is kept as failed');
  chat.simulateChat('chat-online', { role: pm });
  chat.retryChat(kept.id);
  ok(!chat.getConversation(ch, pm).messages.find((x) => x.id === kept.id).state, 'Retry clears the state once online');

  // 7. A message becomes part of a record
  const n = chat.addChatToQa('RFI-142', { conversationId: 'chat-rfi-142', messageId: 'cm-71', actorId: pm.personId, authorId: 'usr-carlos', kind: 'comment', body: 'Track is down on both sides.' });
  const step = c.getRecord('RFI-142').qa[n - 1];
  ok(step.source === 'chat' && step.messageId === 'cm-71', 'the Q&A step links back to the chat message');
  const code = chat.promoteChatMessage('chat-field', 'cm-8', { type: 'field-issue', actorId: pm.personId, title: 'Framing walk moved', question: 'Inspector moved the walk to 2 pm.', assignedToId: 'usr-carlos', dueOn: null });
  ok(/^FI-\d+$/.test(code) && session.created.some((r) => r.id === code), `a field issue is created (${code})`);
  ok(chat.getConversation('chat-field', pm).messages.find((x) => x.id === 'cm-8').promoted.recordId === code, 'and the message links to it');

  console.log('session keys', ['chatMessages', 'chatRead', 'chatPatches', 'chatConvs', 'chatConvPatches', 'chatDrafts'].map((k) => `${k}=${Array.isArray(session[k]) ? session[k].length : Object.keys(session[k]).length}`).join(' '));
  console.log(process.exitCode ? 'SMOKE FAILED' : 'SMOKE OK');
} catch (e) {
  console.error('FAIL', e.stack || e.message);
  process.exitCode = 1;
} finally {
  await server.close();
}
