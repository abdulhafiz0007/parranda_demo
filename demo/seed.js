/* «Namuna parranda fermasi» — demo uchun namunaviy maʼlumot generatori.
 * Barcha ismlar va raqamlar toʻqima. Maʼlumot «bugun»ga nisbatan yaratiladi (oxirgi ~5 oy),
 * shuning uchun demo har doim yangi koʻrinadi. Tasodifiy sonlar doimiy urugʻdan — har safar bir xil manzara.
 * write(dir) — server fayl rejimida oʻqiydigan JSON fayllarni yozadi. Avtomatik yozuvlar (tuxum sotuvi,
 * maydalab sotuv, feleka, kunlik ish haqi, ombordan yem) server mantiqi bilan bir xil hisoblanadi. */
const fs = require('fs');
const path = require('path');

const DAYS = 150;                 // tarix uzunligi
const HENS0 = 48000;              // 3-sexdagi tovuqlar (tarix boshida)
const HENS_AGE0 = 270;            // tarix boshida tovuqlar yoshi, kun
const SALARY_MONTH = 81000000;    // oylik ish haqi fondi
const FELEKA = 550;               // 1 klitka (lotok) narxi
const SINIQ = 20000;              // 1 klitka siniq tuxum narxi
const JOJA_N = 30000, JOJA_PRICE = 9800, JOJA_AGO = 38;

// Tasodif (doimiy urugʻ)
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = rng(20260115);
const rnd = (a, b) => a + R() * (b - a), irnd = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(R() * a.length)];
const round = (v, s) => Math.round(v / s) * s;

// Sanalar (Toshkent vaqti)
const tashToday = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const shift = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const wday = d => new Date(d + 'T00:00:00Z').getUTCDay();
const ts = (d, h = 9) => Date.parse(d + 'T00:00:00Z') + (h - 5) * 3600e3 + irnd(0, 3000) * 1000;
let idc = 0;
const nid = d => d.slice(0, 7) + '.' + (0x10000000000 + (++idc) * 7919).toString(16).slice(-12);
const hid = () => (0x100000000000 + (++idc) * 104729).toString(16).slice(-12);

// Yem ombori: [id, nom, tovuq retseptida kg, joʻja retseptida kg, narx soʻm/kg, yetkazuvchi]
const ITEMS = [
  ['bugdoy', 'Bugʻdoy', 2300, 332, 4000, 'don'], ['makka', 'Makka', 0, 251, 3800, 'don'],
  ['soya', 'Soya', 447, 325.5, 10900, 'soya'], ['semichka', 'Semichka shrot', 680, 40, 3800, 'soya'],
  ['yog', 'Yogʻ', 140, 13, 18000, 'yog'], ['lizin', 'Lizin', 2, 1.5, 25000, 'vet'],
  ['metionin', 'Metionin', 1.5, 0.5, 80000, 'vet'], ['monokalsiy', 'Monokalsiy', 0, 10, 18000, 'vet'],
  ['soda', 'Soda', 6, 0, 9000, 'ohak'], ['tuz', 'Tuz', 12, 2, 1000, 'ohak'], ['izviz', 'Izvest', 374, 20, 300, 'ohak'],
  ['xolin', 'Xolin', 0, 0.3, 25000, 'vet'], ['premiks', 'Premiks', 4, 0, 130000, 'vet'],
  ['joja_premiks', 'Joʻja premiks', 0, 1, 120000, 'vet'], ['adsarben', 'Adsorbent', 0, 1, 35000, 'vet'], ['trabiotik', 'Probiotik', 0, 0.5, 120000, 'vet']
];
const SUPPLIERS = [
  ['don', 'Sahro Don Savdo', 'Bugʻdoy, makka · Jizzax', '+998 90 311 42 17', 185e6],
  ['soya', 'Agro Protein MChJ', 'Soya, semichka shrot · Toshkent', '+998 93 504 18 66', 96e6],
  ['yog', 'Oltin Tomchi', 'Oʻsimlik yogʻi · Namangan', '+998 91 227 80 45', 14e6],
  ['vet', 'VetFarm Servis', 'Premiks, vitaminlar, aminokislotalar', '+998 97 410 33 29', 38e6],
  ['ohak', 'Ohangaron Mineral', 'Izvest, tuz, soda', '+998 95 128 64 10', 0]
];
// Optom xaridorlar va qaysi hafta kunlari oladi (0 — yakshanba)
const BUYERS = [
  ['sardor', 'Sardor (Toshkent bozori)', [1, 2, 5], '+998 90 977 15 02', 1],
  ['dilshod', 'Dilshod', [3], '+998 94 602 71 38', 1],
  ['bekzod', 'Bekzod Ulgurji', [0, 4], '+998 99 845 20 11', 0.98],
  ['javlon', 'Javlon', [6], '+998 88 310 57 94', 0.95]
];
const RETAIL = [['Qizlar', 'naqd'], ['Oshxona', 'naqd'], ['Qorovul Botir aka', 'oylik'], ['«Baraka» doʻkoni', 'qarz'], ['Haydovchi Sherzod', 'oylik'], ['Qoʻshni Rustam aka', 'naqd']];
const SINIQ_TO = ['Novvoyxona', 'Qizlar', 'Qandolatchi Malika opa'];
// Tuxum narxi (1 klitka): tarix boshidan necha kun oʻtib oʻzgargani
const EGG_PRICES = [[0, 29500], [24, 30500], [55, 32000], [96, 33000], [128, 32500]];

