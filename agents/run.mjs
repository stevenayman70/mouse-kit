// Several real Claude Code agents build one page at the same time. The cursors are drawn, but each one sits where its agent is writing.
// 1) node run.mjs      2) open http://localhost:4418      The agents start when the page opens.
// What they build is in agents.json. The result: results/<name>/page.html, and replay.html to watch it again.
// Options: node run.mjs [name] [model]. Uses your own Claude Code login and plan. By Steven Tawfik, MIT licence.
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)), NAME = process.argv[2] || `page-${Date.now()}`, MODEL = process.argv[3] || 'sonnet', PORT = 4418;
const OUT = path.join(DIR, 'results', NAME), SITE = path.join(OUT, 'site');
const AGENTS = JSON.parse(fs.readFileSync(path.join(DIR, 'agents.json'), 'utf8'));
const page = (ev) => fs.readFileSync(path.join(DIR, 'view.html'), 'utf8').replace('/*AGENTS*/null', () => JSON.stringify(AGENTS)).replace('/*EVENTS*/null', () => ev.replace(/<\/script/gi, '<\\/script'));
if (process.argv[3] === '--replay') { fs.writeFileSync(path.join(OUT, 'replay.html'), page(fs.readFileSync(path.join(OUT, 'events.json'), 'utf8'))); process.exit(0); } // remake the replay after changing view.html
if (fs.existsSync(path.join(OUT, 'events.json'))) { console.error(`${NAME} exists, pick another name`); process.exit(1); }
fs.mkdirSync(SITE, { recursive: true });
const prompt = (a) => `You are one of ${AGENTS.sections.length} agents building one page together, at the same time. ${AGENTS.brief}
Your part: ${a.task}
Your box is exactly ${a.w}x${a.h} px, already placed on the page. Fill it completely and never overflow it: count your heights. Root element: <section class="${a.id}">, width 100%, height 100%, box-sizing border-box.
Use the Write tool once to create ${a.id}.html in the current folder: first one <style> block (max 45 short lines, every selector starts with .${a.id}), then the HTML. A fragment only: no html/head/body, no script, no external files, no images, no emoji. Write it straight away, no plan, no other files. Then answer with one word: done.`;

const events = [], clients = new Set(), begin = Date.now(); let t0 = begin;
const emit = (e) => { const x = { t: Date.now() - t0, ...e }; events.push(x); for (const c of clients) c.write(`data: ${JSON.stringify(x)}\n\n`); };
/** the readable part of a half-received {"file_path": "...", "content": "..."} */
function partial(raw) {
  const m = raw.match(/"content"\s*:\s*"/); if (!m) return '';
  let s = raw.slice(m.index + m[0].length), i = 0;
  while (i < s.length && s[i] !== '"') { if (s[i] === '\\') { const n = s[i + 1] === 'u' ? 6 : 2; if (i + n > s.length) break; i += n; } else i++; }
  try { return JSON.parse(`"${s.slice(0, i)}"`); } catch { return null; }
}
function agent(a, k) {
  return new Promise((done) => {
    const p = spawn('claude', ['-p', '--model', MODEL, '--safe-mode', '--tools', 'Write', '--permission-mode', 'acceptEdits', '--output-format', 'stream-json', '--include-partial-messages', '--verbose', '--no-session-persistence'], { cwd: SITE, stdio: ['pipe', 'pipe', 'pipe'], shell: process.platform === 'win32' });
    p.on('error', () => { console.error('Claude Code was not found. Install it, run "claude" once to log in, then try again.'); process.exit(1); });
    p.stdin.end(prompt(a));
    let buf = '', raw = null, sent = '', err = ''; emit({ a: k, k: 'start', pid: p.pid });
    p.stderr.on('data', (d) => { err += d; });
    p.stdout.setEncoding('utf8').on('data', (d) => {
      buf += d; const lines = buf.split('\n'); buf = lines.pop();
      for (const l of lines) { let j; try { j = JSON.parse(l); } catch { continue; }
        const e = j.event; if (j.type === 'result') emit({ a: k, k: 'result', ok: !j.is_error, turns: j.num_turns, cost: j.total_cost_usd, model: Object.keys(j.modelUsage || {}) });
        if (!e) continue;
        if (e.type === 'content_block_start') { raw = e.content_block.type === 'tool_use' && e.content_block.name === 'Write' ? '' : null; if (raw === '') { sent = ''; emit({ a: k, k: 'write' }); } }
        if (e.type === 'content_block_delta' && e.delta.type === 'input_json_delta' && raw !== null) { raw += e.delta.partial_json; const c = partial(raw); if (c && c.length > sent.length) { emit({ a: k, k: 'code', s: c.slice(sent.length) }); sent = c; } }
      } });
    p.on('close', (code) => {
      const f = path.join(SITE, `${a.id}.html`), file = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
      const same = file.trim() === sent.trim(); emit({ a: k, k: 'done', code, same });
      console.log(`${a.id}: exit ${code}, ${file.length} characters, file on disk ${same ? 'equals' : 'DIFFERS FROM'} what was streamed, ${((Date.now() - t0) / 1000).toFixed(1)} s ${err.slice(0, 300)}`); done(file && same);
    });
  });
}
let opened; const ready = new Promise((r) => { opened = r; });
const server = http.createServer((q, r) => {
  if (q.url === '/events') { r.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }); for (const e of events) r.write(`data: ${JSON.stringify(e)}\n\n`); clients.add(r); opened(); q.on('close', () => clients.delete(r)); return; }
  r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(page('null'));
}).listen(PORT, '127.0.0.1');
console.log(`Open http://localhost:${PORT} in your browser. The agents start when the page opens.`);
await ready; t0 = Date.now();
const ok = await Promise.all(AGENTS.sections.map(agent));
fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify(events));
fs.writeFileSync(path.join(OUT, 'replay.html'), page(JSON.stringify(events)));
fs.writeFileSync(path.join(OUT, 'page.html'), `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=1470"><title>page</title><style>*{margin:0}body{background:${AGENTS.background};font-family:system-ui,sans-serif}.page{position:relative;width:1470px;height:919px;margin:auto}.part{position:absolute;border-radius:28px;overflow:hidden}</style><div class="page">
${AGENTS.sections.map((a) => `<div class="part" style="left:${a.x}px;top:${a.y}px;width:${a.w}px;height:${a.h}px">${fs.existsSync(path.join(SITE, `${a.id}.html`)) ? fs.readFileSync(path.join(SITE, `${a.id}.html`), 'utf8') : ''}</div>`).join('\n')}
</div></html>`);
console.log(ok.every(Boolean) ? `Done in ${((Date.now() - t0) / 1000).toFixed(1)} s: ${path.join(OUT, 'page.html')}` : 'One part failed. Run it again.'); server.close(); process.exit(ok.every(Boolean) ? 0 : 1);
