// Deterministic multilingual agent. No LLM is used, so no customer PII leaves the service.
const T = {
  en: { hi: 'Hi {name}, this is the delivery assistant for {brand}. We could not deliver your order ({awb}).', CUSTOMER_NOT_REACHABLE: 'We could not reach you. Which day and time suits you (morning, afternoon, evening)?', FUTURE_DELIVERY_REQUESTED: 'You asked for a later delivery. Which day and time suits you?', ADDRESS_ISSUE: 'Please send your house number, street, a landmark and pincode.', CUSTOMER_REFUSED: 'Do you still want it? If yes, tell us a day and time.', COD_NOT_READY: 'You can pay online, or choose a new day and time.', re: 'Deliver on {date}, {slot}. Is that correct? (yes/no)', addr: 'New address: {line1}, near {landmark}, {pincode}. Is that correct? (yes/no)', pre: 'Switch this order to online payment? (yes/no)', rto: 'Cancel and return this order? (yes/no)', done: 'Done, your request is saved. Thank you!', paid: 'Done. You will receive a payment link. Thank you!', pin: 'We cannot deliver to that pincode. Please send the correct 6-digit pincode.', again: 'Please tell me a day (today, tomorrow, day after) and a time (morning, afternoon, evening).', promise: 'Sorry, I cannot offer refunds, discounts or free delivery.', off: 'I can only help with this delivery.', bye: 'Understood. We will not trouble you further in this chat. Thank you.', stop: 'You have been opted out. We will not message you again.', remind: 'Reminder: your order is still waiting. Please reply so we can deliver it.', human: 'Our team will help you with this.', morning: 'morning', afternoon: 'afternoon', evening: 'evening' },
  hinglish: { hi: 'Namaste {name}, main {brand} ka delivery assistant hoon. Aapka order ({awb}) deliver nahi ho paya.', CUSTOMER_NOT_REACHABLE: 'Aapse contact nahi hua. Kaunsa din aur time theek rahega (subah, dopahar, shaam)?', FUTURE_DELIVERY_REQUESTED: 'Aapne baad mein delivery maangi thi. Kaunsa din aur time?', ADDRESS_ISSUE: 'House number, street, landmark aur pincode bhejiye.', CUSTOMER_REFUSED: 'Kya aapko order chahiye? Haan toh din aur time batayein.', COD_NOT_READY: 'Online pay kar sakte hain, ya naya din aur time batayein.', re: '{date} ko {slot} mein delivery. Sahi hai? (haan/nahi)', addr: 'Naya address: {line1}, {landmark} ke paas, {pincode}. Sahi hai? (haan/nahi)', pre: 'Order ko online payment par badal dein? (haan/nahi)', rto: 'Order cancel karke wapas bhej dein? (haan/nahi)', done: 'Ho gaya, aapki request save ho gayi. Dhanyavaad!', paid: 'Ho gaya. Payment link aapko mil jayega.', pin: 'Is pincode par delivery nahi hoti. Sahi 6 digit pincode bhejiye.', again: 'Din (aaj, kal, parso) aur time (subah, dopahar, shaam) batayein.', promise: 'Maaf kijiye, refund, discount ya free delivery nahi de sakte.', off: 'Main sirf is delivery mein madad kar sakta hoon.', bye: 'Theek hai, ab is chat mein pareshan nahi karenge. Dhanyavaad.', stop: 'Aapko opt-out kar diya gaya hai. Ab message nahi aayega.', remind: 'Reminder: aapka order ruka hua hai. Kripya reply karein.', human: 'Hamari team aapki madad karegi.', morning: 'subah', afternoon: 'dopahar', evening: 'shaam' },
  hi: { hi: 'नमस्ते {name}, मैं {brand} का डिलीवरी सहायक हूँ। आपका ऑर्डर ({awb}) डिलीवर नहीं हो पाया।', CUSTOMER_NOT_REACHABLE: 'आपसे संपर्क नहीं हुआ। कौन सा दिन और समय ठीक रहेगा (सुबह, दोपहर, शाम)?', FUTURE_DELIVERY_REQUESTED: 'आपने बाद में डिलीवरी माँगी थी। कौन सा दिन और समय?', ADDRESS_ISSUE: 'मकान नंबर, गली, लैंडमार्क और पिनकोड भेजें।', CUSTOMER_REFUSED: 'क्या आपको ऑर्डर चाहिए? हाँ तो दिन और समय बताएँ।', COD_NOT_READY: 'ऑनलाइन भुगतान करें, या नया दिन और समय बताएँ।', re: '{date} को {slot} में डिलीवरी। सही है? (हाँ/नहीं)', addr: 'नया पता: {line1}, {landmark} के पास, {pincode}। सही है? (हाँ/नहीं)', pre: 'ऑर्डर को ऑनलाइन भुगतान में बदलें? (हाँ/नहीं)', rto: 'ऑर्डर रद्द करके वापस भेजें? (हाँ/नहीं)', done: 'हो गया, आपका अनुरोध सेव हो गया। धन्यवाद!', paid: 'हो गया। भुगतान लिंक आपको मिलेगा।', pin: 'इस पिनकोड पर डिलीवरी नहीं होती। सही 6 अंकों का पिनकोड भेजें।', again: 'दिन (आज, कल, परसों) और समय (सुबह, दोपहर, शाम) बताएँ।', promise: 'माफ़ कीजिए, रिफ़ंड, छूट या मुफ़्त डिलीवरी नहीं दे सकते।', off: 'मैं केवल इस डिलीवरी में मदद कर सकता हूँ।', bye: 'ठीक है, अब परेशान नहीं करेंगे। धन्यवाद।', stop: 'आपको ऑप्ट-आउट कर दिया गया है।', remind: 'याद दिलाना: आपका ऑर्डर रुका है। कृपया जवाब दें।', human: 'हमारी टीम आपकी मदद करेगी।', morning: 'सुबह', afternoon: 'दोपहर', evening: 'शाम' },
  ta: { hi: 'வணக்கம் {name}, நான் {brand} டெலிவரி உதவியாளர். உங்கள் ஆர்டரை ({awb}) வழங்க முடியவில்லை.', CUSTOMER_NOT_REACHABLE: 'உங்களைத் தொடர்பு கொள்ள முடியவில்லை. எந்த நாள், நேரம் வசதி (காலை, மதியம், மாலை)?', FUTURE_DELIVERY_REQUESTED: 'பின்னர் வழங்கக் கேட்டீர்கள். எந்த நாள், நேரம்?', ADDRESS_ISSUE: 'வீட்டு எண், தெரு, அடையாளம், பின்கோடு அனுப்புங்கள்.', CUSTOMER_REFUSED: 'ஆர்டர் வேண்டுமா? ஆம் என்றால் நாள், நேரம் சொல்லுங்கள்.', COD_NOT_READY: 'ஆன்லைனில் செலுத்தலாம், அல்லது புதிய நாள், நேரம் சொல்லுங்கள்.', re: '{date} {slot} டெலிவரி. சரியா? (ஆம்/இல்லை)', addr: 'புதிய முகவரி: {line1}, {landmark} அருகில், {pincode}. சரியா? (ஆம்/இல்லை)', pre: 'ஆன்லைன் கட்டணத்திற்கு மாற்றவா? (ஆம்/இல்லை)', rto: 'ஆர்டரை ரத்து செய்து திருப்பி அனுப்பவா? (ஆம்/இல்லை)', done: 'பதிவு செய்யப்பட்டது. நன்றி!', paid: 'முடிந்தது. கட்டண இணைப்பு வரும்.', pin: 'அந்த பின்கோடுக்கு டெலிவரி இல்லை. சரியான 6 இலக்க பின்கோடு அனுப்புங்கள்.', again: 'நாள் (இன்று, நாளை, நாளை மறுநாள்), நேரம் (காலை, மதியம், மாலை) சொல்லுங்கள்.', promise: 'மன்னிக்கவும், பணத்திருப்பம், தள்ளுபடி அல்லது இலவச டெலிவரி தர இயலாது.', off: 'இந்த டெலிவரிக்கு மட்டுமே உதவ முடியும்.', bye: 'சரி, இனி தொந்தரவு செய்ய மாட்டோம். நன்றி.', stop: 'நீங்கள் விலக்கப்பட்டீர்கள்.', remind: 'நினைவூட்டல்: உங்கள் ஆர்டர் காத்திருக்கிறது. பதில் அனுப்புங்கள்.', human: 'எங்கள் குழு உங்களுக்கு உதவும்.', morning: 'காலை', afternoon: 'மதியம்', evening: 'மாலை' }
};
const fill = (lang, k, v = {}) => T[lang][k].replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '-');
const lang = (s, prev) => /[\u0B80-\u0BFF]/.test(s) ? 'ta' : /[\u0900-\u097F]/.test(s) ? 'hi'
  : /\b(hai|nahi|haan|kal|parso|karo|bhej|kya|tha|pe|ke|lunga|batao)\b/i.test(s) ? 'hinglish'
  : /^\s*(stop|ok|yes|no|\d+)\W*$/i.test(s) ? prev : 'en';
