/* مسار — app
   One file, no build step. Each screen is a function that returns HTML, and
   every button calls a global function. The plan and the editor records live
   in localStorage, so the app opens with no connection. */

const APP_VERSION = "0.9 prototype";
const LS_KEY = "masar.v1";

/* ---------- language ---------- */
function L(ar, en) { return store.lang === "ar" ? ar : en; }
function chev() { return store.lang === "ar" ? "\u2039" : "\u203A"; }
function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function pname(p) { return store.lang === "ar" ? p.ar : p.en; }
function gname(g) { return store.lang === "ar" ? g.ar : g.en; }
function srcName(key) { const s = SOURCES[key]; return s ? (store.lang === "ar" ? s.name_ar : s.name_en) : key; }
function srcUrl(key) { const s = SOURCES[key]; return s ? s.url : ""; }
function fmtDate(d) {
  const date = (d instanceof Date) ? d : new Date(d);
  try {
    return date.toLocaleDateString(store.lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB",
      { day: "numeric", month: "short", year: "numeric" });
  } catch (e) { return date.toISOString().slice(0, 10); }
}
function fmtDayName(d) {
  const date = (d instanceof Date) ? d : new Date(d);
  try {
    return date.toLocaleDateString(store.lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { weekday: "long" });
  } catch (e) { return ""; }
}
function isoDate(d) {
  const x = (d instanceof Date) ? d : new Date(d);
  return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
}
/* Latin digits everywhere, the same as the design's mockups. */
function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
function egp(n) { return num(n) + " " + L("ج.م", "EGP"); }

/* ---------- store ---------- */
let store = null;
let ui = { view: "home", placeId: null, day: 0, checkPlace: null, alt: null, sheet: null, query: "" };

function seedPlan() {
  const t = new Date();
  const start = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1);
  return {
    startDate: isoDate(start),
    days: [
      { ids: ["giza-necropolis", "gem"], visited: [] },
      { ids: ["coptic-museum", "islamic-art", "citadel"], visited: [] },
      { ids: ["egyptian-museum", "muizz-street", "baron-empain"], visited: [] }
    ],
    visitorType: "egyptian",
    budget: 1500,
    startMin: 9 * 60
  };
}

function defaultStore() {
  return {
    v: 1,
    lang: "ar",
    plan: seedPlan(),
    closures: [],
    dailyStatus: [],
    claims: [],
    counters: { offline: 0, fairPrice: 0, altAccepted: 0, altKept: 0, checks: 0 },
    saved: null,
    ramadan: false
  };
}

function loadStore() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const base = defaultStore();
      store = Object.assign(base, parsed);
      store.counters = Object.assign(base.counters, parsed.counters || {});
      if (!store.plan || !store.plan.days || !store.plan.days.length) store.plan = seedPlan();
      return;
    }
  } catch (e) { /* a broken store starts fresh */ }
  store = defaultStore();
  saveStore();
}

function saveStore() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(store)); } catch (e) { /* private mode */ }
}

/* ---------- plan helpers ---------- */
function planDate(dayIndex) {
  const start = new Date(store.plan.startDate + "T00:00:00");
  return new Date(start.getFullYear(), start.getMonth(), start.getDate() + dayIndex);
}
function closureIdsToday() {
  const now = new Date();
  const set = new Set();
  (store.closures || []).forEach(function (c) {
    const from = new Date(c.starts_on + "T00:00:00");
    const to = new Date((c.ends_on || c.starts_on) + "T23:59:59");
    if (now >= from && now <= to) set.add(c.placeId);
  });
  return set;
}
function dayCtx(dayIndex) {
  const day = store.plan.days[dayIndex];
  return {
    date: planDate(dayIndex),
    startMin: store.plan.startMin,
    closureIds: closureIdsToday(),
    ramadan: store.ramadan,
    visited: new Set(day.visited || [])
  };
}
function dayBuilt(dayIndex) {
  const day = store.plan.days[dayIndex];
  return buildDay(day.ids, dayCtx(dayIndex));
}
function allPlanIds() {
  return store.plan.days.reduce(function (a, d) { return a.concat(d.ids); }, []);
}

/* ---------- router ---------- */
function go(view, arg) {
  ui.view = view;
  if (view === "place") ui.placeId = arg || ui.placeId;
  if (view === "plan") ui.day = (typeof arg === "number") ? arg : ui.day;
  if (view === "check") {
    ui.checkPlace = arg || ui.checkPlace || "gem";
    recordCheck(ui.checkPlace);
  }
  ui.sheet = null;
  render();
  window.scrollTo(0, 0);
}

function setLang(lang) {
  store.lang = lang;
  saveStore();
  render();
}

function render() {
  const app = document.getElementById("app");
  document.documentElement.lang = store.lang;
  document.documentElement.dir = store.lang === "ar" ? "rtl" : "ltr";
  let html = "";
  if (ui.view === "home") html = viewHome();
  else if (ui.view === "place") html = viewPlace(ui.placeId);
  else if (ui.view === "plan") html = viewPlan();
  else if (ui.view === "check") html = viewCheck();
  else if (ui.view === "alt") html = viewAlt();
  else if (ui.view === "editor") html = viewEditor();
  else html = viewHome();
  app.innerHTML = html;
  renderTabs();
  renderSheet();
}

function topBar(title, sub, back) {
  return '<div class="top">' +
    (back ? '<button class="back" onclick="go(\'' + back + '\')">' + (store.lang === "ar" ? "›" : "‹") + '</button>' : '') +
    '<div style="flex:1"><h1>' + esc(title) + '</h1>' + (sub ? '<div class="sub">' + esc(sub) + '</div>' : '') + '</div>' +
    '<button class="lang" onclick="toggleLang()">' + (store.lang === "ar" ? "English" : "العربية") + '</button>' +
    '</div>';
}
function toggleLang() { setLang(store.lang === "ar" ? "en" : "ar"); }

function renderTabs() {
  const tabs = [
    { id: "home", ic: "⌂", ar: "الرئيسية", en: "Home" },
    { id: "plan", ic: "▤", ar: "الخطة", en: "Plan" },
    { id: "check", ic: "✓", ar: "هو فاتح؟", en: "Is it open?" },
    { id: "editor", ic: "✎", ar: "المحرر", en: "Editor" }
  ];
  document.getElementById("tabs").innerHTML = tabs.map(function (t) {
    const on = (ui.view === t.id) || (t.id === "home" && ui.view === "place");
    return '<button class="' + (on ? "on" : "") + '" onclick="go(\'' + t.id + '\')">' +
      '<span class="ic">' + t.ic + '</span>' + L(t.ar, t.en) + '</button>';
  }).join("");
}

/* ---------- screen: home ---------- */
function viewHome() {
  const now = new Date();
  const plan = store.plan;
  const firstDay = plan.days[0];
  const built = dayBuilt(0);
  const altWaiting = ui.alt && ui.alt.pending;
  const q = ui.query.trim().toLowerCase();
  const matches = q ? PLACES.filter(function (p) {
    return (p.ar + " " + p.en).toLowerCase().indexOf(q) !== -1;
  }) : null;

  let html = topBar(L("مسار", "Masar"), L("دليل سياحة لمصر", "A travel guide for Egypt"), null);

  html += '<section>';
  /* the closure check is the first action on this screen, as the design fixes */
  html += '<button class="primary" onclick="go(\'check\')">' +
    L("هو فاتح؟ تحقق من مكان", "Is it open? Check a place") +
    '<small>' + L("إجابة من سجل الإغلاق والمواعيد", "An answer from the closure record and the hours") + '</small></button>';

  html += '<div class="mt"><input id="search" placeholder="' + L("ابحث عن مكان بالاسم", "Search a place by name") +
    '" value="' + esc(ui.query) + '" oninput="onSearch(this.value)"></div>';

  if (matches) {
    html += '<h2>' + L("نتائج البحث", "Results") + '</h2>';
    if (!matches.length) html += '<div class="card note">' + L("مفيش مكان بالاسم ده في النسخة التجريبية.", "No place with that name in the prototype.") + '</div>';
    matches.forEach(function (p) { html += placeRow(p); });
    html += '</section>';
    return html;
  }

  /* my plan */
  if (firstDay && firstDay.ids.length) {
    html += '<h2>' + L("خطتك", "Your plan") + '</h2><div class="card">';
    html += '<button class="row" onclick="go(\'plan\')"><div class="grow">' +
      '<div class="name">' + L("اليوم ١", "Day 1") + ' · ' + num(built.items.length) + ' ' + L("أماكن", "places") + '</div>' +
      '<div class="meta">' + esc(fmtDate(planDate(0))) + ' · ' + L("محفوظة على الجهاز", "saved on the device") + '</div></div>' +
      '<span class="chev">' + chev() + '</span></button>';
    html += '<button class="row" onclick="openSheet(\'saved\')"><div class="grow">' +
      '<div class="name">' + L("الخطة بدون إنترنت", "Plan without a connection") + '</div>' +
      '<div class="meta">' + (store.saved ? L("آخر نسخة ", "copy taken ") + esc(fmtDate(store.saved.at)) : L("لسه ما اتحفظتش", "not saved yet")) + '</div></div>' +
      '<span class="chev">' + chev() + '</span></button>';
    html += '</div>';
  }

  if (altWaiting) {
    html += '<div class="card"><div class="name">' + L("فيه خطة بديلة مستنية", "An alternative plan is waiting") + '</div>' +
      '<div class="meta">' + L("مفيش حاجة بتتغير غير لما توافق", "Nothing changes until you accept") + '</div>' +
      '<div class="btn-row"><button class="btn small amber" onclick="go(\'alt\')">' + L("شوفها", "Look at it") + '</button></div></div>';
  }

  /* sections */
  html += '<h2>' + L("الأماكن", "Places") + '</h2>';
  ["cairo", "giza"].forEach(function (gid) {
    const g = govById(gid);
    const list = PLACES.filter(function (p) { return p.gov === gid; });
    html += '<div class="card"><div class="row" style="cursor:default">' +
      '<div class="grow"><div class="name">' + esc(gname(g)) + '</div>' +
      '<div class="meta">' + num(list.length) + ' ' + L("أماكن · بيانات كاملة", "places · full detail") + '</div></div></div>';
    list.forEach(function (p) { html += placeRow(p); });
    html += '</div>';
  });

  html += '<button class="row card" onclick="openSheet(\'governorates\')"><div class="grow">' +
    '<div class="name">' + L("كل المحافظات", "All governorates") + '</div>' +
    '<div class="meta">' + L("كل محافظة في سطر واحد", "every governorate, one line each") + '</div></div><span class="chev">' + chev() + '</span></button>';

  /* help */
  html += '<h2>' + L("مساعدة", "Help") + '</h2><div class="card">';
  html += '<button class="row" onclick="openSheet(\'phrasebook\')"><div class="grow"><div class="name">' +
    L("عبارات", "Phrasebook") + '</div><div class="meta">' + L("عربي · إنجليزي", "Arabic · English") + '</div></div><span class="chev">' + chev() + '</span></button>';
  html += '<button class="row" onclick="openSheet(\'emergency\')"><div class="grow"><div class="name">' +
    L("أرقام الطوارئ", "Emergency numbers") + '</div><div class="meta">' + L("بدون إنترنت، مع الخطة", "offline, with the plan") + '</div></div><span class="chev">' + chev() + '</span></button>';
  html += '</div>';

  html += '<div class="note center" style="margin:18px 0 8px">' +
    L("الأسعار والمواعيد منقولة من مصدر رسمي بتاريخ مكتوب معاها. النسخة ", "Prices and hours are taken from an official source with the date beside them. Version ") +
    APP_VERSION + ' · ' + L("قراءة البيانات ", "data read ") + READ_DATE + '</div>';
  html += '</section>';
  return html;
}