function write(dir) {
  idc = 0;
  const T = tashToday(), S = shift(T, -DAYS), dates = [];
  for (let d = S; d <= T; d = shift(d, 1)) dates.push(d);
  const E = {}, put = e => { (E[e.date.slice(0, 7)] = E[e.date.slice(0, 7)] || {})[e.id] = e; return e; };
  const entry = (date, type, cat, amount, o = {}) => put({ date, type, cat, amount: Math.round(amount), qty: o.qty ?? null, period: o.period ?? null,
    ...(o.contact ? { contact: o.contact } : {}), ...(o.cash ? { cash: 'naqd' } : {}), note: o.note || '', ...(o.auto ? { auto: o.auto } : {}),
    ...(o.extra || {}), id: nid(date), ts: ts(date, o.h || 10) });

  // ---------- Kontragentlar ----------
  const contacts = {}, pays = {};
  for (const [id, name, note, phone, open] of SUPPLIERS)
    contacts[id] = { id, kind: 'supplier', name, phone, note, items: ITEMS.filter(i => i[5] === id).map(i => i[0]), open, openDate: S, ts: 0 };
  for (const [id, name, wd, phone] of BUYERS)
    contacts[id] = { id, kind: 'buyer', name, phone, note: '', days: wd.length, wd, open: 0, openDate: S, ts: 0 };
  const pay = (date, contact, amount, note = '') => { const p = { id: nid(date), date, contact, amount: Math.round(amount), acc: 'naqd', note, ts: ts(date, 16) }; pays[p.id] = p; return p; };

  // ---------- Kassa ----------
  const kassa = { cfg: { openDate: S, accounts: [{ id: 'naqd', name: 'Naqd', open: 150e6 }] }, ops: {} };
  let cash = 150e6;

  // ---------- Yem ombori ----------
  const cfg = { items: ITEMS.map(([id, name, kg, jkg, price]) => ({ id, name, kg, ...(jkg ? { jkg } : {}), price })), daily: [{ from: S, kg: 5760 }], start: S, open: {} };
  const stock = { cfg, jrcp: 1, recs: {}, counts: {}, outs: {} };
  const bt = ITEMS.reduce((a, i) => a + i[2], 0), bj = ITEMS.reduce((a, i) => a + i[3], 0);
  const left = {}, rate = {};
  const jArr = shift(T, -JOJA_AGO), jFeed = shift(jArr, 10);
  // Boshlangʻich qoldiq — taxminan 12 kunlik
  for (const [id, , kg] of ITEMS) { const v = kg ? round(HENS0 * 0.12 * kg / bt * 12, kg > 50 ? 100 : 1) : 0; if (v) cfg.open[id] = v; left[id] = v; }
  const owe = Object.fromEntries(SUPPLIERS.map(s => [s[0], s[4]]));

  // ---------- Joʻja (1-sex) ----------
  const joja = {}, jdead = {};
  const jx = (date, cat, name, amount, qty = null) => { const id = hid(); joja[id] = { id, date, cat, name, qty, amount: Math.round(amount), ts: ts(date, 11) }; };
  let jAlive = 0;

  // ---------- Kunma-kun ----------
  const lay = { hens: [0, 0, 0, 0], recs: {} }, sales = {}, prices = {};
  for (const [k, p] of EGG_PRICES) { const d = shift(S, k); if (d <= T) prices[d] = { date: d, price: p, ts: ts(d, 8) }; }
  let hens = HENS0, priceNow = 0;
  const bought = Object.fromEntries(BUYERS.map(b => [b[0], []]));
  const lastPay = {};

  dates.forEach((d, n) => {
    if (prices[d]) priceNow = prices[d].price;
    const age = HENS_AGE0 + n;
    // Tuxum berish: ~210 kunlikda eng yuqori, keyin sekin pasayadi; kichik shovqin
    let pct = 0.935 - Math.max(0, age - 210) * 0.00058 + rnd(-0.011, 0.011);
    if (n > 60 && n < 64) pct -= 0.025; // qisqa issiq kunlar
    const dead = Math.max(3, Math.round(rnd(6, 15) + (n > 60 && n < 64 ? 9 : 0)));
    const eggs = Math.round(hens * pct), trays = Math.floor(eggs / 30), broken = Math.max(5, Math.round(trays * rnd(0.005, 0.009)));
    lay.recs[d] = { date: d, hens: [0, 0, hens, 0], eggs: [null, null, eggs, null], ts: ts(d, 18), dead: [null, null, dead, null], broken: [null, null, broken, null], trays: [null, null, trays, null] };

    // Sotuv: optom (hafta kuni xaridori), maydalab (ismlar bilan), siniq
    const buyer = BUYERS.find(b => b[2].includes(wday(d)))[0];
    const rB = irnd(12, 32), opt = trays - broken - rB, retail = [];
    let rest = rB; const pool = [...RETAIL].sort(() => R() - 0.5).slice(0, irnd(2, 3));
    pool.forEach(([who, pay], i) => { const q = i === pool.length - 1 ? rest : Math.max(1, Math.min(rest - 1, irnd(2, Math.ceil(rest * 0.6)))); if (q > 0) { retail.push({ who, q, kind: 'tuxum', pay }); rest -= q; } });
    let restS = broken; const sp = SINIQ_TO.slice(0, irnd(1, 2));
    sp.forEach((who, i) => { const q = i === sp.length - 1 ? restS : Math.max(1, Math.round(restS * rnd(0.5, 0.75))); if (q > 0) { retail.push({ who, q, kind: 'siniq', pay: 'naqd' }); restS -= q; } });
    sales[d] = { date: d, items: { [buyer]: opt }, retail, by: 'ishchi', ts: ts(d, 19) };
    entry(d, 'in', 'tuxum', opt * priceNow, { qty: opt, contact: buyer, auto: 'sale', h: 19 });
    bought[buyer].push([d, opt * priceNow]);
    const PN = { oylik: 'oyligidan ushlanadi', qarz: 'qarzga' };
    retail.forEach((r, i) => {
      const p = r.kind === 'siniq' ? SINIQ : priceNow, a = r.q * p;
      entry(d, 'in', r.kind, a, { qty: r.q, cash: r.pay === 'naqd', note: [r.who, PN[r.pay]].filter(Boolean).join(' · '), auto: 'retail', extra: { ri: i, pay: r.pay }, h: 19 });
      if (r.pay === 'naqd') cash += a;
    });
    entry(d, 'out', 'klitka', (trays - broken + broken) * FELEKA, { qty: trays, auto: 'fel', h: 19 });
    entry(d, 'out', 'ish', SALARY_MONTH / 30, { auto: 'ish', h: 20 }); cash -= Math.round(SALARY_MONTH / 30);

    // Yem chiqimi: tovuqlarga retsept boʻyicha (~120 g/bosh), joʻjaga — 10-kundan
    const tk = hens * rnd(0.117, 0.122), out = {};
    for (const [id, , kg] of ITEMS) if (kg) out[id] = kg > 50 ? round(tk * kg / bt * rnd(0.98, 1.02), 10) : round(tk * kg / bt, 0.5);
    let jout = null;
    if (d >= jArr) {
      if (d === jArr) { jAlive = JOJA_N; jx(d, 'joja', `${JOJA_N.toLocaleString('ru-RU').replace(/\s/g, ' ')} ta joʻja × ${JOJA_PRICE} soʻm`, JOJA_N * JOJA_PRICE, JOJA_N); }
      const ja = Math.round((Date.parse(d) - Date.parse(jArr)) / 864e5);
      const jd = Math.max(2, Math.round((ja < 7 ? rnd(35, 70) : ja < 14 ? rnd(15, 30) : rnd(4, 12))));
      jdead[d] = { date: d, dead: jd, ts: ts(d, 18) }; jAlive -= jd;
      if (d >= jFeed) { const jk = jAlive * (0.018 + ja * 0.0011); jout = {}; for (const [id, , , jkg] of ITEMS) if (jkg) jout[id] = jkg > 50 ? round(jk * jkg / bj, 5) : round(jk * jkg / bj, 0.1); }
      else if (ja % 3 === 0) jx(d, 'yem', 'Tayyor start yem', 1000 * 7600, 1000);
      // Isitish, vaksina, boshqa
      if (ja < 28) { jx(d, 'yoqilgi', `Solarka ${ja < 14 ? 200 : 120} litr × 14 000`, (ja < 14 ? 200 : 120) * 14000); jx(d, 'yoqilgi', 'Propan', irnd(14, 24) * 100000); }
      if ([0, 7, 14, 21, 28].includes(ja)) jx(d, 'vaksina', ['Marek / Nyukasl vaksinasi', 'Gumboro vaksinasi', 'Nyukasl (takroriy)', 'Bronxit vaksinasi', 'Vitamin va elektrolit'][ja / 7], irnd(28, 64) * 100000);
      if (ja === 0) jx(d, 'boshqa', 'Joʻjaxonani dezinfeksiya va tayyorlash', 6400000);
      if (ja === 15) jx(d, 'ish', 'Joʻjaxona ishchilari (yarim oy)', 7500000);
    }
    stock.outs[d + '.tovuq'] = { date: d, grp: 'tovuq', items: out, note: '', ts: ts(d, 7) };
    if (jout) stock.outs[d + '.joja'] = { date: d, grp: 'joja', items: jout, note: '', ts: ts(d, 7) };
    const yemKg = Math.round(Object.values(out).reduce((a, b) => a + b, 0) * 100) / 100;
    entry(d, 'out', 'yem', Object.entries(out).reduce((a, [k, v]) => a + v * cfg.items.find(i => i.id === k).price, 0), { qty: yemKg, note: 'ombordan avtomatik', auto: 'yem', h: 7 });

    // Ombor: kelgan yem — qoldiq ~6 kunlikdan kamaysa, ~18 kunlik keladi
    const use = {}; for (const id in out) use[id] = out[id]; if (jout) for (const id in jout) use[id] = (use[id] || 0) + jout[id];
    for (const [id, , , , price, sup] of ITEMS) {
      const u = use[id] || 0; rate[id] = rate[id] ? rate[id] * 0.8 + u * 0.2 : u;
      const need = Math.max(rate[id], u); // joʻja mahsuloti birinchi kerak boʻlgan kuni keladi
      if (need > 0 && left[id] - u < need * 6) {
        const kg = need * 18 > 2000 ? round(need * 18, 1000) : need * 18 > 100 ? round(need * 18, 50) : Math.max(5, round(need * 18, 5));
        const pr = Math.round(price * rnd(0.97, 1.04) / 10) * 10, rid = hid();
        stock.recs[rid] = { id: rid, date: d, item: id, kg, price: pr, supplier: sup, note: '', ts: ts(d, 9) };
        left[id] += kg; owe[sup] += kg * pr;
      }
      left[id] -= u;
    }
    // Oyiga bir marta ombor sanogʻi (kechqurun)
    if (n > 0 && n % 30 === 0) stock.counts[d] = { date: d, items: Object.fromEntries(ITEMS.map(i => [i[0], Math.max(0, Math.round(left[i[0]]))]).filter(([, v]) => v > 0)), ts: ts(d, 21) };

    // Xaridorlar toʻlovi: keyingi kelganda oldingi olganlarini toʻlaydi (baʼzilari toʻliq emas)
    if (n > 6) for (const [id, , wd, , share] of BUYERS) if (wd.includes(wday(d))) {
      const from = lastPay[id] || S, due = bought[id].filter(([x]) => x >= from && x < d).reduce((a, [, v]) => a + v, 0);
      if (due > 0) { const a = round(due * share * rnd(0.97, 1), 100000); pay(d, id, a); cash += a; lastPay[id] = d; }
    }
    // Yetkazuvchilarga toʻlov: har ~10 kunda qarzning katta qismi
    // (faqat kassadagi puldan, kamida 30 mln zaxira qoladi)
    if (n % 5 === 4) for (const [id] of [...SUPPLIERS].sort((a, b) => owe[b[0]] - owe[a[0]])) {
      const a = Math.min(round(owe[id] * rnd(0.7, 0.85), 1000000), round(cash - 30e6, 1000000));
      if (owe[id] > 5e6 && a >= 5e6) { pay(d, id, a, ''); owe[id] -= a; cash -= a; }
    }

    // Boshqa xarajatlar va kirimlar (kassadan)
    const day = +d.slice(8);
    if (day === 3 && n > 3) { const pm = shift(d, -5).slice(0, 7), a = irnd(31, 39) * 1e6; entry(d, 'out', 'elektr', a, { period: pm, cash: true, note: 'Hududiy elektr tarmoqlari' }); cash -= a; }
    if (day === 15) { const a = 6.8e6; entry(d, 'out', 'soliq', a, { cash: true, note: 'Yer soligʻi va toʻlovlar' }); cash -= a; }
    if (n % 7 === 2) { const a = irnd(14, 32) * 100000; entry(d, 'out', 'transport', a, { cash: true, note: pick(['Damas — bozorga tuxum', 'Yoqilgʻi (Labo)', 'Yem tashish']) }); cash -= a; }
    if (n % 12 === 5) { const a = irnd(18, 61) * 100000; entry(d, 'out', 'vet', a, { cash: true, note: pick(['Vitaminlar (suvga)', 'Antibiotik kursi', 'Veterinar koʻrigi', 'Dezinfeksiya vositasi']) }); cash -= a; }
    if (n % 26 === 9) { const a = irnd(25, 95) * 100000; entry(d, 'out', 'tamir', a, { cash: true, note: pick(['Ventilyator tamiri', 'Suv quvurlari', 'Tuxum konveyeri tasmasi', 'Chiroqlar almashtirildi']) }); cash -= a; }
    if (n % 30 === 18) { const q = irnd(140, 220), a = q * 15000; entry(d, 'in', 'gong', a, { qty: q, cash: true, note: 'Qoʻshni fermerlarga' }); cash += a; }
    // Kassada pul koʻpaysa — egasiga topshiriladi
    if (cash > 300e6 && wday(d) === 6) { const a = round(cash - 180e6, 10e6), o = { id: nid(d), date: d, type: 'out', acc: 'naqd', amount: a, note: 'Egasiga topshirildi', ts: ts(d, 20) }; kassa.ops[o.id] = o; cash -= a; }

    hens -= dead;
  });
  lay.hens = [0, 0, hens, 0];

  const files = {
    'entries.json': E, 'lay.json': lay, 'sales.json': { sales, prices }, 'contacts.json': { contacts, pays },
    'stock.json': stock, 'kassa.json': kassa, 'joja.json': joja, 'joja-dead.json': jdead, 'visits.json': [], 'demo.json': { date: T }
  };
  fs.mkdirSync(dir, { recursive: true });
  for (const [f, v] of Object.entries(files)) fs.writeFileSync(path.join(dir, f), JSON.stringify(v));
  return { date: T, hens, jAlive, cash: Math.round(cash) };
}
module.exports = { write, tashToday };
if (require.main === module) console.log(write(process.argv[2] || path.join(__dirname, '..', 'data')));
