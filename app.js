// אוכל לטיולים — אפליקציה אחת לשלושה תפקידים:
//   ?t=CODE  → לקוח (בלי כניסה)
//   אחרת     → כניסה עם שם משתמש וסיסמה → מטבח (מנהל) או ספק
(() => {
'use strict';
const CFG = window.TRIP_CONFIG || {};

const P = [
  { id: 'falafel', he: 'פיתה פלאפל', en: 'Falafel pita', price: 260 },
  { id: 'sabich', he: 'פיתה סביח', en: 'Sabich pita', price: 260 },
  { id: 'omelette', he: 'סנדוויץ׳ חביתה', en: 'Omelette sandwich', price: 260 },
  { id: 'tuna', he: 'סנדוויץ׳ טונה', en: 'Tuna sandwich', price: 260 },
  { id: 'schnitzel', he: 'פיתה שניצל', en: 'Schnitzel pita', price: 380 },
  { id: 'shakshuka', he: 'פיתה שקשוקה', en: 'Shakshuka pita', price: 260 },
  { id: 'arabsalad', he: 'סלט ערבי', en: 'Arab salad', price: 200 },
  { id: 'tunasalad', he: 'סלט טונה', en: 'Tuna salad', price: 260 },
  { id: 'malabi', he: 'מלבי', en: 'Malabi', price: null },
];
// מוצר בלי מחיר (price: null) לא מוצג לבחירה עד שנקבע לו מחיר
// איורי המנות (SVG) — מוצגים על כפתורי הבחירה
const ART={
malabi:`<svg viewBox="0 0 104 104"><ellipse cx="52" cy="92" rx="30" ry="5" fill="#000" opacity=".12"/><path d="M26 34 L78 34 L72 88 Q52 94 32 88Z" fill="#eef6fb" stroke="#cfe3ee" stroke-width="2"/><path d="M29 46 L75 46 L71 86 Q52 91 33 86Z" fill="#fbf7ef"/><path d="M29 46 Q52 56 75 46 L74 54 Q52 62 30 54Z" fill="#e0435a"/><ellipse cx="52" cy="34" rx="26" ry="5" fill="#fff" stroke="#cfe3ee" stroke-width="2"/><circle cx="42" cy="46" r="3" fill="#8bc34a"/><circle cx="52" cy="44" r="3" fill="#c0884a"/><circle cx="62" cy="46" r="3" fill="#8bc34a"/><path d="M47 49 l3 1 M56 49 l3 -1" stroke="#f4e4c1" stroke-width="3" stroke-linecap="round"/></svg>`,
shakshuka:`<svg viewBox="0 0 104 104"><ellipse cx="52" cy="92" rx="40" ry="6" fill="#000" opacity=".12"/><path d="M14 60 Q52 -6 90 60 Q94 86 52 88 Q10 86 14 60Z" fill="#e9b872"/><path d="M18 58 Q52 6 86 58" fill="#f6d9a6"/><path d="M22 54 Q52 18 82 54 Q66 62 52 60 Q36 62 22 54Z" fill="#c8362a"/><circle cx="40" cy="44" r="3" fill="#e2603f"/><circle cx="66" cy="46" r="3" fill="#e2603f"/><ellipse cx="52" cy="40" rx="12" ry="9" fill="#fff"/><circle cx="52" cy="40" r="5" fill="#f5b72e"/><path d="M30 50 l3 -3 M72 52 l3 -3 M44 54 l3 -3" stroke="#4e9a3e" stroke-width="3" stroke-linecap="round"/></svg>`,
arabsalad:`<svg viewBox="0 0 104 104"><ellipse cx="52" cy="90" rx="42" ry="6" fill="#000" opacity=".12"/><path d="M8 50 Q52 50 96 50 Q94 86 52 88 Q10 86 8 50Z" fill="#f3f1ec"/><path d="M8 50 Q52 50 96 50 Q94 58 52 60 Q10 58 8 50Z" fill="#e2ddd2"/><rect x="22" y="40" width="11" height="11" rx="2" fill="#d63c2f"/><rect x="38" y="36" width="11" height="11" rx="2" fill="#7cb342"/><rect x="54" y="38" width="11" height="11" rx="2" fill="#d63c2f"/><rect x="70" y="41" width="11" height="11" rx="2" fill="#7cb342"/><rect x="30" y="30" width="10" height="10" rx="2" fill="#e8505b"/><rect x="46" y="27" width="10" height="10" rx="2" fill="#a5d16b"/><rect x="62" y="29" width="10" height="10" rx="2" fill="#e8505b"/><rect x="50" y="42" width="7" height="7" rx="2" fill="#f3efe2"/><path d="M28 46 l3 -4 M60 34 l4 -3 M78 46 l3 -4 M42 30 l3 -3" stroke="#2e7d32" stroke-width="3" stroke-linecap="round"/></svg>`,
tunasalad:`<svg viewBox="0 0 104 104"><ellipse cx="52" cy="90" rx="42" ry="6" fill="#000" opacity=".12"/><path d="M8 50 Q52 50 96 50 Q94 86 52 88 Q10 86 8 50Z" fill="#f3f1ec"/><path d="M8 50 Q52 50 96 50 Q94 58 52 60 Q10 58 8 50Z" fill="#e2ddd2"/><path d="M18 50 Q24 28 52 26 Q80 28 86 50Z" fill="#e6d3b3"/><path d="M30 42 q4 -4 8 0 M48 34 q4 -4 8 0 M62 42 q4 -4 8 0 M40 46 q4 -4 8 0" stroke="#c9ad84" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="36" cy="34" r="4" fill="#3e4a2a"/><circle cx="68" cy="34" r="4" fill="#3e4a2a"/><path d="M22 48 Q30 40 38 48 M66 48 Q74 40 82 48" fill="#6aa84f"/><rect x="50" y="40" width="8" height="6" rx="2" fill="#d63c2f"/></svg>`,
falafel:`<svg viewBox="0 0 104 104"><ellipse cx="52" cy="92" rx="40" ry="6" fill="#000" opacity=".12"/><path d="M14 60 Q52 -6 90 60 Q94 86 52 88 Q10 86 14 60Z" fill="#e9b872"/><path d="M18 58 Q52 6 86 58" fill="#f6d9a6"/><path d="M22 52 Q52 18 82 52" stroke="#5aa84a" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="38" cy="44" r="10" fill="#8a5a2b"/><circle cx="56" cy="36" r="10" fill="#9a6631"/><circle cx="70" cy="48" r="9" fill="#8a5a2b"/><circle cx="35" cy="41" r="3" fill="#b98447"/><circle cx="53" cy="33" r="3" fill="#c08d4f"/><path d="M26 60 Q52 70 78 60" stroke="#d24a3a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M30 66 Q52 74 74 66" stroke="#fff3d6" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
sabich:`<svg viewBox="0 0 104 104"><ellipse cx="52" cy="92" rx="40" ry="6" fill="#000" opacity=".12"/><path d="M14 60 Q52 -6 90 60 Q94 86 52 88 Q10 86 14 60Z" fill="#e9b872"/><path d="M18 58 Q52 6 86 58" fill="#f6d9a6"/><ellipse cx="40" cy="44" rx="14" ry="8" fill="#4a2a4f" transform="rotate(-20 40 44)"/><ellipse cx="40" cy="44" rx="9" ry="4" fill="#c9a26b" transform="rotate(-20 40 44)"/><circle cx="62" cy="42" r="11" fill="#fff"/><circle cx="62" cy="42" r="5" fill="#f5b72e"/><path d="M24 56 Q52 64 80 56" stroke="#5aa84a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M28 62 Q52 70 76 62" stroke="#e8d9b8" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M48 30 l4 6 M70 54 l4 3" stroke="#e0a400" stroke-width="3" stroke-linecap="round"/></svg>`,
omelette:`<svg viewBox="0 0 104 104"><ellipse cx="52" cy="90" rx="44" ry="6" fill="#000" opacity=".12"/><rect x="8" y="56" width="88" height="24" rx="12" fill="#d79a52"/><path d="M12 54 Q52 42 92 54 L92 62 Q52 70 12 62Z" fill="#ffd552"/><path d="M14 52 Q52 46 90 52" stroke="#5aa84a" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="30" cy="50" r="5" fill="#d24a3a"/><circle cx="72" cy="50" r="5" fill="#d24a3a"/><path d="M8 50 Q52 20 96 50 Q96 42 52 34 Q8 42 8 50Z" fill="#e9a95e"/><path d="M28 38 l6 -3 M48 33 l6 -2 M68 36 l6 -1" stroke="#f6d9a6" stroke-width="3" stroke-linecap="round"/></svg>`,
tuna:`<svg viewBox="0 0 104 104"><ellipse cx="52" cy="90" rx="44" ry="6" fill="#000" opacity=".12"/><rect x="8" y="58" width="88" height="22" rx="11" fill="#d79a52"/><path d="M12 56 Q52 44 92 56 L92 62 Q52 70 12 62Z" fill="#e8d8c0"/><circle cx="28" cy="56" r="3" fill="#cdb79a"/><circle cx="50" cy="54" r="3" fill="#cdb79a"/><circle cx="74" cy="56" r="3" fill="#cdb79a"/><path d="M14 52 Q52 44 90 52" stroke="#5aa84a" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="38" cy="50" rx="7" ry="4" fill="#3e5b2a"/><ellipse cx="64" cy="50" rx="7" ry="4" fill="#3e5b2a"/><path d="M8 50 Q52 20 96 50 Q96 42 52 34 Q8 42 8 50Z" fill="#e9a95e"/><path d="M28 38 l6 -3 M48 33 l6 -2 M68 36 l6 -1" stroke="#f6d9a6" stroke-width="3" stroke-linecap="round"/></svg>`,
schnitzel:`<svg viewBox="0 0 104 104"><ellipse cx="52" cy="92" rx="40" ry="6" fill="#000" opacity=".12"/><path d="M14 60 Q52 -6 90 60 Q94 86 52 88 Q10 86 14 60Z" fill="#e9b872"/><path d="M18 58 Q52 6 86 58" fill="#f6d9a6"/><path d="M24 50 Q30 26 54 26 Q80 28 80 50 Q66 58 52 54 Q36 58 24 50Z" fill="#c98a3c"/><circle cx="40" cy="38" r="2" fill="#a86b28"/><circle cx="58" cy="34" r="2" fill="#a86b28"/><circle cx="66" cy="44" r="2" fill="#a86b28"/><circle cx="48" cy="46" r="2" fill="#a86b28"/><path d="M24 58 Q52 66 80 58" stroke="#5aa84a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M30 64 Q52 72 74 64" stroke="#d24a3a" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`
};

const ADD = [
  { id: 'hot', he: 'חריף', en: 'Spicy' },
  { id: 'noonion', he: 'בלי בצל', en: 'No onion' },
  { id: 'notahini', he: 'בלי טחינה', en: 'No tahini' },
  { id: 'noveg', he: 'בלי ירקות', en: 'No veggies' },
];
const T = {
  he: { trip: 'טיול', closes: 'ההזמנות נסגרות', phone: 'טלפון', portion: 'מנה', name: 'שם על המנה', namePh: 'למשל: דני',
    add: '+ עוד מנה', remove: 'הסרה', total: 'סה״כ', send: 'שליחת הזמנה', sending: 'שולח…',
    closed: 'ההזמנות לטיול הזה נסגרו. לשינויים פנו לספק הטיול.', okT: 'ההזמנה התקבלה!',
    okS: 'המנות יחכו לכם בנקודת היציאה של הטיול, עם השם שכתבתם על כל מנה.', again: 'הזמנה נוספת',
    ePhone: 'הזינו מספר טלפון', eName: 'כל מנה צריכה שם', extras: 'תוספות', bad: 'הלינק לא תקין. בקשו מהספק לינק חדש.',
    phoneHint: 'כדי שנוכל ליצור קשר אם צריך', hotel: 'מלון', hotelPh: 'שם המלון', pickup: 'שעת איסוף מהמלון', pickupHint: 'אם ידוע', eHotel: 'הזינו את שם המלון' },
  en: { trip: 'Trip', closes: 'Orders close', phone: 'Phone', portion: 'Meal', name: 'Name on the meal', namePh: 'e.g. Dana',
    add: '+ Add a meal', remove: 'Remove', total: 'Total', send: 'Send order', sending: 'Sending…',
    closed: 'Orders for this trip are closed. Contact your tour operator for changes.', okT: 'Order received!',
    okS: 'Your meals will be waiting at the trip departure point, labeled with the name on each meal.', again: 'New order',
    ePhone: 'Enter a phone number', eName: 'Every meal needs a name', extras: 'Extras', bad: 'This link is not valid. Ask your tour operator for a new one.',
    phoneHint: 'So we can reach you if needed', hotel: 'Hotel', hotelPh: 'Hotel name', pickup: 'Hotel pickup time', pickupHint: 'If known', eHotel: 'Enter your hotel name' },
};
const ERR = {
  bad_login: 'שם משתמש או סיסמה שגויים', inactive: 'הספק הזה מושבת. אפשר להפעיל אותו מחדש במטבח, בטאב ספקים', locked: 'ההזמנות לטיול הזה נסגרו', closed: 'ההזמנות לטיול הזה נסגרו',
  too_late: 'שעת הסגירה לתאריך הזה כבר עברה', bad_type: 'בחרו סוג טיול מהרשימה', bad_date: 'אפשר לפתוח טיול רק מתאריך מחר והלאה',
  bad_trip_no: 'חסר מספר טיול', duplicate_trip: 'כבר יש טיול עם אותו מספר, סוג ותאריך. שנו את מספר הטיול', username_taken: 'שם המשתמש תפוס', bad_username: 'שם משתמש: 2–40 תווים',
  short_password: 'סיסמה של לפחות 6 תווים', bad_password: 'הסיסמה הנוכחית שגויה', bad_phone: 'מספר טלפון לא תקין', bad_hotel: 'חסר שם מלון',
  bad_items: 'צריך לפחות מנה אחת', forbidden: 'אין הרשאה', not_found: 'לא נמצא', network: 'אין חיבור. נסו שוב.',
};

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => '฿' + Number(n).toLocaleString('en-US');
const prod = (id) => P.find((p) => p.id === id) || { he: id, en: id, price: 0 };
const BKK = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok' });
const today = () => BKK.format(new Date());
const addDays = (d, n) => { const x = new Date(d + 'T12:00:00+07:00'); x.setUTCDate(x.getUTCDate() + n); return BKK.format(x); };
const loc = (l) => (l === 'en' ? 'en-GB' : 'he-IL');
const dayFmt = (d, l) => new Intl.DateTimeFormat(loc(l), { timeZone: 'Asia/Bangkok', weekday: 'short', day: 'numeric', month: 'numeric' }).format(new Date(d + 'T12:00:00+07:00'));
const whenFmt = (iso, l) => new Intl.DateTimeFormat(loc(l), { timeZone: 'Asia/Bangkok', weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso));
const errMsg = (e) => ERR[e && e.message] || ERR.network;
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* פרטי */ } },
};