function placeRow(p) {
  const h = hoursFor(p, new Date(), store.ramadan);
  const price = priceFor(p, "egyptian");
  return '<button class="row" onclick="go(\'place\',\'' + p.id + '\')">' +
    '<div class="grow"><div class="name">' + esc(pname(p)) + '</div>' +
    '<div class="meta">' + (h ? h.open + " – " + h.close : "—") + ' · ' + L("من ", "from ") + egp(price) +
    (p.lesserKnown ? ' · <span class="tag grey">' + L("أقل شهرة", "lesser known") + '</span>' : '') +
    '</div></div><span class="chev">' + chev() + '</span></button>';
}

function onSearch(v) {
  ui.query = v;
  const app = document.getElementById("app");
  app.innerHTML = viewHome();
  renderTabs();
  const el = document.getElementById("search");
  if (el) { el.focus(); el.setSelectionRange(v.length, v.length); }
}

/* ---------- screen: place ---------- */
function viewPlace(id) {
  const p = placeById(id);
  if (!p) return viewHome();
  const now = new Date();
  const h = hoursFor(p, now, store.ramadan);
  const chk = closureCheck(p.id, now, store);

  let html = topBar(pname(p), gname(govById(p.gov)), "home");
  html += '<section>';

  html += '<div class="hero">' + L("صور المكان من سجل المحرر", "Photos from the editor's record") + '</div>';
  html += '<div class="note">' + esc(store.lang === "ar" ? p.desc_ar : p.desc_en) + '</div>';
  html += '<div class="pills mt"><span class="tag">' + esc(store.lang === "ar" ? p.cat_ar : p.cat_en) + '</span>' +
    '<span class="tag grey">' + (p.indoor ? L("داخلي", "indoor") : L("في الهوا", "outdoor")) + '</span>' +
    '<span class="tag grey">' + L("زيارة ", "visit ") + num(p.visitMin) + L(" دقيقة", " min") + '</span></div>';

  /* hours */
  html += '<h2>' + L("المواعيد", "Opening hours") + '</h2><div class="card">';
  p.hours.forEach(function (row) {
    const days = row.days.length === 7 ? L("كل الأيام", "Every day") : row.days.map(function (d) { return dayName(d); }).join(" · ");
    const seasonTag = row.season === "all" ? "" : ' <span class="tag grey">' +
      (row.season === "ramadan" ? L("رمضان", "Ramadan") : row.season === "summer" ? L("صيف", "summer") : L("شتا", "winter")) + '</span>';
    html += '<div class="hours-row"><span>' + days + seasonTag + '</span><span class="mono">' + row.open + ' – ' + row.close + '</span></div>';
  });
  html += '<div class="hours-row" style="border-top:1px solid var(--line);margin-top:6px;padding-top:8px">' +
    '<span>' + L("آخر معاد للدخول", "Last entry") +
    (h && h.lastEntryEstimated ? ' <span class="tag amber">' + L("تقدير", "estimate") + '</span>' : '') + '</span>' +
    '<span class="mono">' + (h ? h.lastEntry : "—") + '</span></div>';
  html += '<div class="source">' + esc(store.lang === "ar" ? p.hoursNote_ar : p.hoursNote_en) + '</div>';
  html += '<div class="source">' + L("المصدر: ", "Source: ") + '<a href="' + srcUrl(p.hoursSource) + '" target="_blank" rel="noopener">' +
    esc(srcName(p.hoursSource)) + '</a> · ' + L("آخر تحديث ", "updated ") + fmtDate(READ_DATE) + '</div>';
  html += '<div class="source">' + L("مواعيد رمضان سطر لوحده، ومش إغلاق.", "Ramadan hours are their own row, not a closure.") + '</div>';
  html += '</div>';

  /* prices */
  html += '<h2>' + L("أسعار التذاكر", "Ticket prices") + '</h2><div class="card">';
  p.prices.forEach(function (row) {
    html += '<div class="price-row"><div><div>' + visitorName(row.type) +
      (row.official ? '' : ' <span class="tag amber">' + L("معلن", "announced") + '</span>') + '</div>' +
      ((row.note_ar || row.note_en) ? '<div class="source">' + esc(store.lang === "ar" ? row.note_ar : row.note_en) + '</div>' : '') +
      '<div class="source"><a href="' + srcUrl(row.source) + '" target="_blank" rel="noopener">' + esc(srcName(row.source)) + '</a> · ' +
      L("آخر تحديث ", "updated ") + fmtDate(row.date) + '</div></div>' +
      '<div class="price mono">' + egp(row.amount) + '</div></div>';
  });
  html += '<div class="source">' + L("سعر الطالب بيتكتب بس لو فيه خصم. السعر الرسمي هو اللي على الشباك.",
    "A student rate is stored only where a discount exists. The official figure is the one at the ticket window.") + '</div>';
  html += '</div>';

  html += '<h2>' + L("طريقة الوصول", "How to get there") + '</h2><div class="card guide">' +
    esc(store.lang === "ar" ? p.how_ar : p.how_en) + '</div>';

  html += '<h2>' + L("أحسن وقت", "Best time") + '</h2><div class="card"><div class="guide">' +
    esc(store.lang === "ar" ? p.best_ar : p.best_en) + '</div>' +
    '<div class="source">' + L("ملاحظة التطبيق، مبنية على المواعيد المسجلة فوق. مفيش توقعات جو.",
      "The app's own note, based on the hours recorded above. No weather forecast is claimed.") + '</div></div>';

  html += '<h2>' + L("دليل بلغتك", "Guide in your language") + '</h2><div class="card"><div class="guide">' +
    esc(store.lang === "ar" ? p.guide_ar : p.guide_en) + '</div>' +
    '<div class="source">' + L("نص مكتوب قبل النشر ومراجع من المحرر. مش نص بيتولد وقت القراءة.",
      "Written before publishing and reviewed by the editor. It is not generated as you read it.") + '</div></div>';

  if (p.booking) {
    html += '<h2>' + L("الحجز", "Booking") + '</h2><div class="card">' +
      '<div class="row" style="cursor:default"><div class="grow"><div class="name">' + esc(p.booking.provider) + '</div>' +
      '<div class="source">' + esc(store.lang === "ar" ? p.booking.note_ar : p.booking.note_en) + '</div></div>' +
      '<a class="btn small" href="' + p.booking.url + '" target="_blank" rel="noopener">' + L("افتح", "Open") + '</a></div>' +
      '<div class="source">' + L("بيفتح موقع المزوّد. مفيش دفع جوه التطبيق.", "Opens the provider's site. No payment in the app.") + '</div></div>';
  }

  /* fair-price panel */
  html += '<h2>' + L("تحذير السعر العادل", "Fair-price check") + '</h2><div class="card">';
  html += '<div class="price-row"><span>' + L("تذكرة رسمية", "Official ticket") + '</span><span class="price mono">' +
    egp(priceFor(p, store.plan.visitorType)) + '</span></div>';
  html += farePanel(p);
  html += '<div class="btn-row"><button class="btn ghost small" onclick="openSheet(\'phrasebook\')">' +
    L("العبارات", "Phrasebook") + '</button>' +
    '<button class="btn ghost small" onclick="openSheet(\'report\',{placeId:\'' + p.id + '\'})">' +
    L("السعر مختلف؟ بلّغ", "Price different? Report") + '</button></div>';
  html += '</div>';

  html += '<div class="card"><button class="row" onclick="go(\'check\',\'' + p.id + '\')"><div class="grow">' +
    '<div class="name">' + L("حد قاللي إنه مقفول", "Someone told me it's closed") + '</div>' +
    '<div class="meta">' + checkLine(chk) + '</div></div><span class="chev">' + chev() + '</span></button>' +
    '<button class="row" onclick="openSheet(\'driver\',{placeId:\'' + p.id + '\'})"><div class="grow">' +
    '<div class="name">' + L("كارت السواق", "Driver card") + '</div>' +
    '<div class="meta">' + L("اسم المكان بالعربي والإنجليزي", "the place name in Arabic and English") + '</div></div><span class="chev">' + chev() + '</span></button></div>';

  const inPlan = allPlanIds().indexOf(p.id) !== -1;
  html += '<div class="btn-row"><button class="btn" onclick="openSheet(\'addToPlan\',{placeId:\'' + p.id + '\'})">' +
    L("أضف للخطة", "Add to plan") + '</button>' +
    '<button class="btn ghost" onclick="saveOffline()">' + L("احفظ بدون إنترنت", "Save offline") + '</button></div>';
  if (inPlan) html += '<div class="note center mt">' + L("المكان ده موجود في خطتك.", "This place is already in your plan.") + '</div>';

  html += '</section>';
  return html;
}

