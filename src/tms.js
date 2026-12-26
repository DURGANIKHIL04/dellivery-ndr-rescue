// TMS client: rate limit, retry with backoff, pagination, idempotent writes.
const crypto = require('crypto');
const BASE = process.env.TMS_BASE_URL || 'https://em6eedf3kv.ap-south-1.awsapprunner.com';
const windows = new Map(); // api key -> recent request times
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function throttle(key) {
  for (;;) {
    const now = Date.now(), w = (windows.get(key) || []).filter(t => now - t < 60000);
    windows.set(key, w);
    if (w.length < 28) return w.push(now);
    await sleep(60000 - (now - w[0]) + 50);
  }
}

function client(key, { fetchFn = fetch, wait = sleep } = {}) {
  async function call(method, path, body, idem) {
    let last;
    for (let i = 0; i < 6; i++) {
      await throttle(key);
      try {
        const res = await fetchFn(BASE + path, {
          method, signal: AbortSignal.timeout(10000), body: body && JSON.stringify(body),
          headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json', ...(idem && { 'idempotency-key': idem }) }
        });
        if (res.ok) return await res.json();
        last = Object.assign(new Error(`TMS ${res.status}`), { status: res.status });
        if (res.status !== 429 && res.status < 500) throw last;
        await wait(Number(res.headers.get('retry-after')) * 1000 || 500 * 2 ** i);
      } catch (e) {
        if (e.status && e.status !== 429 && e.status < 500) throw e;
        last = e; await wait(500 * 2 ** i);
      }
    }
    throw last;
  }
  const rows = r => Array.isArray(r) ? r : r.items || r.data || r.events || r.results || [];
  return {
    ndrByAwb: async awb => rows(await call('GET', `/v1/ndr?awb=${encodeURIComponent(awb)}`))[0],
    async openNdrs(enough = () => false, maxPages = 40) {
      const all = [];
      for (let page = 1; page && page <= maxPages;) {
        const r = await call('GET', `/v1/ndr?status=open&page=${page}&per_page=50`);
        all.push(...rows(r)); page = r.next_page;
        if (enough(all)) break;
      }
      return all;
    },
    pincode: p => call('GET', `/v1/pincodes/${p}`),
    // Same intent gives the same Idempotency-Key, so a retry after a lost response is deduplicated.
    write(awb, ndrId, action, body) {
      const idem = crypto.createHash('sha256').update(JSON.stringify([awb, ndrId, action, body])).digest('hex');
      return call('POST', `/v1/shipments/${encodeURIComponent(awb)}/${action}`, body, idem);
    }
  };
}
module.exports = { client };