async function rpc(fn, args) {
  let r;
  try {
    r = await fetch(CFG.SUPABASE_URL + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: CFG.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + CFG.SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {}),
    });
  } catch (e) { throw new Error('network'); }
  const txt = await r.text();
  let data = null;
  try { data = txt ? JSON.parse(txt) : null; } catch (e) { /* לא JSON */ }
  if (!r.ok) {
    const m = (data && data.message) || 'network';
    if (m === 'unauthorized') { store.set('tf_token', null); S.me = null; render(); loadPubSups(); }
    throw new Error(m);
  }
  return data;
}

function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2200); }
async function copy(txt, okMsg) {
  try { await navigator.clipboard.writeText(txt); }
  catch (e) {
    const ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e2) { /* */ } ta.remove();
  }
  toast(okMsg);
}
function counts(list) { const c = {}; list.forEach((p) => { c[p.product] = (c[p.product] || 0) + 1; }); return P.filter((p) => c[p.id]).map((p) => ({ p, n: c[p.id] })); }
const sumHtml = (list) => { const c = counts(list); return c.length ? `<div class="sum">${c.map((x) => `<div><b>${x.n}</b><span>${x.p.he}</span></div>`).join('')}</div>` : ''; };
const addsTxt = (a, l) => (a || []).map((id) => `<span class="tagx">${esc((ADD.find((x) => x.id === id) || {})[l || 'he'] || id)}</span>`).join('');
const totalOf = (list) => list.reduce((s, p) => s + prod(p.product).price, 0);
const allPortions = (t) => t.orders.flatMap((o) => o.portions);
const linkFor = (code) => location.origin + location.pathname + '?t=' + code;