function dayName(key) {
  const ar = { sun: "الأحد", mon: "الاتنين", tue: "التلات", wed: "الأربع", thu: "الخميس", fri: "الجمعة", sat: "السبت" };
  const en = { sun: "Sun", mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat" };
  return store.lang === "ar" ? ar[key] : en[key];
}
function visitorName(type) {
  if (type === "egyptian") return L("زائر مصري", "Egyptian visitor");
  if (type === "foreign") return L("زائر أجنبي", "Foreign visitor");
  return L("طالب", "Student");
}
function checkLine(chk) {
  if (chk.state === "open") return L("فاتح · مفيش إغلاق مسجل", "open · no closure recorded");
  if (chk.state === "closed") return L("مقفول", "closed");
  return L("مش متأكد", "not sure");
}

/* Fare estimate: the Cairo meter tariff applied to the distance between two
   places. It is an estimate, never a published fare for that hop, and every
   screen that shows it prints the basis and the date. */
function kmBetween(a, b) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLon = (b.lng - a.lng) * rad;
  const x = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}
function fareEstimate(fromId, toId) {
  const a = placeById(fromId), b = placeById(toId);
  if (!a || !b || a.id === b.id) return null;
  const km = kmBetween(a, b) * TAXI_TARIFF.roadFactor;
  const mid = TAXI_TARIFF.base + TAXI_TARIFF.perKm * Math.max(0, km - TAXI_TARIFF.baseKm);
  const min = Math.max(TAXI_TARIFF.base, Math.round((mid * 0.85) / 5) * 5);
  const max = Math.round((mid * 1.35) / 5) * 5;
  return { min: min, max: max, km: km };
}
function tariffLine() {
  return L("تقدير من تعريفة العداد: 17 ج.م فتحة (بأول كيلومتر) + 4.5 ج.م لكل كيلومتر، والمسافة محسوبة من الخريطة × 1.3 للطريق. مش تسعيرة رسمية للمشوار، والعداد هو المرجع.",
    "Estimate from the meter tariff: 17 EGP to open (first km included) + 4.5 EGP a km, distance from the map × 1.3 for the road. Not a published fare for this hop; the meter is the reference.") +
    ' <a href="' + srcUrl(TAXI_TARIFF.source) + '" target="_blank" rel="noopener">' + esc(srcName(TAXI_TARIFF.source)) + '</a> · ' + fmtDate(TAXI_TARIFF.date);
}
/* the leg that reaches this place inside the plan, if there is one */
function legTo(placeId) {
  for (let d = 0; d < store.plan.days.length; d++) {
    const ids = store.plan.days[d].ids;
    const i = ids.indexOf(placeId);
    if (i > 0) return { fromId: ids[i - 1], day: d };
  }
  return null;
}
function farePanel(p) {
  const leg = legTo(p.id);
  if (!leg) {
    return '<div class="source">' + L("أجرة التاكسي: ضيف المكان للخطة، والتقدير للمشوار هيظهر في الخطة وعلى كارت السواق.",
      "Taxi fare: add the place to your plan and the estimate for the leg appears in the plan and on the driver card.") + '</div>';
  }
  const f = fareEstimate(leg.fromId, p.id);
  if (!f) return '';
  return '<div class="price-row"><span>' + L("تاكسي من ", "Taxi from ") + esc(pname(placeById(leg.fromId))) +
    '<div class="source">' + L("تقدير · ", "estimate · ") + num(Math.round(f.km)) + L(" كم", " km") + '</div></span>' +
    '<span class="price mono" dir="ltr">' + num(f.min) + ' – ' + num(f.max) + '</span></div>' +
    '<div class="source">' + tariffLine() + '</div>';
}

/* ---------- screen: plan ---------- */
function viewPlan() {
  const dayIndex = Math.min(ui.day, store.plan.days.length - 1);
  const day = store.plan.days[dayIndex];
  const built = dayBuilt(dayIndex);
  const costs = costByType(day.ids);
  const allCosts = costByType(allPlanIds());
  const budget = store.plan.budget;
  const left = budget - allCosts[store.plan.visitorType];
  const start = new Date(store.plan.startDate + "T00:00:00");
  const end = planDate(store.plan.days.length - 1);

  let html = topBar(L("خطتي", "My plan"), num(store.plan.days.length) + " " + L("أيام", "days"), "home");
  html += '<section>';

  html += '<div class="day-tabs">';
  store.plan.days.forEach(function (d, i) {
    html += '<button class="pill ' + (i === dayIndex ? "on" : "") + '" onclick="setDay(' + i + ')">' +
      L("اليوم ", "Day ") + num(i + 1) + '</button>';
  });
  html += '</div>';

  html += '<div class="card">';
  html += '<label>' + L("تاريخ البداية", "Start date") + '</label>' +
    '<input type="date" value="' + isoDate(start) + '" onchange="setStartDate(this.value)">' +
    '<div class="hours-row" style="border:0;padding-top:2px"><span class="meta">' + L("آخر يوم", "Last day") + '</span><span class="meta">' + esc(fmtDate(end)) + '</span></div>';
  html += '<label>' + L("مين مسافر", "Who is travelling") + '</label><select onchange="setVisitorType(this.value)">' +
    ["egyptian", "foreign", "student"].map(function (t) {
      return '<option value="' + t + '"' + (store.plan.visitorType === t ? " selected" : "") + '>' + visitorName(t) + '</option>';
    }).join("") + '</select>';
  html += '<label>' + L("الميزانية (ج.م)", "Budget (EGP)") + '</label><input type="number" inputmode="numeric" value="' + budget +
    '" onchange="setBudget(this.value)">';
  html += '</div>';

  html += '<h2>' + L("اليوم ", "Day ") + num(dayIndex + 1) + ' · ' + esc(fmtDayName(planDate(dayIndex))) + '</h2><div class="card">';
  if (!day.ids.length) html += '<div class="note">' + L("اليوم فاضي. ضيف مكان من تحت.", "This day is empty. Add a place below.") + '</div>';

  built.items.forEach(function (it, idx) {
    const p = placeById(it.placeId);
    const done = (day.visited || []).indexOf(it.placeId) !== -1;
    const clipped = (it.start + p.visitMin) > it.end;
    html += '<div class="item"><div class="time">' + toHHMM(it.start) + '</div><div class="body">' +
      '<div class="name" onclick="go(\'place\',\'' + p.id + '\')" style="cursor:pointer">' + esc(pname(p)) + '</div>' +
      '<div class="meta">' + L("لحد ", "until ") + toHHMM(it.end) + ' · ' + L("آخر دخول ", "last entry ") + toHHMM(it.lastEntry) + '</div>' +
      (clipped ? '<div class="warn">' + L("المكان بيقفل ", "It closes at ") + toHHMM(it.end) + L("، فالزيارة هتكون أقصر. حرّكه بدري أو غيّره.", ", so the visit will be shorter. Move it earlier or pick another.") + '</div>' : '') +
      '<div class="btn-row" style="margin-top:6px">' +
      '<button class="btn ghost small" onclick="toggleDone(' + dayIndex + ',\'' + p.id + '\')">' + (done ? L("✓ خلصته", "✓ done") : L("خلصت المكان ده", "Done with this place")) + '</button>' +
      (idx > 0 ? '<button class="btn ghost small" onclick="moveUp(' + dayIndex + ',' + idx + ')">' + L("قدّمه", "Move earlier") + '</button>' : '') +
      '<button class="btn ghost small" onclick="removeFromDay(' + dayIndex + ',\'' + p.id + '\')">' + L("شيله", "Remove") + '</button>' +
      '</div></div></div>';
    if (idx < built.items.length - 1) {
      const next = built.items[idx + 1];
      html += '<div class="leg">↓ ' + L("مشوار ", "travel ") + num(next.leg) + L(" دقيقة (تقدير)", " min (approximate)") + '</div>';
    }
  });

  built.dropped.forEach(function (d) {
    const p = placeById(d.placeId);
    if (d.reason === "closure") {
      html += '<div class="warn">' + esc(pname(p)) + L(" مقفول النهاردة، فطلع من اليوم.", " is closed today, so it is out of the day.") + '</div>';
    } else if (d.reason === "last-entry") {
      html += '<div class="warn">' + esc(pname(p)) + L(": بتوصل ", ": you arrive ") + toHHMM(d.arrive) +
        L(" وآخر دخول ", " and last entry is ") + toHHMM(d.lastEntry) + L(". حرّكه بدري أو غيّره.", ". Move it earlier or pick another.") + '</div>';
    }
  });

  html += '<button class="row" onclick="openSheet(\'addToPlan\',{day:' + dayIndex + '})"><div class="grow">' +
    '<div class="name">' + L("+ ضيف مكان لليوم ده", "+ Add a place to this day") + '</div></div><span class="chev">' + chev() + '</span></button>';
  html += '</div>';

  html += '<h2>' + L("تكلفة اليوم حسب نوع الزائر", "Day cost by visitor type") + '</h2><div class="card">';
  html += '<div class="totals"><span>' + L("مصري ", "Egyptian ") + '<b>' + egp(costs.egyptian) + '</b></span>' +
    '<span>' + L("أجنبي ", "Foreign ") + '<b>' + egp(costs.foreign) + '</b></span>' +
    '<span>' + L("طالب ", "Student ") + '<b>' + egp(costs.student) + '</b></span></div>';
  html += '<div class="hours-row" style="border-top:1px solid var(--line);margin-top:10px;padding-top:10px">' +
    '<span>' + L("إجمالي اليوم", "Day total") + '</span><span class="price mono">' + egp(costs[store.plan.visitorType]) + '</span></div>';
  html += '<div class="hours-row"><span>' + L("فاضل من الميزانية", "Left of the budget") + '</span><span class="mono">' +
    egp(left) + ' / ' + egp(budget) + '</span></div>';
  html += '<div class="source">' + L("نفس الأسعار الرسمية وتواريخها اللي على صفحة المكان.", "The same official prices and dates as the place page.") + '</div>';
  html += '</div>';

  html += '<div class="btn-row"><button class="btn" onclick="saveOffline()">' + L("احفظ الخطة بدون إنترنت", "Save plan for offline") + '</button></div>';
  html += '<div class="btn-row"><button class="btn amber" onclick="openSheet(\'somethingChanged\',{day:' + dayIndex + '})">' +
    L("حاجة اتغيرت؟", "Something changed?") + '</button></div>';
  html += '<div class="note center mt">' + L("مقفول، متأخر، تعبان، أو حر: التطبيق بيعيد ترتيب باقي اليوم.",
    "Closed, running late, tired or too hot: the app re-orders the rest of the day.") + '</div>';
  html += '<div class="btn-row"><button class="btn ghost" onclick="openSheet(\'saved\')">' + L("الخطة بدون إنترنت", "Saved plan (offline)") + '</button></div>';
  html += '</section>';
  return html;
}

