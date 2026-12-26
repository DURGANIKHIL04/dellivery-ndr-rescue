const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { client } = require('./tms');
const { handle, greet, fill } = require('./agent');
const env = process.env, DB = env.DB_FILE || 'store.json';
const REMIND = Number(env.REMINDER_MINUTES || 30) * 60000;
let db = { convs: {}, optouts: [] };
try { db = JSON.parse(fs.readFileSync(DB)); } catch {}
const keys = new Map(), locks = new Map(); // TMS keys stay in memory only
const save = () => fs.writeFileSync(DB, JSON.stringify(db));
const tmsFor = c => client(keys.get(c.id) || env.TMS_API_KEY);
const hash = p => crypto.createHash('sha256').update(String(p)).digest('hex');
const log = (c, type, text = '') => c.timeline.push({ at: new Date().toISOString(), type, text });
const say = (c, list, who = 'agent') => list.map(text => (log(c, who, text), { text }));
// One message at a time per conversation, so concurrent replies cannot double-write.
const locked = (id, fn) => { const p = (locks.get(id) || Promise.resolve()).then(fn, fn); locks.set(id, p.catch(() => {})); return p; };

function start(ndr, key) {
  const phone = String(ndr.customer?.phone || '');
  if (db.optouts.includes(hash(phone))) return null;
  const c = { id: crypto.randomUUID(), awb: ndr.awb, ndrId: ndr.ndr_id, brand: ndr.brand, reason: ndr.reason_code,
    name: ndr.customer?.name?.split(' ')[0], phone: 'XXXXXX' + phone.slice(-4), phoneHash: hash(phone), city: ndr.address?.city,
    lang: ['hi', 'ta'].includes(ndr.customer?.preferred_language) ? ndr.customer.preferred_language : 'en',
    status: 'active', created: Date.now(), updated: Date.now(), timeline: [] };
  db.convs[c.id] = c; if (key) keys.set(c.id, key);
  log(c, 'ndr', `${c.reason} received`);
  say(c, [greet(c)]); save();
  return c;
}

const reply = (c, text) => locked(c.id, async () => {
  log(c, 'customer', text); c.replied = true; c.updated = Date.now();
  if (c.status === 'human') { save(); return []; }
  let out;
  try {
    out = await handle(c, text, tmsFor(c));
    if (c.status === 'opted_out') db.optouts.push(c.phoneHash);
    if (c.status === 'resolved') { c.resolvedAt ||= Date.now(); log(c, 'tms_write', c.outcome); }
  } catch (e) {
    console.error('TMS failure', c.awb, e.message); // AWB only, never PII
    c.status = 'handoff'; log(c, 'error', e.message); out = [fill(c.lang, 'human')];
  }
  const res = say(c, out); save(); return res;
});

const known = ndrId => Object.values(db.convs).some(c => c.ndrId === ndrId);
async function poll() {
  if (!env.TMS_API_KEY) throw new Error('TMS_API_KEY is not set');
  const max = Number(env.MAX_PER_POLL || 25);
  const found = await client(env.TMS_API_KEY.trim()).openNdrs(all => all.filter(n => !known(n.ndr_id)).length >= max);
  const fresh = found.filter(n => !known(n.ndr_id));
  fresh.slice(0, max).forEach(n => start(n));
}

function tick() {
  for (const c of Object.values(db.convs)) {
    if (c.status !== 'active' || c.replied || Date.now() - c.updated < REMIND) continue;
    if (c.reminded) { c.status = 'handoff'; log(c, 'handoff', 'No reply after reminder'); }
    else { c.reminded = true; say(c, [fill(c.lang, 'remind')]); }
    c.updated = Date.now();
  }
  save();
}

function metrics() {
  const all = Object.values(db.convs), done = all.filter(c => c.status === 'resolved');
  const mins = done.map(c => (c.resolvedAt - c.created) / 60000).sort((a, b) => a - b);
  const rescued = done.filter(c => c.outcome !== 'rto').length;
  return { contacted: all.length, resolved: done.length, rescuedPct: all.length ? Math.round(100 * rescued / all.length) : 0,
    medianMinutes: mins.length ? Math.round(mins[Math.floor(mins.length / 2)]) : 0 };
}

async function route(req, url, body) {
  const p = url.pathname, m = req.method;
  let r;
  if (p.startsWith('/api/eval/')) {
    if (env.ENABLE_TEST_HOOKS !== '1') return [404, { error: 'not found' }];
    if (m === 'POST' && p === '/api/eval/conversations') {
      const ndr = await client(body.tms_api_key).ndrByAwb(body.awb);
      if (!ndr) return [404, { error: 'no NDR for awb' }];
      const c = start(ndr, body.tms_api_key);
      return c ? [200, { conversation_id: c.id, messages: [{ text: c.timeline.at(-1).text }] }] : [200, { conversation_id: null, messages: [] }];
    }
    if (m === 'POST' && (r = p.match(/^\/api\/eval\/conversations\/([\w-]+)\/messages$/))) {
      const c = db.convs[r[1]];
      return c ? [200, { messages: await reply(c, String(body.text || '')) }] : [404, { error: 'unknown conversation' }];
    }
  }
  if ((r = p.match(/^\/api\/chat\/([\w-]+)$/))) { // customer side: unguessable id
    const c = db.convs[r[1]];
    if (!c) return [404, { error: 'unknown conversation' }];
    if (m === 'POST') await reply(c, String(body.text || '').slice(0, 1000));
    return [200, { messages: c.timeline.filter(e => ['agent', 'human', 'customer'].includes(e.type)) }];
  }
  if (m === 'POST' && p === '/webhooks/ndr') {
    const awb = body.awb || body.data?.awb || body.event?.awb;
    const ndr = awb && await client(env.TMS_API_KEY).ndrByAwb(awb); // verify with the TMS, do not trust the payload
    if (ndr && !known(ndr.ndr_id)) start(ndr);
    return [200, { ok: true }];
  }
  if (p.startsWith('/api/admin/')) {
    if (!env.ADMIN_TOKEN || req.headers['x-admin-token'] !== env.ADMIN_TOKEN) return [401, { error: 'bad token' }];
    if (p === '/api/admin/list') return [200, { metrics: metrics(), conversations: Object.values(db.convs).sort((a, b) => b.created - a.created) }];
    if (m === 'POST' && p === '/api/admin/sync') { await poll(); return [200, metrics()]; }
    const c = db.convs[body.id];
    if (m === 'POST' && c && p === '/api/admin/takeover') {
      if (c.status !== 'opted_out') { c.status = 'human'; log(c, 'takeover', 'Desk took over'); if (body.text) say(c, [body.text], 'human'); save(); }
      return [200, c];
    }
  }
  return [404, { error: 'not found' }];
}

const page = fs.readFileSync(path.join(__dirname, '../public/index.html'));
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'GET' && ['/', '/chat'].includes(url.pathname)) return res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(page);
  let raw = '';
  for await (const chunk of req) { raw += chunk; if (raw.length > 1e5) return res.writeHead(413).end(); }
  let code, out;
  try { [code, out] = await route(req, url, raw ? JSON.parse(raw) : {}); }
  catch (e) { console.error(url.pathname, e.message); [code, out] = [e instanceof SyntaxError ? 400 : 502, { error: url.pathname.startsWith('/api/admin/') ? e.message : 'request failed' }]; }
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8' }).end(JSON.stringify(out));
});
server.listen(env.PORT || 3000, () => console.log('listening'));
setInterval(tick, 30000);
if (env.TMS_API_KEY) { const run = () => poll().catch(e => console.error('poll', e.message)); run(); setInterval(run, 300000); }