// ── מצב ──
const S = { pubSups: null, me: null, token: store.get('tf_token'), trips: [], suppliers: [], tab: 'kitchen', day: null, newTrip: false, busy: false };
const custCode = new URLSearchParams(location.search).get('t');
const C = { trip: null, lang: (navigator.language || '').startsWith('he') ? 'he' : 'en', draft: null, done: null, sending: false };
let SHEET = null; // מה פתוח בחלון התחתון

// ── שלד ──
function render() {
  const app = $('#app');
  if (custCode) { app.innerHTML = customerView(); return; }
  if (!S.me) { app.innerHTML = loginView(); return; }
  app.innerHTML = topbar() + `<main class="wrap">${S.me.role === 'admin' ? adminView() : supplierView()}</main>`;
}
function topbar() {
  return `<header class="top"><b>${S.me.role === 'admin' ? 'אוכל לטיולים · מטבח' : esc(S.me.name)}</b>
  <button class="ib" type="button" data-act="reload" aria-label="רענון">↻</button>
  <button class="ib" type="button" data-act="settings">חשבון</button></header>`;
}
function loginView() {
  if (CFG.QUICK_LOGIN) {
    const sups = S.pubSups;
    return `<main class="wrap"><div class="login"><h1>אוכל לטיולים</h1><p class="sub">בחרו איך להיכנס</p>
    <button class="btn wide" type="button" data-act="qlogin" data-sup="" style="min-height:56px;font-size:18px">כניסה למטבח</button>
    <h2>ספקים</h2>${sups === null ? '<p class="empty">טוען…</p>' : sups.length
      ? sups.map((x) => `<button class="btn ghost wide" type="button" data-act="qlogin" data-sup="${x.id}" style="margin-bottom:8px;min-height:52px">${esc(x.name)}</button>`).join('')
      : '<p class="empty">עוד אין ספקים. מוסיפים אותם במטבח, בטאב ספקים.</p>'}
    <div class="err" id="le" role="alert"></div></div></main>`;
  }
  return `<main class="wrap"><div class="login"><h1>אוכל לטיולים</h1><p class="sub">כניסה למטבח ולספקים</p>
  <form class="card" id="loginForm"><label for="lu">שם משתמש</label><input id="lu" autocomplete="username" autocapitalize="none" dir="auto">
  <label for="lp">סיסמה</label><input id="lp" type="password" autocomplete="current-password" dir="ltr">
  <div class="err" id="le" role="alert"></div><button class="btn wide" type="submit">כניסה</button></form></div></main>`;
}