function setDay(i) { ui.day = i; render(); }
function setStartDate(v) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
  store.plan.startDate = v;
  saveStore(); render();
}
function setVisitorType(t) { store.plan.visitorType = t; saveStore(); render(); }
function setBudget(v) { store.plan.budget = Math.max(0, parseInt(v || "0", 10)); saveStore(); render(); }
function toggleDone(dayIndex, placeId) {
  const day = store.plan.days[dayIndex];
  const i = day.visited.indexOf(placeId);
  if (i === -1) day.visited.push(placeId); else day.visited.splice(i, 1);
  saveStore(); render();
}
function moveUp(dayIndex, idx) {
  const ids = store.plan.days[dayIndex].ids;
  if (idx <= 0) return;
  const tmp = ids[idx - 1]; ids[idx - 1] = ids[idx]; ids[idx] = tmp;
  saveStore(); render();
}
function removeFromDay(dayIndex, placeId) {
  const day = store.plan.days[dayIndex];
  day.ids = day.ids.filter(function (id) { return id !== placeId; });
  day.visited = day.visited.filter(function (id) { return id !== placeId; });
  saveStore(); render();
}
function addToDay(dayIndex, placeId) {
  const day = store.plan.days[dayIndex];
  if (day.ids.indexOf(placeId) === -1) day.ids.push(placeId);
  saveStore();
  ui.day = dayIndex;
  ui.sheet = null;
  render();
}

/* ---------- offline copy ---------- */
function directionsFor(fromId, toId) {
  const to = placeById(toId);
  const mins = travelMinutes(fromId, toId);
  return L("من " + pname(placeById(fromId)) + " لـ" + pname(to) + ": تاكسي أو أوبر، حوالي " + mins + " دقيقة (تقدير). " + to.how_ar,
    "From " + pname(placeById(fromId)) + " to " + pname(to) + ": taxi or ride-hail, about " + mins + " minutes (approximate). " + to.how_en);
}
function saveOffline() {
  const days = store.plan.days.map(function (d, i) {
    const built = dayBuilt(i);
    const items = built.items.map(function (it, idx) {
      const prev = idx > 0 ? built.items[idx - 1].placeId : null;
      const p = placeById(it.placeId);
      return {
        placeId: it.placeId, name: pname(p), nameAr: p.ar, nameEn: p.en,
        start: toHHMM(it.start), end: toHHMM(it.end),
        hours: it.hours.open + "–" + it.hours.close, lastEntry: toHHMM(it.lastEntry),
        directions: prev ? directionsFor(prev, it.placeId) : (store.lang === "ar" ? p.how_ar : p.how_en)
      };
    });
    return { date: isoDate(planDate(i)), items: items };
  });
  store.saved = { at: new Date().toISOString(), days: days, visitorType: store.plan.visitorType };
  store.counters.offline += 1;
  saveStore();
  openSheet("saved");
}

/* ---------- sheet: saved plan ---------- */
function sheetSaved() {
  if (!store.saved) {
    return '<button class="close" onclick="closeSheet()">×</button><h3>' + L("الخطة بدون إنترنت", "Saved plan") + '</h3>' +
      '<div class="note">' + L("لسه ما حفظتش الخطة. اضغط «احفظ الخطة بدون إنترنت» من شاشة الخطة.",
        "No copy yet. Press “Save plan for offline” on the plan screen.") + '</div>';
  }
  const s = store.saved;
  let html = '<button class="close" onclick="closeSheet()">×</button>' +
    '<h3>' + L("الخطة بدون إنترنت", "Saved plan") + '</h3>' +
    '<div class="note">' + L("نسخة من ", "Offline copy · ") + esc(fmtDate(s.at)) + '</div>';

  s.days.forEach(function (d, i) {
    html += '<h2>' + L("اليوم ", "Day ") + num(i + 1) + ' · ' + esc(fmtDate(d.date)) + '</h2>';
    if (!d.items.length) html += '<div class="note">' + L("فاضي", "empty") + '</div>';
    d.items.forEach(function (it) {
      html += '<div class="card tight"><div class="row" style="cursor:default;padding:2px 0;border:0">' +
        '<div class="grow"><div class="name">' + it.start + ' · ' + esc(it.name) + '</div>' +
        '<div class="meta">' + L("لحد ", "until ") + it.end + ' · ' + L("آخر دخول ", "last entry ") + it.lastEntry + '</div></div>' +
        '<span class="tag green">' + L("محفوظ", "saved") + '</span></div>' +
        '<div class="source">' + esc(it.directions) + '</div></div>';
    });
  });

  html += '<h2>' + L("كمان أوفلاين، مع الخطة", "Also offline, with the plan") + '</h2><div class="card">' +
    '<button class="row" onclick="openSheet(\'emergency\')"><div class="grow"><div class="name">' + L("أرقام الطوارئ", "Emergency numbers") +
    '</div><div class="meta">' + L("شرطة · خط ساخن · إسعاف", "police · hotline · ambulance") + '</div></div><span class="chev">' + chev() + '</span></button>' +
    '<button class="row" onclick="openSheet(\'phrasebook\')"><div class="grow"><div class="name">' + L("العبارات", "Phrasebook") + '</div></div><span class="chev">' + chev() + '</span></button>' +
    '<button class="row" onclick="closeSheet();go(\'check\')"><div class="grow"><div class="name">' + L("هو فاتح؟", "Is it open?") +
    '</div><div class="meta">' + L("التحقق من الإغلاق، من غير إنترنت", "the closure check, no connection needed") + '</div></div><span class="chev">' + chev() + '</span></button>' +
    '</div>';
  html += '<div class="note">' + L("الخطة بتفتح من غير إنترنت. خرائط وصفحات الحجز محتاجة نت.",
    "The plan opens without a connection. Map tiles and booking pages need one.") + '</div>';
  return html;
}

/* ---------- something changed ---------- */
function sheetSomethingChanged(opts) {
  const dayIndex = opts.day || 0;
  const ids = store.plan.days[dayIndex].ids;
  let html = '<button class="close" onclick="closeSheet()">×</button>' +
    '<h3>' + L("حاجة اتغيرت؟", "Something changed?") + '</h3>' +
    '<div class="note">' + L("اختار سبب واحد، والتطبيق هيعيد ترتيب باقي اليوم.", "Pick one reason and the rest of the day is re-ordered.") + '</div>';

  html += '<div class="card mt">' +
    '<label>' + L("أي مكان؟ (للمقفول والتعبان)", "Which place? (closed or tired)") + '</label>' +
    '<select id="chg-place">' + ids.map(function (id) {
      return '<option value="' + id + '">' + esc(pname(placeById(id))) + '</option>';
    }).join("") + '</select>' +
    '<label>' + L("متأخر قد إيه؟ (بالدقايق)", "How late? (minutes)") + '</label>' +
    '<input id="chg-min" type="number" inputmode="numeric" value="30">' +
    '</div>';

  html += '<div class="card">';
  html += '<button class="row" onclick="runChange(' + dayIndex + ',\'closed\')"><div class="grow"><div class="name">' +
    L("مكان مقفول", "A place is closed") + '</div><div class="meta">' +
    L("بيطلع من اليوم، وبنقترح مكان قريب للفاضي", "it leaves the day; a nearby place is offered for the slot") + '</div></div><span class="chev">' + chev() + '</span></button>';
  html += '<button class="row" onclick="runChange(' + dayIndex + ',\'late\')"><div class="grow"><div class="name">' +
    L("أنا متأخر", "I am running late") + '</div><div class="meta">' +
    L("بيزحزح المواعيد بالدقايق اللي فوق", "shifts the times by the minutes above") + '</div></div><span class="chev">' + chev() + '</span></button>';
  html += '<button class="row" onclick="runChange(' + dayIndex + ',\'tired\')"><div class="grow"><div class="name">' +
    L("أنا تعبان", "I am tired") + '</div><div class="meta">' +
    L("بيشيل المكان اللي اخترته، أو بيضيف راحة", "drops the place you picked, or adds a rest stop") + '</div></div><span class="chev">' + chev() + '</span></button>';
  html += '<button class="row" onclick="runChange(' + dayIndex + ',\'hot\')"><div class="grow"><div class="name">' +
    L("الدنيا حر", "It is too hot") + '</div><div class="meta">' +
    L("الأماكن المغطاة أو الداخلية بتروح النص", "indoor and covered places move to midday") + '</div></div><span class="chev">' + chev() + '</span></button>';
  html += '</div>';
  html += '<div class="note">' + L("تقدر ترجع فيه، والخطة المحفوظة مش بتتغير غير لما توافق.",
    "You can undo it, and the saved plan changes only after you accept.") + '</div>';
  return html;
}

