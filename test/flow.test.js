const test = require('node:test'), assert = require('node:assert');
const { client } = require('../src/tms'), { handle } = require('../src/agent');

test('a lost response does not double-book', async () => {
  const applied = new Set(); let calls = 0;
  const fetchFn = async (url, o) => {
    applied.add(o.headers['idempotency-key']);
    if (++calls === 1) throw new Error('response lost');
    return { ok: true, json: async () => ({}) };
  };
  await client('k', { fetchFn, wait: async () => {} }).write('A', 'N', 'reattempt', { slot: 'morning' });
  assert.deepStrictEqual([calls, applied.size], [2, 1]);
});

test('writes only after confirmation, rejects bad pincode, honours STOP', async () => {
  const writes = [], tms = { write: async (a, n, action) => writes.push(action), pincode: async () => ({ serviceable: true }) };
  const c = { awb: 'A', reason: 'ADDRESS_ISSUE', lang: 'en', status: 'active' };
  await handle(c, 'It is House 14, MG Road, near SBI ATM, pincode 11001', tms);
  assert.strictEqual(c.pending, null);
  await handle(c, 'Sorry, it is 110016', tms);
  assert.strictEqual(writes.length, 0);
  await handle(c, 'yes', tms); await handle(c, 'yes', tms);
  assert.deepStrictEqual(writes, ['address']);
  await handle(c, 'STOP', tms);
  assert.strictEqual(c.status, 'opted_out');
});