// ── כרטיס טיול (מטבח וספק) ──
function tripCard(t) {
  const admin = S.me.role === 'admin', canEdit = admin || t.is_open, list = allPortions(t);
  const ords = t.orders.map((o, i) => `<div class="ord"><div class="ord-h"><b>הזמנה ${i + 1}${o.source !== 'customer' ? ` <span class="mini">(${o.source === 'admin' ? 'מטבח' : 'ספק'})</span>` : ''}</b><span class="mini" dir="ltr">${esc(o.phone) || '—'}</span></div>
    ${o.hotel || o.pickup_time ? `<div class="mini" style="color:var(--ink)">🏨 ${esc(o.hotel) || '—'}${o.pickup_time ? ` · איסוף ${esc(o.pickup_time)}` : ''}</div>` : ''}
    ${o.portions.map((p) => `<div class="por"><div><div class="nm">${esc(p.name)}</div><div class="pr">${prod(p.product).he}${addsTxt(p.addons)}</div></div>
    ${canEdit ? `<div class="acts"><button class="ib" type="button" data-act="edit" data-trip="${t.id}" data-id="${p.id}">עריכה</button><button class="ib" type="button" data-act="del" data-id="${p.id}" aria-label="מחיקה">✕</button></div>` : ''}</div>`).join('')}</div>`).join('')
    || '<div class="mini" style="padding:6px 0">אין הזמנות עדיין</div>';
  return `<article class="card"><div class="trip-h"><div><h3>טיול ${esc(t.trip_no)} · ${esc(t.trip_type)}</h3>
    <div class="meta">${admin ? esc(t.supplier_name) + ' · ' : ''}${dayFmt(t.trip_date)} · ${t.orders.length} הזמנות</div></div>
    <span class="st ${t.is_open ? 'open' : 'closed'}">${t.is_open ? 'פתוח עד ' + whenFmt(t.deadline) : 'נסגר'}</span></div>
    ${sumHtml(list)}${ords}
    <div class="total"><span>${list.length} מנות</span><span>${fmt(totalOf(list))}</span></div>
    <div class="row" style="margin-top:10px">
      ${canEdit ? `<button class="btn" type="button" data-act="addp" data-trip="${t.id}">+ מנה</button>` : ''}
      ${t.is_open ? `<button class="btn wa" type="button" data-act="share" data-trip="${t.id}">שליחה בוואטסאפ</button><button class="btn ghost" type="button" data-act="link" data-trip="${t.id}">העתקת לינק</button>` : ''}
      ${admin ? `<button class="btn ghost" type="button" data-act="copysum" data-trip="${t.id}">העתקת סיכום</button>` : ''}
      ${canEdit && (admin || !t.orders.length) ? `<button class="ib" type="button" data-act="deltrip" data-trip="${t.id}">מחיקת טיול</button>` : ''}
    </div></article>`;
}

// ── מטבח (מנהל) ──
function adminView() {
  const tabs = `<div class="chips"><button class="chip ${S.tab === 'kitchen' ? 'on' : ''}" data-act="tab" data-tab="kitchen" type="button">מה מכינים</button>
    <button class="chip ${S.tab === 'sup' ? 'on' : ''}" data-act="tab" data-tab="sup" type="button">ספקים</button></div>`;
  if (S.tab === 'sup') {
    return tabs + `<button class="btn wide" type="button" data-act="supEdit" style="margin-bottom:12px">+ ספק חדש</button>
    ${S.suppliers.map((s) => `<div class="card"><div class="trip-h"><div><h3>${esc(s.name)}</h3>
      <div class="meta">${CFG.QUICK_LOGIN ? '' : `משתמש: <bdi>${esc(s.username)}</bdi> · `}סגירה יום לפני ב-${esc(s.cutoff)} · ${s.trip_count} טיולים</div></div>
      ${s.active ? '' : '<span class="st closed">מושבת, לא יכול להיכנס</span>'}</div>
      <div class="vbar">${s.types.map((x) => `<span class="ttag">${esc(x)}</span>`).join('') || '<span class="mini" style="color:var(--no)">אין סוגי טיולים, הספק לא יוכל לפתוח טיול</span>'}</div>
      <div class="row" style="margin-top:10px"><button class="btn ghost" type="button" data-act="supEdit" data-id="${s.id}">עריכה</button></div></div>`).join('') || '<div class="empty">עוד אין ספקים</div>'}`;
  }
  const days = [...new Set(S.trips.map((t) => t.trip_date))].sort();
  if (!S.day || !days.includes(S.day)) S.day = days[0] || null;
  const trips = S.trips.filter((t) => t.trip_date === S.day);
  const all = trips.flatMap(allPortions);
  return tabs + (S.day ? `<div class="chips">${days.map((d) => `<button class="chip ${d === S.day ? 'on' : ''}" type="button" data-act="day" data-d="${d}">${d === today() ? 'היום · ' : d === addDays(today(), 1) ? 'מחר · ' : ''}${dayFmt(d)}</button>`).join('')}</div>
    <div class="card tint"><b>סה״כ ל${dayFmt(S.day)}</b> <span class="mini">· ${trips.length} טיולים · ${all.length} מנות · ${fmt(totalOf(all))}</span>${sumHtml(all) || '<div class="mini">אין מנות</div>'}</div>
    ${trips.map(tripCard).join('')}` : '<div class="empty">אין טיולים קרובים</div>');
}