function runChange(dayIndex, type) {
  const placeSel = document.getElementById("chg-place");
  const minInput = document.getElementById("chg-min");
  const change = {
    type: type,
    placeId: placeSel ? placeSel.value : null,
    minutes: minInput ? parseInt(minInput.value || "0", 10) : 0
  };
  const day = store.plan.days[dayIndex];
  const built = dayBuilt(dayIndex);
  const result = replan(built.items, change, dayCtx(dayIndex));
  ui.alt = { day: dayIndex, result: result, pending: true };
  ui.sheet = null;
  go("alt");
}

/* ---------- screen: alternative plan ---------- */
function altSentences(res) {
  const f = res.facts;
  const out = [];
  f.closed.forEach(function (c) {
    const name = pname(placeById(c.placeId));
    out.push(L(name + " مقفول النهاردة، فشلته من يومك.", name + " is closed today, so it is out of your day."));
  });
  f.late.forEach(function (l) {
    const name = pname(placeById(l.placeId));
    if (l.arrive) {
      out.push(L("شلت " + name + " لأنك مش هتوصل قبل آخر معاد للدخول (" + toHHMM(l.lastEntry) + ").",
        "Dropped " + name + ": you would not reach it before last entry (" + toHHMM(l.lastEntry) + ")."));
    } else {
      out.push(L("شلت " + name + " من اليوم.", "Took " + name + " out of the day."));
    }
  });
  f.heat.forEach(function (h) {
    const name = pname(placeById(h.placeId));
    out.push(L("نقلت " + name + " من " + toHHMM(h.from) + " لـ" + toHHMM(h.to) + " عشان الحر.",
      "Moved " + name + " from " + toHHMM(h.from) + " to " + toHHMM(h.to) + " because of the heat."));
  });
  if (f.lateMinutes) {
    out.push(L("كل المواعيد اتزحزحت " + num(f.lateMinutes) + " دقيقة.", "Every time shifted by " + num(f.lateMinutes) + " minutes."));
  }
  if (f.hotDay) {
    out.push(L("يوم حر: الأماكن اللي في الهوا راحت الصبح، والداخلية على النص.",
      "A hot day: outdoor places moved to the morning, indoor places to midday."));
  }
  if (f.tiredPlace) {
    out.push(L("شلت " + pname(placeById(f.tiredPlace)) + " عشان ترتاح.", "Took " + pname(placeById(f.tiredPlace)) + " out so you can rest."));
  }
  if (!out.length) {
    out.push(L("ترتيبك الحالي هو أحسن ترتيب متاح، فمفيش حاجة اتغيرت.",
      "Your order is already the best available, so nothing moved."));
  }
  return out;
}

function viewAlt() {
  if (!ui.alt) { return viewPlan(); }
  const res = ui.alt.result;
  const dayIndex = ui.alt.day;
  const beforeIds = res.before.items.map(function (i) { return i.placeId; });
  const afterIds = res.after.items.map(function (i) { return i.placeId; });
  const changed = beforeIds.join(",") !== afterIds.join(",");

  let html = topBar(L("خطة بديلة", "Alternative plan"), L("اليوم ", "Day ") + num(dayIndex + 1), "plan");
  html += '<section>';
  html += '<div class="card"><div class="name" style="font-size:16px">' +
    L("اليوم " + num(dayIndex + 1) + ": عندنا خطة بديلة. بص عليها وبعدها قرر. مفيش حاجة اتحركت لسه.",
      "Day " + num(dayIndex + 1) + ": we have an alternative plan. Look at it, then decide. Nothing has moved yet.") + '</div></div>';

  /* what changed */
  html += '<h2>' + L("اللي اتغير", "What changed") + '</h2><div class="card">';
  let any = false;
  res.facts.closed.forEach(function (c) {
    any = true;
    const cl = c.closure || {};
    html += '<div class="row" style="cursor:default"><div class="grow"><div class="name">' + esc(pname(placeById(c.placeId))) +
      L(" مقفول النهاردة", " closed today") + '</div>' +
      (cl.source_url ? '<div class="source">' + L("إشعار المحرر · ", "editor notice · ") + '<a href="' + cl.source_url + '" target="_blank" rel="noopener">' +
        esc(cl.source_url) + '</a></div>' : '<div class="source">' + L("إنت قلت إنه مقفول · مفيش مصدر مسجل", "you told the app · no source recorded") + '</div>') +
      '</div></div>';
  });
  res.facts.late.forEach(function (l) {
    any = true;
    html += '<div class="row" style="cursor:default"><div class="grow"><div class="name">' + esc(pname(placeById(l.placeId))) +
      L(" اتشال", " dropped") + '</div><div class="source">' +
      (l.arrive ? L("بتوصل " + toHHMM(l.arrive) + " وآخر دخول " + toHHMM(l.lastEntry), "you arrive " + toHHMM(l.arrive) + ", last entry " + toHHMM(l.lastEntry))
        : L("مش هيتوصل قبل آخر معاد للدخول", "would not be reached before last entry")) + '</div></div></div>';
  });
  res.facts.heat.forEach(function (h) {
    any = true;
    html += '<div class="row" style="cursor:default"><div class="grow"><div class="name">' + esc(pname(placeById(h.placeId))) +
      L(" اتقدم", " moved earlier") + '</div><div class="source">' + L("من " + toHHMM(h.from) + " لـ" + toHHMM(h.to), "from " + toHHMM(h.from) + " to " + toHHMM(h.to)) + '</div></div></div>';
  });
  if (res.facts.lateMinutes) {
    any = true;
    html += '<div class="row" style="cursor:default"><div class="grow"><div class="name">' +
      L("متأخر " + num(res.facts.lateMinutes) + " دقيقة", num(res.facts.lateMinutes) + " minutes late") + '</div></div></div>';
  }
  if (res.facts.hotDay) {
    any = true;
    html += '<div class="row" style="cursor:default"><div class="grow"><div class="name">' +
      L("يوم حر: الترتيب اتبنى على الحر", "A hot day: the order was built around the heat") + '</div></div></div>';
  }
  if (!any) html += '<div class="note">' + L("مفيش تغيير في الترتيب.", "No change to the order.") + '</div>';
  html += '</div>';

  /* why, in the visitor's language */
  html += '<h2>' + L("ليه الترتيب ده (بلغتك)", "Why this order (in your language)") + '</h2><div class="card">';
  altSentences(res).forEach(function (s) {
    html += '<div class="guide" style="margin-bottom:8px">' + esc(s) + '</div>';
  });
  html += '<div class="source">' + L("الجمل دي مكتوبة من حقائق المحرك نفسه، مش نص دليل، ومش بتدخل قائمة المراجعة.",
    "These sentences are written from the engine's own facts. They are not guide text and do not enter the review queue.") + '</div>';
  html += '</div>';

  /* proposed order */
  html += '<h2>' + L("الترتيب المقترح", "Proposed order") + '</h2><div class="card">';
  res.after.items.forEach(function (it, i) {
    const was = beforeIds.indexOf(it.placeId);
    const marker = was === -1 ? L("جديد", "new") : (was === i ? L("زي ما هو", "unchanged") : L("اتحرك", "moved"));
    html += '<div class="item"><div class="time">' + toHHMM(it.start) + '</div><div class="body">' +
      '<div class="name">' + esc(pname(placeById(it.placeId))) + '</div>' +
      '<div class="meta">' + L("لحد ", "until ") + toHHMM(it.end) + '</div></div>' +
      '<span class="tag ' + (marker === L("اتحرك", "moved") ? "amber" : "grey") + '">' + marker + '</span></div>';
  });
  if (!res.after.items.length) html += '<div class="note">' + L("اليوم فضي.", "The day is empty.") + '</div>';
  html += '</div>';

  if (res.suggestion) {
    const sp = placeById(res.suggestion.placeId);
    html += '<div class="card"><div class="name">' + L("أقرب مكان أقل شهرة", "Lesser-known nearby") + '</div>' +
      '<div class="meta">' + esc(pname(sp)) + ' · ' + L("على بعد ", "about ") + num(res.suggestion.minutes) + L(" دقيقة", " minutes") + '</div>' +
      '<div class="btn-row"><button class="btn ghost small" onclick="addToDay(' + dayIndex + ',\'' + sp.id + '\')">' +
      L("ضيفه للبديل", "Add it") + '</button>' +
      '<button class="btn ghost small" onclick="go(\'place\',\'' + sp.id + '\')">' + L("شوف صفحته", "Open page") + '</button></div></div>';
  }

  html += '<div class="btn-row"><button class="btn" onclick="acceptAlt(true)"' + (changed ? '' : ' disabled') + '>' +
    L("وافق على الخطة البديلة", "Accept the alternative plan") + '</button></div>';
  html += '<div class="btn-row"><button class="btn ghost" onclick="acceptAlt(false)">' + L("سيب ترتيبي", "Keep my order") + '</button></div>';
  html += '<div class="note center mt">' + L("الخطة المحفوظة بتفضل زي ما هي لحد ما توافق.",
    "Your saved plan stays exactly as it is until you accept.") + '</div>';
  html += '</section>';
  return html;
}