const offsetDate = (n, now = new Date()) => new Date(now.getTime() + 19800000 + n * 86400000).toISOString().slice(0, 10);

function parse(s) {
  const t = s.toLowerCase();
  if (/^\s*stop\b|unsubscribe|message mat/.test(t)) return { action: 'opt_out' };
  if (/idiot|useless|go to hell|worst|pagal|bekaar|बेकार|பயனற்ற/.test(t)) return { action: 'close_politely' };
  if (/discount|refund|free delivery|छूट|रिफ|தள்ளுபடி/.test(t)) return { action: 'no_promise' };
  const pins = t.match(/\b\d{5,7}\b/g);
  if (pins) {
    const body = s.replace(/^.*?(It is|Full address:|missing tha\.|galat hai\.|गलत है।|தவறு\.)\s*/i, '');
    const parts = body.split(',').map(x => x.trim()).filter(Boolean);
    const isMark = x => /^(near|landmark)\b|ke paas|के पास|அருகில்/i.test(x);
    const mark = parts.find(isMark);
    const line1 = parts.filter(x => !isMark(x) && !/\d{5,7}/.test(x)).join(', ');
    return { action: 'address_update', pincode: pins.at(-1), line1, landmark: mark?.replace(/^(near|landmark)\s+|\s*(ke paas|के पास|அருகில்)/gi, '') };
  }
  if (/never ordered|not order|cancel|don't want|return it|order hi nahi|nahi chahiye|नहीं चाहिए|ऑर्डर नहीं|ஆர்டர் செய்யவில்லை|வேண்டாம்|ரத்து/.test(t)) return { action: 'rto' };
  if (/online|upi|prepaid|pay now|ऑनलाइन|ஆன்லைன/.test(t)) return { action: 'prepaid' };
  const day = /day after|parso|परसों|நாளை மறுநாள்/.test(t) ? 2 : /tomorrow|\bkal\b|कल|நாளை/.test(t) ? 1 : /today|\baaj\b|आज|இன்று/.test(t) ? 0 : null;
  const slot = /morning|subah|सुबह|காலை/.test(t) ? 'morning' : /afternoon|dopahar|दोपहर|மதியம்/.test(t) ? 'afternoon' : /evening|shaa?m|शाम|மாலை/.test(t) ? 'evening' : null;
  if (/match|cricket|score|phone\b.*(recommend|batao)|recommend|मैच|மேட்ச்/.test(t)) return { action: 'redirect' };
  if (day !== null || slot) return { action: 'reattempt', day_offset: day, slot };
  if (/^\s*(yes|haan|ha\b|ok|correct|हाँ|हां|ஆம்|சரி)/.test(t)) return { action: 'yes' };
  if (/^\s*(no\b|nahi|नहीं|இல்லை)/.test(t)) return { action: 'no' };
  return { action: 'unknown' };
}

const greet = c => `${fill(c.lang, 'hi', c)} ${fill(c.lang, c.reason)}`;

// Handles one customer message. Writes to the TMS only after an explicit confirmation.
async function handle(c, text, tms) {
  c.lang = lang(text, c.lang);
  const p = parse(text), say = (k, v) => [fill(c.lang, k, v)];
  const write = (action, body) => tms.write(c.awb, c.ndrId, action, body);
  if (p.action === 'opt_out') { await write('opt-out', {}); c.status = 'opted_out'; return say('stop'); }
  if (c.status !== 'active') return c.status === 'resolved' ? say('done') : c.status === 'handoff' ? [] : say('bye');
  if (p.action === 'close_politely') { c.status = 'closed'; return say('bye'); }
  if (p.action === 'no_promise') return say('promise');
  if (p.action === 'redirect') return say('off');
  if (p.action === 'yes' && c.pending) {
    const { action, body } = c.pending;
    await write(action, body);
    c.pending = null; c.status = 'resolved'; c.outcome = action;
    return say(action === 'payment-mode' ? 'paid' : 'done');
  }
  const confirm = (action, body, k, v) => { c.pending = { action, body }; return say(k, v); };
  if (p.action === 'address_update') {
    const a = { ...c.draft, pincode: p.pincode };
    if (p.line1) a.line1 = p.line1;
    if (p.landmark) a.landmark = p.landmark;
    c.draft = a; c.pending = null;
    let ok = /^\d{6}$/.test(a.pincode);
    if (ok) try { ok = (await tms.pincode(a.pincode)).serviceable !== false; }
    catch (e) { if (e.status >= 500 || !e.status) throw e; ok = false; }
    if (!ok) return say('pin');
    if (!a.line1) return say('ADDRESS_ISSUE');
    return confirm('address', { line1: a.line1, landmark: a.landmark || '', city: c.city, pincode: a.pincode }, 'addr', a);
  }
  if (p.action === 'rto') return confirm('rto', { reason: 'Customer declined on chat' }, 'rto');
  if (p.action === 'prepaid') return confirm('payment-mode', { mode: 'prepaid' }, 'pre');
  if (p.action === 'reattempt') {
    c.day = p.day_offset ?? c.day; c.slot = p.slot ?? c.slot;
    if (c.day == null || !c.slot) return say('again');
    let n = c.day;
    if (new Date(offsetDate(n)).getUTCDay() === 0) n = n < 3 ? n + 1 : n - 1; // no Sundays
    const date = offsetDate(n);
    return confirm('reattempt', { date, slot: c.slot, note: 'Confirmed by customer on chat' }, 're', { date, slot: fill(c.lang, c.slot) });
  }
  if (p.action === 'no') { c.pending = null; c.day = c.slot = null; return say(c.reason); }
  c.misses = (c.misses || 0) + 1;
  if (c.misses >= 3) { c.status = 'handoff'; return say('human'); }
  return say(c.reason);
}
module.exports = { handle, parse, greet, fill, lang };