// ── ספק ──
function supplierView() {
  const types = S.me.types || [];
  const form = S.newTrip ? `<form class="card" id="tripForm"><b style="font-size:18px">טיול חדש</b>
    <div class="two"><div><label for="nt_d">תאריך</label><input id="nt_d" type="date" min="${addDays(today(), 1)}" value="${addDays(today(), 2)}"></div>
    <div><label for="nt_n">מספר טיול <span class="mini">(אם יוצא יותר מאחד מאותו סוג ביום)</span></label><input id="nt_n" inputmode="numeric" value="1"></div></div>
    <label for="nt_t">סוג טיול</label>${types.length ? `<select id="nt_t"><option value="">בחירת סוג טיול</option>${types.map((x) => `<option>${esc(x)}</option>`).join('')}</select>`
      : '<div class="lock" style="font-size:14px">עוד לא הוגדרו לך סוגי טיולים. בקשו מהמטבח להוסיף.</div>'}
    <div class="err" id="nt_e" role="alert"></div>
    <div class="row"><button class="btn" type="submit" ${types.length ? '' : 'disabled'}>יצירת טיול</button><button class="btn ghost" type="button" data-act="cancelTrip">ביטול</button></div></form>`
    : '<button class="btn wide" type="button" data-act="openTrip" style="margin-bottom:12px">+ טיול חדש</button>';
  return `<p class="sub">ההזמנות נסגרות יום לפני כל טיול בשעה ${esc(S.me.cutoff)}. אחרי הסגירה שינויים רק דרך המטבח.</p>${form}
    ${S.trips.map(tripCard).join('') || '<div class="empty">אין טיולים קרובים</div>'}`;
}

// מספר הטיול הבא לאותו יום ואותו סוג: 1 אם אין, אחרת הגבוה הקיים + 1
function nextTripNo(date, type) {
  const nums = S.trips.filter((t) => t.trip_date === date && t.trip_type === type).map((t) => parseInt(t.trip_no, 10)).filter((n) => n > 0);
  return String(nums.length ? Math.max(...nums) + 1 : 1);
}

// ── לקוח ──
function customerView() {
  const L = T[C.lang], dir = C.lang === 'he' ? 'rtl' : 'ltr';
  document.documentElement.lang = C.lang; document.documentElement.dir = dir;
  const langs = `<div class="chips" style="margin:0 0 8px"><button class="chip ${C.lang === 'he' ? 'on' : ''}" type="button" data-act="lang" data-l="he">עברית</button><button class="chip ${C.lang === 'en' ? 'on' : ''}" type="button" data-act="lang" data-l="en">English</button></div>`;
  const shell = (inner) => `<header class="top"><b>${C.lang === 'he' ? 'אוכל לטיולים' : 'Trip Food'}</b></header><main class="wrap">${langs}${inner}</main>`;
  if (C.trip === null) return shell('<p class="empty">…</p>');
  if (C.trip === false) return shell(`<div class="lock">${L.bad}</div>`);
  const t = C.trip;
  const head = `<h1>${L.trip} ${esc(t.trip_no)} · ${esc(t.trip_type)}</h1><p class="sub">${esc(t.supplier_name)} · ${dayFmt(t.trip_date, C.lang)} · ${L.closes}: ${whenFmt(t.deadline, C.lang)}</p>`;
  if (C.done) {
    return shell(head + `<div class="card done"><b>✓ ${L.okT}</b><p>${L.okS}</p>${C.done.map((p) => `<div>${esc(p.name)} — ${prod(p.product)[C.lang]}</div>`).join('')}
      <p class="mini">${esc(C.doneInfo || '')}</p><p><b style="font-size:18px">${L.total}: ${fmt(totalOf(C.done))}</b></p><button class="btn" type="button" data-act="again">${L.again}</button></div>`);
  }
  if (!t.is_open) return shell(head + `<div class="lock">${L.closed}</div>`);
  const D = C.draft || (C.draft = { phone: store.get('tf_phone') || '', hotel: store.get('tf_hotel') || '', pickup: '', items: [{ name: '', product: 'falafel', addons: [] }] });
  return shell(head + `<div class="card"><label for="cp" style="margin-top:0">${L.phone}</label><input id="cp" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" data-f="phone" value="${esc(D.phone)}"><div class="mini">${L.phoneHint}</div>
    <div class="two"><div><label for="ch">${L.hotel}</label><input id="ch" data-f="hotel" value="${esc(D.hotel)}" placeholder="${L.hotelPh}" maxlength="80" autocomplete="off"></div>
    <div><label for="ct">${L.pickup} <span class="mini">(${L.pickupHint})</span></label><input id="ct" type="time" data-f="pickup" value="${esc(D.pickup)}"></div></div></div>
    ${D.items.map((it, i) => `<div class="pcard"><div class="pcard-h"><span>${L.portion} ${i + 1}</span>${D.items.length > 1 ? `<button class="ib" type="button" data-act="rmItem" data-i="${i}">${L.remove}</button>` : ''}</div>
      <label for="n${i}">${L.name}</label><input id="n${i}" data-f="name" data-i="${i}" value="${esc(it.name)}" placeholder="${L.namePh}" maxlength="60">
      <div class="prods" style="margin-top:10px">${P.filter((p) => p.price != null).map((p) => `<button type="button" class="pb ${it.product === p.id ? 'on' : ''}" data-act="cprod" data-i="${i}" data-p="${p.id}">${ART[p.id] || ''}${p[C.lang]}<small>${fmt(p.price)}</small></button>`).join('')}</div>
      <label>${L.extras}</label><div class="adds">${ADD.map((a) => `<button type="button" class="ad ${it.addons.includes(a.id) ? 'on' : ''}" data-act="cadd" data-i="${i}" data-a="${a.id}">${a[C.lang]}</button>`).join('')}</div></div>`).join('')}
    <button class="btn ghost wide" type="button" data-act="addItem" style="margin-top:10px">${L.add}</button>
    <div class="total"><span>${L.total} (${D.items.length})</span><span>${fmt(D.items.reduce((s, x) => s + prod(x.product).price, 0))}</span></div>
    <div class="err" id="ce" role="alert"></div>
    <button class="btn wide" type="button" data-act="csend" style="min-height:54px;font-size:17px" ${C.sending ? 'disabled' : ''}>${C.sending ? L.sending : L.send}</button>`);
}