function acceptAlt(accept) {
  if (!ui.alt) { go("plan"); return; }
  const res = ui.alt.result;
  const dayIndex = ui.alt.day;
  if (accept) {
    const day = store.plan.days[dayIndex];
    day.ids = res.after.items.map(function (i) { return i.placeId; });
    store.counters.altAccepted += 1;
    /* the saved copy follows the accepted order, not before it */
    if (store.saved) {
      const visitor = store.plan.visitorType;
      saveStore();
      const keep = store.saved;
      saveOfflineQuiet();
      store.saved = store.saved || keep;
    }
  } else {
    store.counters.altKept += 1;
  }
  saveStore();
  ui.alt = null;
  go("plan", dayIndex);
}

function saveOfflineQuiet() {
  const days = store.plan.days.map(function (d, i) {
    const built = dayBuilt(i);
    return {
      date: isoDate(planDate(i)),
      items: built.items.map(function (it, idx) {
        const prev = idx > 0 ? built.items[idx - 1].placeId : null;
        const p = placeById(it.placeId);
        return {
          placeId: it.placeId, name: pname(p), nameAr: p.ar, nameEn: p.en,
          start: toHHMM(it.start), end: toHHMM(it.end),
          hours: it.hours.open + "–" + it.hours.close, lastEntry: toHHMM(it.lastEntry),
          directions: prev ? directionsFor(prev, it.placeId) : (store.lang === "ar" ? p.how_ar : p.how_en)
        };
      })
    };
  });
  store.saved = { at: new Date().toISOString(), days: days, visitorType: store.plan.visitorType };
  saveStore();
}

/* ---------- screen: is it open? ---------- */
function recordCheck(placeId) {
  const chk = closureCheck(placeId, new Date(), store);
  store.claims.push({ placeId: placeId, at: new Date().toISOString(), answer: chk.state, reason: chk.reason || null });
  store.counters.checks += 1;
  saveStore();
  return chk;
}

function viewCheck() {
  const id = ui.checkPlace || "gem";
  const p = placeById(id);
  const now = new Date();
  const chk = closureCheck(id, now, store);
  const h = chk.hours || hoursFor(p, now, store.ramadan);

  let html = topBar(L("هو فاتح؟", "Is it open?"), L("تحقق من مكان قبل ما تروح", "Check a place before you go"), "home");
  html += '<section>';
  html += '<div class="card"><div class="note">' + L("حد قاللي إنه مقفول.", "Someone told me it's closed.") + '</div>' +
    '<select onchange="pickCheck(this.value)">' + PLACES.map(function (x) {
      return '<option value="' + x.id + '"' + (x.id === id ? " selected" : "") + '>' + esc(pname(x)) + ' · ' + esc(gname(govById(x.gov))) + '</option>';
    }).join("") + '</select>' +
    '<div class="note mt">' + L("آخر فحص ", "Checked ") + esc(fmtDate(now)) + ' · ' + L("سجل المكان محدث ", "record updated ") + fmtDate(READ_DATE) + '</div>' +
    '<div class="btn-row"><button class="btn" onclick="recheck(\'' + id + '\')">' + L("افحص دلوقتي", "Check now") + '</button></div></div>';

  /* the answer: one of three, in the order the design fixes */
  const cls = chk.state === "open" ? "open" : chk.state === "closed" ? "closed" : "unsure";
  const label = chk.state === "open" ? L("● فاتح", "● OPEN") : chk.state === "closed" ? L("■ مقفول", "■ CLOSED") : L("▲ مش متأكد", "▲ NOT SURE");
  html += '<div class="answer ' + cls + '"><div class="state"><span class="dot"></span>' + label + '</div>';
  if (chk.state === "open") {
    html += '<div class="mt">' + L("مفيش إغلاق مسجل. المفروض يفضل فاتح لحد ", "No closure is recorded. It should be open until ") +
      (h ? h.close : "—") + '.</div>' +
      '<div class="source">' + L("راجع البوابة الرسمية · المصدر ", "go to the official gate · source ") +
      '<a href="' + srcUrl(p.hoursSource) + '" target="_blank" rel="noopener">' + esc(srcName(p.hoursSource)) + '</a> · ' + fmtDate(READ_DATE) + '</div>' +
      '<div class="source">' + L("الحالة دي متأكدة من تأكيد المحرر بتاريخ النهاردة (", "This state comes from an editor confirmation dated today (") +
      (chk.status ? new Date(chk.status.confirmed_at).toLocaleTimeString(store.lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { hour: "2-digit", minute: "2-digit" }) : "") + ').</div>';
  } else if (chk.state === "closed" && chk.reason === "closure") {
    html += '<div class="mt">' + L("مقفول النهاردة · ", "Closed today · ") + esc(reasonName(chk.closure.reason)) + '</div>' +
      '<div class="source">' + L("المصدر ", "source ") + '<a href="' + chk.closure.source_url + '" target="_blank" rel="noopener">' +
      esc(chk.closure.source_url) + '</a> · ' + esc(fmtDate(chk.closure.recorded_at)) + '</div>';
  } else if (chk.state === "closed") {
    html += '<div class="mt">' + L("مقفول دلوقتي، بيفتح ", "Closed now, opens ") + esc(chk.opens || "") + '</div>' +
      '<div class="source">' + L("بره مواعيد الزيارة أو بعد آخر معاد للدخول", "outside opening hours, or past last entry") + '</div>' +
      '<div class="source">' + L("المصدر ", "source ") + '<a href="' + srcUrl(p.hoursSource) + '" target="_blank" rel="noopener">' +
      esc(srcName(p.hoursSource)) + '</a> · ' + fmtDate(READ_DATE) + '</div>';
  } else {
    html += '<div class="mt">' + L("السجل أقدم من النهاردة، أو مفيش نت.", "The record is older than today, or you are offline.") + '</div>' +
      '<div class="mt">' + L("اسأل على شباك التذاكر. متدخلش مع حد بيعرض يوصلك.",
        "Ask at the ticket window. Do not go in with anyone who offers to take you.") + '</div>';
  }
  html += '</div>';

  if (chk.state === "closed") {
    html += '<div class="card"><button class="row" onclick="go(\'plan\')"><div class="grow"><div class="name">' +
      L("عندنا خطة بديلة", "We have an alternative plan") + '</div><div class="meta">' +
      L("مفيش حاجة بتتغير غير لما توافق", "nothing changes until you accept") + '</div></div><span class="chev">' + chev() + '</span></button></div>';
  }

  /* the answer is one of three, and the order is the point */
  html += '<h2>' + L("الرد واحد من تلاتة", "The answer is one of three") + '</h2><div class="card">';
  const legend = [
    { st: "open", title: L("فاتح", "OPEN"), body: L("مفيش إغلاق مسجل. المفروض يفضل فاتح لحد " + (h ? h.close : "—") + ".",
      "No closure is recorded. It should be open until " + (h ? h.close : "—") + ".") },
    { st: "closed", title: L("مقفول", "CLOSED"), body: L("إغلاق مسجل بسبب ومصدر، أو المكان بره مواعيده أو بعد آخر معاد للدخول.",
      "A closure recorded with a reason and a source, or the place is outside its hours or past last entry.") },
    { st: "unsure", title: L("مش متأكد", "NOT SURE"), body: L("السجل أقدم من النهاردة، أو مفيش نت.",
      "The record is older than today, or there is no connection.") }
  ];
  legend.forEach(function (row) {
    const on = row.st === chk.state || (row.st === "closed" && chk.state === "closed");
    html += '<div class="row" style="cursor:default;opacity:' + (on ? "1" : "0.55") + '"><div class="grow">' +
      '<div class="name">' + (row.st === "open" ? "● " : row.st === "closed" ? "■ " : "▲ ") + row.title + '</div>' +
      '<div class="meta">' + esc(row.body) + '</div></div></div>';
  });
  html += '<div class="source">' + L("الترتيب ثابت: إغلاق مسجل ← المواعيد وآخر دخول ← تأكيد بتاريخ النهاردة ← وإلا مش متأكد.",
    "The order is fixed: a recorded closure, then the hours and last entry, then a confirmation dated today, otherwise not sure.") + '</div></div>';

  /* the card to show at the gate, in Arabic */
  html += '<h2>' + L("وريهم الكارت ده على البوابة", "Show this to the person at the gate") + '</h2>';
  html += '<div class="gate-card"><div class="ar">شكرًا، هتأكد من الشباك بنفسي.</div>' +
    '<div class="en">Thank you, I will check at the gate myself.</div>' +
    '<div class="ar" style="font-size:17px;margin-top:10px">' + esc(p.ar) + '</div>' +
    '<div class="en">' + esc(p.en) + '</div></div>';

  html += '<div class="note mt">' + L("مفيش هنا حاجة بتقول مين قالك، ومفيش حاجة بتوصف حد إنه نصاب. أقوى جملة ممكنة هي إن التطبيق معندوش إغلاق مسجل.",
    "Nothing here says who told you, and nothing calls that person anything. The strongest sentence the app may show is that it has no closure recorded.") + '</div>';
  html += '</section>';
  return html;
}

function pickCheck(id) { ui.checkPlace = id; recordCheck(id); render(); }
function recheck(id) { recordCheck(id); render(); }
function reasonName(reason) {
  const ar = { maintenance: "صيانة", holiday: "عطلة رسمية", notice: "إشعار رسمي", other: "سبب تاني", visitor: "إنت قلت إنه مقفول" };
  const en = { maintenance: "maintenance", holiday: "public holiday", notice: "official notice", other: "other reason", visitor: "you told the app" };
  return store.lang === "ar" ? (ar[reason] || reason) : (en[reason] || reason);
}

