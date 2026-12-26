// Scores intent and slot extraction on the 300 sample conversations.
const fs = require('fs'), { parse } = require('../src/agent');
const rows = fs.readFileSync(__dirname + '/../data/sample_conversations.jsonl', 'utf8').trim().split('\n').map(JSON.parse);
let ok = 0, total = 0; const bad = {};
for (const r of rows) {
  if (!r.customer_turns.length) continue;
  total++;
  const g = r.gold, seen = r.customer_turns.map(parse);
  const p = seen.filter(x => !['yes', 'no', 'unknown'].includes(x.action));
  const last = p.at(-1) || {};
  const pass = p.some(x => x.action === g.action) && (g.action !== 'reattempt' || (last.day_offset === g.day_offset && last.slot === g.slot))
    && (g.action !== 'address_update' || last.pincode === g.pincode);
  pass ? ok++ : (bad[g.action] ||= []).push(r.conversation_id);
}
console.log(`outcome accuracy ${ok}/${total} (${(100 * ok / total).toFixed(1)}%); no-reply cases skipped: ${rows.length - total}`);
if (ok < total) console.log(bad);