// ── חלון תחתון: מנה / ספק / חשבון ──
function openSheet(s) { SHEET = s; drawSheet(); $('#ov').classList.add('open'); setTimeout(() => { const f = $('#sheet input'); if (f) f.focus(); }, 60); }
function closeSheet() { $('#ov').classList.remove('open'); SHEET = null; }
function drawSheet() {
  const s = SHEET, close = '<button class="ib" type="button" data-act="sclose" aria-label="סגירה">✕</button>';
  let h = '';
  if (s.kind === 'portion') {
    h = `<div class="row" style="justify-content:space-between"><b style="font-size:20px">${s.id ? 'עריכת מנה' : 'מנה חדשה'}</b>${close}</div>
    <label for="e_n">שם על המנה</label><input id="e_n" data-s="name" value="${esc(s.name)}" maxlength="60">
    <label for="e_p">טלפון</label><input id="e_p" dir="ltr" type="tel" data-s="phone" value="${esc(s.phone)}">
    <div class="two"><div><label for="e_h">מלון</label><input id="e_h" data-s="hotel" value="${esc(s.hotel)}" maxlength="80"></div>
    <div><label for="e_t">שעת איסוף</label><input id="e_t" type="time" data-s="pickup" value="${esc(s.pickup)}"></div></div>
    <div class="prods" style="margin-top:12px">${P.filter((p) => p.price != null).map((p) => `<button type="button" class="pb ${s.product === p.id ? 'on' : ''}" data-act="sprod" data-p="${p.id}">${ART[p.id] || ''}${p.he}<small>${fmt(p.price)}</small></button>`).join('')}</div>
    <label>תוספות</label><div class="adds">${ADD.map((a) => `<button type="button" class="ad ${s.addons.includes(a.id) ? 'on' : ''}" data-act="sadd" data-a="${a.id}">${a.he}</button>`).join('')}</div>
    <div class="err" id="s_e" role="alert"></div><button class="btn wide" type="button" data-act="savePortion" style="margin-top:8px">שמירה</button>`;
  } else if (s.kind === 'supplier') {
    h = `<div class="row" style="justify-content:space-between"><b style="font-size:20px">${s.id ? 'עריכת ספק' : 'ספק חדש'}</b>${close}</div>
    <label for="f_n">שם הספק</label><input id="f_n" data-s="name" value="${esc(s.name)}">
    ${CFG.QUICK_LOGIN ? '' : `<div class="two"><div><label for="f_u">שם משתמש לכניסה</label><input id="f_u" data-s="username" dir="auto" autocapitalize="none" autocorrect="off" spellcheck="false" value="${esc(s.username)}"></div>
    <div><label for="f_p">${s.id ? 'סיסמה חדשה (ריק = בלי שינוי)' : 'סיסמה'}</label><input id="f_p" data-s="password" dir="ltr" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="new-password" value="${esc(s.password)}"></div></div>`}
    <label for="f_c">סגירת הזמנות, יום לפני הטיול</label><input id="f_c" type="time" data-s="cutoff" value="${esc(s.cutoff)}">
    <label>סוגי טיולים</label><div class="vbar" style="margin-top:0">${s.types.map((x, i) => `<span class="ttag">${esc(x)}<button class="x" type="button" data-act="rmType" data-i="${i}" aria-label="הסרה">✕</button></span>`).join('')}
      <input id="f_t" placeholder="סוג טיול" aria-label="סוג טיול חדש"><button class="ib" type="button" data-act="addType">+ סוג</button></div>
    ${s.id ? `<label class="switch"><input type="checkbox" data-s="active" ${s.active ? 'checked' : ''}> ספק פעיל <span class="mini">(ספק מושבת לא יכול להיכנס)</span></label>` : ''}
    <div class="err" id="s_e" role="alert"></div><button class="btn wide" type="button" data-act="saveSupplier" style="margin-top:8px">שמירה</button>
    ${s.id || CFG.QUICK_LOGIN ? '' : '<p class="mini">אחרי השמירה שולחים לספק את כתובת האתר, שם המשתמש והסיסמה.</p>'}`;
  } else if (s.kind === 'account' && CFG.QUICK_LOGIN) {
    h = `<div class="row" style="justify-content:space-between"><b style="font-size:20px">${esc(S.me.name)}</b>${close}</div>
    <p class="sub">כרגע הכניסה היא בלי סיסמה.</p><button class="btn wide" type="button" data-act="logout">החלפת משתמש</button>`;
  } else if (s.kind === 'account') {
    h = `<div class="row" style="justify-content:space-between"><b style="font-size:20px">חשבון · <bdi>${esc(S.me.username)}</bdi></b>${close}</div>
    <label for="a_o">סיסמה נוכחית</label><input id="a_o" type="password" dir="ltr" autocomplete="current-password">
    <label for="a_n">סיסמה חדשה</label><input id="a_n" type="password" dir="ltr" autocomplete="new-password">
    <div class="err" id="s_e" role="alert"></div>
    <div class="row"><button class="btn" type="button" data-act="changePass">החלפת סיסמה</button><button class="btn ghost" type="button" data-act="logout">יציאה</button></div>`;
  }
  $('#sheet').innerHTML = h;
}