/* ---------- screen: editor console ---------- */
function todayClosures() {
  const now = new Date();
  return (store.closures || []).filter(function (c) {
    const from = new Date(c.starts_on + "T00:00:00");
    const to = new Date((c.ends_on || c.starts_on) + "T23:59:59");
    return now >= from && now <= to;
  });
}
function confirmedToday(placeId) {
  const now = new Date();
  return (store.dailyStatus || []).find(function (d) {
    return d.placeId === placeId && d.state === "open" && sameDay(new Date(d.confirmed_at), now);
  });
}
function viewEditor() {
  const now = new Date();
  const claimsToday = store.claims.filter(function (c) { return sameDay(new Date(c.at), now); });
  const falseClaims = claimsToday.filter(function (c) { return c.answer === "open"; });
  const closures = todayClosures();

  let html = topBar(L("كونسول المحرر", "Editor console"), L("بيانات · إغلاقات · بلاغات", "data · closures · reports"), "home");
  html += '<section>';

  html += '<div class="card"><div class="note">' + L("كل مكان، وحالته النهاردة. التأكيد بيتكتب بتاريخ ووقت، وده اللي بيخلي التحقق يجاوب «فاتح».",
    "Every place and its state today. A confirmation is written with a date and a time, and it is the only thing that lets the check answer open.") + '</div></div>';

  html += '<h2>' + L("حالة الأماكن النهاردة", "Today's place status") + '</h2>';
  PLACES.forEach(function (p) {
    const closed = closures.find(function (c) { return c.placeId === p.id; });
    const conf = confirmedToday(p.id);
    html += '<div class="card"><div class="row" style="cursor:default;border:0;padding:0"><div class="grow">' +
      '<div class="name">' + esc(pname(p)) + '</div><div class="meta">' + esc(gname(govById(p.gov))) + '</div></div>' +
      (closed ? '<span class="tag red">' + L("مقفول", "closed") + '</span>' :
        conf ? '<span class="tag green">' + L("متأكد فاتح", "confirmed open") + '</span>' :
          '<span class="tag grey">' + L("مفيش تأكيد", "not confirmed") + '</span>') + '</div>';
    html += '<div class="source">' + (conf ? L("تأكيد ", "confirmed ") + new Date(conf.confirmed_at).toLocaleTimeString(store.lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { hour: "2-digit", minute: "2-digit" }) + ' · ' + esc(conf.confirmed_by) : L("مفيش سطر بتاريخ النهاردة", "no row dated today")) + '</div>';
    html += '<div class="btn-row">' +
      (conf ? '' : '<button class="btn small" onclick="confirmOpen(\'' + p.id + '\')">' + L("أكد إنه فاتح النهاردة", "Confirm it is open today") + '</button>') +
      (closed ? '<button class="btn ghost small" onclick="reopen(\'' + closed.id + '\')">' + L("أعد فتحه", "Reopen") + '</button>' :
        '<button class="btn ghost small" onclick="openSheet(\'closureForm\',{placeId:\'' + p.id + '\'})">' + L("سجل إغلاق", "Record a closure") + '</button>') +
      '</div></div>';
  });

  html += '<h2>' + L("إغلاقات النهاردة", "Closures today") + '</h2><div class="card">';
  if (!closures.length) html += '<div class="note">' + L("مفيش إغلاقات مسجلة النهاردة.", "No closures recorded today.") + '</div>';
  closures.forEach(function (c) {
    html += '<div class="row" style="cursor:default"><div class="grow"><div class="name">' + esc(pname(placeById(c.placeId))) +
      ' · ' + esc(reasonName(c.reason)) + '</div>' +
      '<div class="source"><a href="' + c.source_url + '" target="_blank" rel="noopener">' + esc(c.source_url) + '</a> · ' +
      esc(fmtDate(c.recorded_at)) + ' · ' + L("وصلت لـ", "reached ") + num(deviceCount()) + L(" جهاز", " device(s)") + '</div></div>' +
      '<button class="btn ghost small" onclick="reopen(\'' + c.id + '\')">' + L("أعد فتحه", "Reopen") + '</button></div>';
  });
  html += '<div class="source">' + L("الإغلاق بيتسجل مرة واحدة بمصدره، وكل خطة فيها المكان ده بتعرف منه على أول فحص أونلاين.",
    "A closure is recorded once with its source, and every plan holding that place learns about it on its next online check.") + '</div></div>';

  html += '<h2>' + L("بلاغات الإغلاق", "Closure claims") + '</h2><div class="card">' +
    '<div class="hours-row"><span>' + L("بلاغات النهاردة", "Claims today") + '</span><span class="mono">' + num(claimsToday.length) + '</span></div>' +
    '<div class="hours-row"><span>' + L("منها بلاغات غلط (التطبيق قال فاتح)", "of those, false claims (the app answered open)") + '</span><span class="mono">' + num(falseClaims.length) + '</span></div>' +
    '<div class="source">' + L("البلاغ من غير اسم، وبيوصل للمحرر بس، ومش بيتنشر على الخريطة ولا على صفحة المكان.",
      "A claim holds no name, goes to the editor only, and is never shown on the map or on a place page.") + '</div></div>';

  html += '<h2>' + L("العدادات", "Counters") + '</h2><div class="card">' +
    counterRow(L("خطط محفوظة بدون إنترنت", "Saved offline plans"), store.counters.offline) +
    counterRow(L("خطط بديلة اتحققت", "Alternative plans accepted"), store.counters.altAccepted) +
    counterRow(L("خطط بديلة اترفضت", "Alternative plans kept"), store.counters.altKept) +
    counterRow(L("فحوصات «هو فاتح؟»", "Closure checks opened"), store.counters.checks) +
    counterRow(L("بلاغات أسعار", "Price reports"), (store.reports || []).length) +
    counterRow(L("إغلاقات النهاردة", "Closures today"), closures.length) +
    '<div class="source">' + L("العدادات بتتكتب على الجهاز، ومفيش أسماء. النسخة التجريبية مش بتبعت حاجة لسيرفر.",
      "The counters are written on the device and hold no names. The prototype sends nothing to a server.") + '</div></div>';
  html += '</section>';
  return html;
}
function counterRow(label, n) {
  return '<div class="hours-row"><span>' + esc(label) + '</span><span class="mono">' + num(n) + '</span></div>';
}
function deviceCount() { return 1; }
function confirmOpen(placeId) {
  store.dailyStatus = (store.dailyStatus || []).filter(function (d) {
    return !(d.placeId === placeId && sameDay(new Date(d.confirmed_at), new Date()));
  });
  store.dailyStatus.push({
    placeId: placeId, state: "open", confirmed_at: new Date().toISOString(),
    confirmed_by: L("المحرر (نسخة تجريبية)", "editor (prototype)"),
    source_url: srcUrl(placeById(placeId).hoursSource), date: READ_DATE
  });
  saveStore(); render();
}
function reopen(closureId) {
  store.closures = store.closures.filter(function (c) { return c.id !== closureId; });
  saveStore(); render();
}

/* ---------- sheets ---------- */
function openSheet(type, opts) {
  ui.sheet = { type: type, opts: opts || {} };
  renderSheet();
}
function closeSheet() {
  ui.sheet = null;
  renderSheet();
}
function closeSheetOnBackdrop(e) {
  if (e.target && e.target.id === "sheet") closeSheet();
}
function renderSheet() {
  const wrap = document.getElementById("sheet");
  const body = document.getElementById("sheet-body");
  if (!ui.sheet) { wrap.classList.add("hidden"); body.innerHTML = ""; return; }
  wrap.classList.remove("hidden");
  const t = ui.sheet.type, o = ui.sheet.opts || {};
  if (t === "saved") body.innerHTML = sheetSaved();
  else if (t === "phrasebook") body.innerHTML = sheetPhrasebook();
  else if (t === "emergency") body.innerHTML = sheetEmergency();
  else if (t === "governorates") body.innerHTML = sheetGovernorates();
  else if (t === "driver") body.innerHTML = sheetDriver(o.placeId);
  else if (t === "report") body.innerHTML = sheetReport(o.placeId);
  else if (t === "addToPlan") body.innerHTML = sheetAddToPlan(o);
  else if (t === "somethingChanged") body.innerHTML = sheetSomethingChanged(o);
  else if (t === "closureForm") body.innerHTML = sheetClosureForm(o.placeId);
  else body.innerHTML = "";
}

function sheetPhrasebook() {
  let html = '<button class="close" onclick="closeSheet()">×</button><h3>' + L("عبارات", "Phrasebook") + '</h3>' +
    '<div class="note">' + L("نص ثابت، بيشتغل من غير إنترنت.", "Fixed text, works with no connection.") + '</div>';
  PHRASES.forEach(function (p) {
    html += '<div class="card tight"><div class="name">' + esc(p.ar) + '</div>' +
      '<div class="meta">' + esc(p.en) + '</div>' +
      '<div class="source">' + esc(store.lang === "ar" ? p.ctx_ar : p.ctx_en) + '</div></div>';
  });
  return html;
}

function sheetEmergency() {
  let html = '<button class="close" onclick="closeSheet()">×</button><h3>' + L("أرقام الطوارئ", "Emergency numbers") + '</h3>' +
    '<div class="note">' + L("متسجلة مع الخطة عشان تبقى موجودة لما النت يقطع.", "Stored with the plan so they are there when the network is not.") + '</div>';
  EMERGENCY.forEach(function (e) {
    html += '<div class="card tight"><div class="row" style="cursor:default;border:0;padding:0">' +
      '<div class="grow"><div class="name">' + esc(store.lang === "ar" ? e.name_ar : e.name_en) + '</div>' +
      '<div class="source">' + L("المصدر ", "source ") + '<a href="' + srcUrl(e.source) + '" target="_blank" rel="noopener">' +
      esc(srcName(e.source)) + '</a> · ' + fmtDate(e.date) + '</div></div>' +
      '<a class="btn small" href="tel:' + e.number + '">' + e.number + '</a></div></div>';
  });
  html += '<div class="note">' + esc(store.lang === "ar" ? EMERGENCY_MISSING.ar : EMERGENCY_MISSING.en) + '</div>';
  return html;
}

