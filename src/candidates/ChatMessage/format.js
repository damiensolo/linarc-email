// What a chat message's text may carry (docs/chat/spec.md §4): **bold**, _italic_, links, lists ("- " lines), line
// breaks and @mentions. Everything is escaped first, so the result is safe for v-html; nothing else is HTML.
const escape = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function inline(line, mentions, selfName) {
  let out = escape(line)
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])_([^_\n]+)_(?=$|[\s).,!?])/g, '$1<em>$2</em>')
    .replace(/(^|\s)(https?:\/\/[^\s<]+[^\s<.,)])/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>');
  // Longest names first, so "@Sarah Jenkins" is not cut at "@Sarah"
  [...mentions].sort((a, b) => b.length - a.length).forEach((name) => {
    const cls = name === selfName ? 'cm-mention cm-mention--me' : 'cm-mention';
    out = out.replace(new RegExp(`@${escapeRe(escape(name))}`, 'g'), `<span class="${cls}">@${escape(name)}</span>`);
  });
  return out;
}

/** Text → HTML. `mentions`: the names that may be mentioned; `selfName`: the reader, whose mention is marked. */
export function formatMessage(text, { mentions = [], selfName = '' } = {}) {
  const html = [];
  let list = null;
  String(text || '').split('\n').forEach((line) => {
    const item = /^\s*[-•]\s+(.*)$/.exec(line);
    if (item) {
      if (!list) list = [];
      list.push(`<li>${inline(item[1], mentions, selfName)}</li>`);
      return;
    }
    if (list) {
      html.push(`<ul>${list.join('')}</ul>`);
      list = null;
    }
    html.push(`<p>${inline(line, mentions, selfName) || '<br>'}</p>`);
  });
  if (list) html.push(`<ul>${list.join('')}</ul>`);
  return html.join('');
}