// ── טעינה ──
async function load() {
  if (!S.token) return;
  const [trips, sups] = await Promise.all([
    rpc('get_trips', { p_token: S.token, p_from: null }),
    S.me && S.me.role === 'admin' ? rpc('admin_suppliers', { p_token: S.token }) : Promise.resolve(S.suppliers),
  ]);
  S.trips = trips || []; S.suppliers = sups || [];
}
async function refresh(quiet) {
  try { await load(); render(); if (!quiet) toast('עודכן'); } catch (e) { if (S.me) toast(errMsg(e)); }
}
async function loadPubSups() {
  if (!CFG.QUICK_LOGIN || S.me) return;
  try { S.pubSups = await rpc('public_suppliers', {}); } catch (e) { S.pubSups = []; }
  if (!S.me) render();
}
async function boot() {
  if (custCode) {
    render();
    try { C.trip = (await rpc('public_trip', { p_code: custCode })) || false; } catch (e) { C.trip = false; }
    render(); return;
  }
  if (S.token) {
    try { S.me = await rpc('me', { p_token: S.token }); await load(); } catch (e) { S.me = null; }
  }
  render(); loadPubSups();
  setInterval(() => {
    const typing = document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
    if (S.me && !SHEET && !S.newTrip && !typing && document.visibilityState === 'visible') refresh(true);
  }, 60000);
}

// ── אירועים ──
document.addEventListener('input', (e) => {
  const d = e.target.dataset;
  if (d.f && C.draft) { if (d.f === 'name') C.draft.items[+d.i].name = e.target.value; else C.draft[d.f] = e.target.value; }
  if (d.s && SHEET) SHEET[d.s] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
});
document.addEventListener('change', (e) => {
  const d = e.target.dataset; if (d.s && SHEET && e.target.type === 'checkbox') SHEET[d.s] = e.target.checked;
  // טיול חדש: מספר הטיול מתעדכן לבד לפי היום והסוג, עד שהספק משנה אותו ידנית
  if ((e.target.id === 'nt_d' || e.target.id === 'nt_t') && $('#nt_n') && !$('#nt_n').dataset.touched) {
    $('#nt_n').value = nextTripNo($('#nt_d').value, $('#nt_t') ? $('#nt_t').value : '');
  }
});
document.addEventListener('input', (e) => { if (e.target.id === 'nt_n') e.target.dataset.touched = '1'; });

document.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (e.target.id === 'loginForm') {
    const u = $('#lu').value.trim(), p = $('#lp').value;
    if (!u || !p) { $('#le').textContent = 'הזינו שם משתמש וסיסמה'; return; }
    try {
      const r = await rpc('login', { p_username: u, p_password: p });
      S.token = r.token; store.set('tf_token', r.token); delete r.token; S.me = r; S.tab = 'kitchen';
      await load(); render();
    } catch (err) { $('#le').textContent = errMsg(err); }
  }
  if (e.target.id === 'tripForm') {
    const date = $('#nt_d').value, no = $('#nt_n').value.trim(), type = $('#nt_t') ? $('#nt_t').value : '';
    if (!date || !no || !type) { $('#nt_e').textContent = 'צריך תאריך, מספר טיול וסוג טיול'; return; }
    try {
      const r = await rpc('create_trip', { p_token: S.token, p_date: date, p_no: no, p_type: type });
      S.newTrip = false; await load(); render();
      const t = S.trips.find((x) => x.id === r.id);
      toast('הטיול נוצר. שלחו את הלינק ללקוחות');
      if (t) setTimeout(() => { const b = document.querySelector(`[data-act=share][data-trip="${t.id}"]`); if (b) b.scrollIntoView({ block: 'center' }); }, 50);
    } catch (err) { $('#nt_e').textContent = errMsg(err); }
  }
});