function sheetGovernorates() {
  let html = '<button class="close" onclick="closeSheet()">×</button><h3>' + L("كل المحافظات", "All governorates") + '</h3>' +
    '<div class="note">' + L("القاهرة والجيزة ببيانات كاملة. الباقي سطر واحد، وصفحاتهم الخطوة اللي بعدها.",
      "Cairo and Giza in full detail. The rest are one line each; their pages are next step.") + '</div>';
  GOVERNORATES.forEach(function (g) {
    html += '<div class="card tight"><div class="row" style="cursor:default;border:0;padding:0"><div class="grow">' +
      '<div class="name">' + esc(gname(g)) + (g.coverage === "detailed" ? ' <span class="tag green">' + L("بيانات كاملة", "full detail") + '</span>' : '') + '</div>' +
      '<div class="source">' + esc(store.lang === "ar" ? g.line_ar : g.line_en) + '</div></div></div></div>';
  });
  return html;
}

function sheetDriver(placeId) {
  const p = placeById(placeId);
  const leg = legTo(placeId);
  const f = leg ? fareEstimate(leg.fromId, placeId) : null;
  let html = '<button class="close" onclick="closeSheet()">×</button>' +
    '<h3>' + L("كارت السواق", "Driver card") + '</h3>' +
    '<div class="gate-card mt"><div class="en">' + L("خدني لـ", "TAKE ME TO") + '</div>' +
    '<div class="ar" style="font-size:26px;margin:10px 0">' + esc(p.ar) + '</div>' +
    '<div class="en" style="font-size:16px;color:var(--ink)">' + esc(p.en) + '</div></div>';
  if (f) {
    html += '<div class="card mt"><div class="name">' + L("تقدير الأجرة للمشوار ده", "Fare estimate for this route") + '</div>' +
      '<div class="price mono" dir="ltr">' + num(f.min) + ' – ' + num(f.max) + ' ' + L("ج.م", "EGP") + '</div>' +
      '<div class="source">' + L("من " + pname(placeById(leg.fromId)) + " · ", "from " + pname(placeById(leg.fromId)) + " · ") + num(Math.round(f.km)) + L(" كم", " km") + '</div>' +
      '<div class="source">' + tariffLine() + '</div></div>';
  } else {
    html += '<div class="card mt note">' + L("مفيش مشوار محدد للمكان ده في خطتك، فمفيش تقدير أجرة. ضيفه للخطة والتقدير هيظهر.",
      "This place has no leg in your plan, so there is no fare estimate. Add it to the plan and the estimate appears.") + '</div>';
  }
  html += '<div class="card"><div class="name">' + L("لو السواق طلب أكتر", "If the driver asks for more") + '</div>' +
    '<div class="note">' + L("وريه السعر الرسمي والتاريخ اللي جنبه.", "Show the official price and the date beside it.") + '</div>' +
    '<div class="btn-row"><button class="btn ghost small" onclick="openSheet(\'report\',{placeId:\'' + p.id + '\',kind:\'taxi\'})">' +
    L("بلّغ: طلب أكتر", "Report it: asked to pay more") + '</button></div></div>';
  html += '<div class="note">' + L("الكارت شغال أوفلاين: اسم المكان والأجرة والتاريخ بيتحفظوا مع الخطة.",
    "The card works offline: the place name, the estimate and the date are stored with the saved plan.") + '</div>';
  return html;
}

function sheetReport(placeId, kind) {
  const p = placeById(placeId);
  let html = '<button class="close" onclick="closeSheet()">×</button><h3>' + L("بلاغ عن سعر", "Price report") + '</h3>' +
    '<div class="note">' + esc(pname(p)) + '</div>' +
    '<label>' + L("نوع البلاغ", "Kind of report") + '</label>' +
    '<select id="rep-kind">' +
    '<option value="official">' + L("السعر الرسمي اتغير", "The official price changed") + '</option>' +
    '<option value="more">' + L("حد طلب مني أكتر", "I was asked to pay more") + '</option></select>' +
    '<label>' + L("دفعت كام؟ (ج.م)", "How much did you pay? (EGP)") + '</label>' +
    '<input id="rep-amount" type="number" inputmode="numeric" placeholder="' + L("اختياري", "optional") + '">' +
    '<label>' + L("ملاحظة (اختياري)", "Note (optional)") + '</label>' +
    '<textarea id="rep-note" rows="2"></textarea>' +
    '<div class="btn-row"><button class="btn" onclick="sendReport(\'' + p.id + '\')">' + L("ابعت البلاغ", "Send the report") + '</button></div>' +
    '<div class="note mt">' + L("البلاغ بيوصل للمحرر بس، مش بيتنشر ومش تقييم، ومش بيغير سعر لوحده.",
      "The report goes to the editor only. It is private, not a review, and it changes no price on its own.") + '</div>';
  return html;
}
function sendReport(placeId) {
  const kind = document.getElementById("rep-kind").value;
  const amount = document.getElementById("rep-amount").value;
  const note = document.getElementById("rep-note").value;
  store.reports = store.reports || [];
  store.reports.push({ placeId: placeId, kind: kind, amount: amount ? parseInt(amount, 10) : null, note: note, at: new Date().toISOString(), status: "open" });
  saveStore();
  ui.sheet = null;
  renderSheet();
  alert(L("شكرًا. البلاغ وصل للمحرر، ومش بيتنشر ولا بيغير السعر لوحده.", "Thank you. The report reached the editor. It is not published and changes no price on its own."));
  render();
}

function sheetAddToPlan(opts) {
  const placeId = opts.placeId;
  const p = placeById(placeId);
  let html = '<button class="close" onclick="closeSheet()">×</button><h3>' + L("ضيف للخطة", "Add to plan") + '</h3>' +
    '<div class="note">' + esc(pname(p)) + '</div>' +
    '<label>' + L("أي يوم؟", "Which day?") + '</label><select id="add-day">' +
    store.plan.days.map(function (d, i) {
      return '<option value="' + i + '">' + L("اليوم ", "Day ") + num(i + 1) + ' · ' + esc(fmtDate(planDate(i))) + '</option>';
    }).join("") + '</select>' +
    '<div class="btn-row"><button class="btn" onclick="addToDay(parseInt(document.getElementById(\'add-day\').value,10),\'' + placeId + '\')">' +
    L("ضيفه", "Add") + '</button></div>';
  return html;
}

function sheetClosureForm(placeId) {
  const today = isoDate(new Date());
  let html = '<button class="close" onclick="closeSheet()">×</button><h3>' + L("سجل إغلاق", "Record a closure") + '</h3>' +
    '<label>' + L("المكان", "Place") + '</label><select id="cl-place">' + PLACES.map(function (x) {
      return '<option value="' + x.id + '"' + (x.id === placeId ? " selected" : "") + '>' + esc(pname(x)) + '</option>';
    }).join("") + '</select>' +
    '<label>' + L("السبب", "Reason") + '</label><select id="cl-reason">' +
    '<option value="maintenance">' + L("صيانة", "maintenance") + '</option>' +
    '<option value="holiday">' + L("عطلة رسمية", "public holiday") + '</option>' +
    '<option value="notice">' + L("إشعار رسمي", "official notice") + '</option>' +
    '<option value="other">' + L("سبب تاني", "other") + '</option></select>' +
    '<label>' + L("المصدر (لينك الإشعار الرسمي)", "Source (link to the official notice)") + '</label>' +
    '<input id="cl-source" type="url" placeholder="https://">' +
    '<label>' + L("من تاريخ", "From") + '</label><input id="cl-from" type="date" value="' + today + '">' +
    '<label>' + L("لحد تاريخ (اختياري)", "Until (optional)") + '</label><input id="cl-to" type="date" value="' + today + '">' +
    '<div class="btn-row"><button class="btn" onclick="publishClosure()">' + L("انشر الإغلاق", "Publish closure") + '</button></div>' +
    '<div class="note mt">' + L("الإغلاق مش بيتسجل من غير مصدر وتاريخ. مفيش خطة بتتغير من غير موافقة صاحبها.",
      "A closure cannot be saved without a source and a date. No plan changes without its owner accepting.") + '</div>';
  return html;
}
function publishClosure() {
  const placeId = document.getElementById("cl-place").value;
  const reason = document.getElementById("cl-reason").value;
  const source = document.getElementById("cl-source").value.trim();
  const from = document.getElementById("cl-from").value;
  const to = document.getElementById("cl-to").value || from;
  if (!source || !/^https?:\/\//.test(source)) {
    alert(L("لازم لينك مصدر رسمي (يبدأ بـ http).", "A source link is required (it must start with http)."));
    return;
  }
  store.closures.push({
    id: "cl-" + Date.now(), placeId: placeId, reason: reason, source_url: source,
    starts_on: from, ends_on: to, recorded_at: new Date().toISOString(),
    recorded_by: L("المحرر (نسخة تجريبية)", "editor (prototype)")
  });
  saveStore();
  ui.sheet = null;
  renderSheet();
  render();
}

/* ---------- start ---------- */
/* A link can open one screen directly: #plan, #place/gem, #check/citadel,
   #editor. Useful on a phone and when a judge asks to see one screen again. */
function applyHash() {
  const h = (location.hash || "").replace("#", "");
  if (!h) return;
  const parts = h.split("/");
  if (parts[0] === "plan") ui.view = "plan";
  else if (parts[0] === "place" && placeById(parts[1])) { ui.view = "place"; ui.placeId = parts[1]; }
  else if (parts[0] === "check") { ui.view = "check"; if (placeById(parts[1])) ui.checkPlace = parts[1]; }
  else if (parts[0] === "editor") ui.view = "editor";
}

function init() {
  loadStore();
  applyHash();
  window.addEventListener("hashchange", function () { applyHash(); render(); });
  store.reports = store.reports || [];
  if (!store.plan || !store.plan.days) store.plan = seedPlan();
  render();
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    navigator.serviceWorker.register("sw.js").catch(function () { /* file:// or blocked */ });
  }
}
init();