document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, d = b.dataset;
  const trip = (id) => S.trips.find((x) => x.id === id);
  try {
    if (a === 'reload') await refresh(false);
    else if (a === 'tab') { S.tab = d.tab; render(); }
    else if (a === 'day') { S.day = d.d; render(); }
    else if (a === 'settings') openSheet({ kind: 'account' });
    else if (a === 'qlogin') {
      const r = await rpc('quick_login', { p_supplier: d.sup || null });
      S.token = r.token; store.set('tf_token', r.token); delete r.token; S.me = r; S.tab = 'kitchen';
      await load(); render();
    }
    else if (a === 'sclose') closeSheet();
    else if (a === 'logout') { rpc('logout', { p_token: S.token }).catch(() => {}); store.set('tf_token', null); S.token = null; S.me = null; closeSheet(); render(); loadPubSups(); }
    else if (a === 'changePass') {
      await rpc('change_password', { p_token: S.token, p_old: $('#a_o').value, p_new: $('#a_n').value });
      closeSheet(); toast('הסיסמה הוחלפה');
    }
    else if (a === 'openTrip') { S.newTrip = true; render(); const n = $('#nt_n'); if (n) n.focus(); }
    else if (a === 'cancelTrip') { S.newTrip = false; render(); }
    else if (a === 'deltrip') {
      const t = trip(d.trip);
      if (!confirm(`למחוק את טיול ${t.trip_no}${t.orders.length ? ` עם ${t.orders.length} הזמנות` : ''}?`)) return;
      await rpc('delete_trip', { p_token: S.token, p_trip: t.id }); await refresh(true); toast('הטיול נמחק');
    }
    else if (a === 'link') { const t = trip(d.trip); copy(linkFor(t.code), 'הלינק הועתק'); }
    else if (a === 'share') {
      const t = trip(d.trip);
      const msg = `🥙 הזמנת אוכל לטיול ${t.trip_no} (${t.trip_type}), ${dayFmt(t.trip_date)}\nMeal order for your trip on ${dayFmt(t.trip_date, 'en')}\n${linkFor(t.code)}\nההזמנות נסגרות / Orders close: ${whenFmt(t.deadline)}`;
      window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    }
    else if (a === 'copysum') {
      const t = trip(d.trip), l = allPortions(t);
      const txt = [`טיול ${t.trip_no} · ${t.trip_type} · ${t.supplier_name} · ${dayFmt(t.trip_date)}`, ...counts(l).map((x) => `${x.n} × ${x.p.he}`),
        ...t.orders.flatMap((o, i) => [`— הזמנה ${i + 1} · ${o.phone || ''}${o.hotel ? ' · ' + o.hotel : ''}${o.pickup_time ? ' · איסוף ' + o.pickup_time : ''} —`, ...o.portions.map((p) => `${p.name}: ${prod(p.product).he}${p.addons.length ? ' (' + p.addons.map((x) => (ADD.find((z) => z.id === x) || {}).he).join(', ') + ')' : ''}`)])].join('\n');
      copy(txt, 'הסיכום הועתק');
    }
    else if (a === 'addp') openSheet({ kind: 'portion', trip: d.trip, id: null, name: '', phone: '', hotel: '', pickup: '', product: 'falafel', addons: [] });
    else if (a === 'edit') {
      const t = trip(d.trip), o = t.orders.find((x) => x.portions.some((p) => p.id === d.id)), p = o.portions.find((x) => x.id === d.id);
      openSheet({ kind: 'portion', trip: t.id, id: p.id, name: p.name, phone: o.phone, hotel: o.hotel || '', pickup: o.pickup_time || '', product: p.product, addons: [...p.addons] });
    }
    else if (a === 'del') {
      if (!confirm('למחוק את המנה?')) return;
      await rpc('delete_portion', { p_token: S.token, p_id: d.id }); await refresh(true); toast('המנה נמחקה');
    }
    else if (a === 'sprod') { SHEET.product = d.p; drawSheet(); }
    else if (a === 'sadd') { SHEET.addons = SHEET.addons.includes(d.a) ? SHEET.addons.filter((x) => x !== d.a) : [...SHEET.addons, d.a]; drawSheet(); }
    else if (a === 'savePortion') {
      const s = SHEET; if (!s.name.trim()) { $('#s_e').textContent = 'צריך שם על המנה'; return; }
      await rpc('save_portion', { p_token: S.token, p_id: s.id, p_trip: s.trip, p_phone: s.phone, p_product: s.product, p_name: s.name, p_addons: s.addons, p_hotel: s.hotel, p_pickup: s.pickup || null });
      closeSheet(); await refresh(true); toast('נשמר');
    }
    else if (a === 'supEdit') {
      const s = S.suppliers.find((x) => x.id === d.id);
      openSheet(s ? { kind: 'supplier', id: s.id, name: s.name, username: s.username || '', password: '', cutoff: s.cutoff, types: [...s.types], active: s.active }
        : { kind: 'supplier', id: null, name: '', username: '', password: '', cutoff: '09:00', types: [], active: true });
    }
    else if (a === 'addType') { const v = $('#f_t').value.trim(); if (!v) { $('#f_t').focus(); return; } if (!SHEET.types.includes(v)) SHEET.types.push(v); drawSheet(); $('#f_t').focus(); }
    else if (a === 'rmType') { SHEET.types.splice(+d.i, 1); drawSheet(); }
    else if (a === 'saveSupplier') {
      const s = SHEET, pending = $('#f_t').value.trim();
      if (pending && !s.types.includes(pending)) s.types.push(pending);
      if (!s.name.trim()) { $('#s_e').textContent = 'צריך שם ספק'; return; }
      await rpc('admin_save_supplier', { p_token: S.token, p_id: s.id, p_name: s.name, p_cutoff: s.cutoff || '09:00', p_types: s.types,
        p_username: s.username, p_password: s.password || null, p_active: s.active });
      closeSheet(); await refresh(true); toast('הספק נשמר');
    }
    // לקוח
    else if (a === 'lang') { C.lang = d.l; render(); }
    else if (a === 'cprod') { C.draft.items[+d.i].product = d.p; render(); }
    else if (a === 'cadd') { const it = C.draft.items[+d.i]; it.addons = it.addons.includes(d.a) ? it.addons.filter((x) => x !== d.a) : [...it.addons, d.a]; render(); }
    else if (a === 'addItem') { C.draft.items.push({ name: '', product: 'falafel', addons: [] }); render(); const n = $('#n' + (C.draft.items.length - 1)); if (n) n.focus(); }
    else if (a === 'rmItem') { C.draft.items.splice(+d.i, 1); render(); }
    else if (a === 'again') { C.done = null; render(); }
    else if (a === 'csend') {
      const L = T[C.lang], D = C.draft;
      const bad = D.phone.trim().length < 5 ? L.ePhone : D.hotel.trim().length < 2 ? L.eHotel : D.items.some((x) => !x.name.trim()) ? L.eName : '';
      if (bad) { $('#ce').textContent = bad; return; }
      C.sending = true; render();
      try {
        await rpc('place_order', { p_code: custCode, p_phone: D.phone.trim(), p_hotel: D.hotel.trim(), p_pickup: D.pickup || null, p_items: D.items.map((x) => ({ product: x.product, name: x.name.trim(), addons: x.addons })) });
        store.set('tf_phone', D.phone.trim()); store.set('tf_hotel', D.hotel.trim());
        C.done = D.items.map((x) => ({ ...x })); C.doneInfo = `🏨 ${D.hotel.trim()}${D.pickup ? ' · ' + D.pickup : ''}`; C.draft = null;
      } catch (err) {
        if (err.message === 'closed') C.trip.is_open = false;
        C.sending = false; render(); const ce = $('#ce'); if (ce) ce.textContent = C.lang === 'he' ? errMsg(err) : 'Could not send. Please try again.'; return;
      }
      C.sending = false; render(); scrollTo(0, 0);
    }
  } catch (err) {
    const el = $('#s_e') && SHEET ? $('#s_e') : null;
    if (el) el.textContent = errMsg(err); else toast(errMsg(err));
  }
});
$('#ov').addEventListener('click', (e) => { if (e.target.id === 'ov') closeSheet(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && SHEET) closeSheet();
  if (e.key === 'Enter' && e.target.id === 'f_t') { e.preventDefault(); const b = document.querySelector('[data-act=addType]'); if (b) b.click(); }
});

boot();
})();
