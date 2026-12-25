/* مسار — the planning engine.
   The five steps of the design, run on the phone with no network:
   1 keep what is visited fixed, 2 remove what cannot happen, 3 try the orders,
   4 choose on travel + heat + smallest change, 5 return the reason with it. */

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

function toMin(hhmm) {
  const p = hhmm.split(":");
  return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
}
function toHHMM(min) {
  const m = ((min % 1440) + 1440) % 1440;
  return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
}
function placeById(id) { return PLACES.find(function (p) { return p.id === id; }) || null; }
function govById(id) { return GOVERNORATES.find(function (g) { return g.id === id; }) || null; }

/* Season: the ministry publishes winter and summer visiting times, and Ramadan
   is its own row. Ramadan dates are not computed here, so a plan can be
   switched to the Ramadan rows by hand in the editor console. */
function seasonFor(date, ramadanOverride) {
  if (ramadanOverride) return "ramadan";
  const m = date.getMonth() + 1;
  return (m >= 5 && m <= 9) ? "summer" : "winter";
}

function hoursFor(place, date, ramadanOverride) {
  const day = DAY_KEYS[date.getDay()];
  const season = seasonFor(date, ramadanOverride);
  const rows = place.hours.filter(function (h) { return h.days.indexOf(day) !== -1; });
  let row = rows.find(function (h) { return h.season === season; });
  if (!row) row = rows.find(function (h) { return h.season === "all"; });
  if (!row) row = rows[0];
  return row || null;
}

function travelMinutes(a, b) {
  if (a === b) return 0;
  const row = TRAVEL.find(function (t) {
    return (t[0] === a && t[1] === b) || (t[0] === b && t[1] === a);
  });
  return row ? row[2] : 30;
}

/* Minutes of an outdoor visit that fall inside the hot window 11:00-16:00. */
const HOT_FROM = 11 * 60;
const HOT_TO = 16 * 60;
function heatMinutes(place, start, end) {
  if (place.indoor) return 0;
  const a = Math.max(start, HOT_FROM);
  const b = Math.min(end, HOT_TO);
  return Math.max(0, b - a);
}

/* Build a day from an order of place ids.
   ctx = { date, startMin, closureIds:Set, ramadan, visited:Set } */
function buildDay(order, ctx) {
  const items = [];
  const dropped = [];
  let cursor = ctx.startMin;
  let travelTotal = 0;
  let heatTotal = 0;
  let prev = null;

  order.forEach(function (id) {
    const place = placeById(id);
    if (!place) return;
    const h = hoursFor(place, ctx.date, ctx.ramadan);
    if (ctx.closureIds && ctx.closureIds.has(id)) {
      dropped.push({ placeId: id, reason: "closure" });
      return;
    }
    if (!h) {
      dropped.push({ placeId: id, reason: "no-hours" });
      return;
    }
    const leg = prev ? travelMinutes(prev, id) : 0;
    const arrive = cursor + leg;
    const lastEntry = toMin(h.lastEntry);
    if (arrive > lastEntry) {
      dropped.push({ placeId: id, reason: "last-entry", arrive: arrive, lastEntry: lastEntry });
      return;
    }
    const start = Math.max(arrive, toMin(h.open));
    const end = Math.min(start + place.visitMin, toMin(h.close));
    travelTotal += leg;
    heatTotal += heatMinutes(place, start, end);
    items.push({ placeId: id, start: start, end: end, leg: leg, lastEntry: lastEntry, hours: h });
    cursor = end;
    prev = id;
  });

  return { items: items, dropped: dropped, travelMin: travelTotal, heatMin: heatTotal };
}

function scoreDay(day, originalOrder, weights) {
  const moved = day.items.filter(function (it, i) {
    return originalOrder[i] !== it.placeId;
  }).length;
  const travel = day.travelMin;
  const heat = day.heatMin / 60;
  return {
    total: travel * weights.travel + heat * weights.heat + moved * weights.change,
    travel: travel, heat: heat, moved: moved
  };
}

function permutations(arr) {
  if (arr.length <= 1) return [arr.slice()];
  const out = [];
  arr.forEach(function (v, i) {
    const rest = arr.slice(0, i).concat(arr.slice(i + 1));
    permutations(rest).forEach(function (p) { out.push([v].concat(p)); });
  });
  return out;
}

/* Step 3 and 4: try the orders and keep the best one.
   Visited places are fixed at the front, in the order they were visited. */
function bestOrder(ids, ctx, originalOrder, weights) {
  const fixed = ids.filter(function (id) { return ctx.visited && ctx.visited.has(id); });
  const free = ids.filter(function (id) { return !(ctx.visited && ctx.visited.has(id)); });

  const startCtx = Object.assign({}, ctx);
  if (fixed.length) {
    const visitedDay = buildDay(fixed, ctx);
    const last = visitedDay.items[visitedDay.items.length - 1];
    if (last) startCtx.startMin = last.end;
  }

  const maxFree = 7; /* 7! = 5040 orders, still instant on a phone */
  const candidates = free.length > maxFree ? [free.slice()] : permutations(free);

  let best = null;
  candidates.forEach(function (perm) {
    const order = fixed.concat(perm);
    const day = buildDay(order, startCtx);
    if (day.items.length < order.length) return;
    const s = scoreDay(day, originalOrder, weights);
    if (!best || s.total < best.score.total) best = { order: order, day: day, score: s };
  });

  if (!best) {
    candidates.forEach(function (perm) {
      const order = fixed.concat(perm);
      const day = buildDay(order, startCtx);
      const s = scoreDay(day, originalOrder, weights);
      const penalty = (order.length - day.items.length) * 1000;
      if (!best || s.total + penalty < best.score.total) best = { order: order, day: day, score: s, penalty: penalty };
    });
  }
  return best;
}

/* Step 5: the reasons, from the facts the algorithm actually used. */
function explainChanges(before, after, ctx, extra) {
  const facts = { closed: [], late: [], heat: [], orderChanged: false };
  const beforeIds = before.items.map(function (i) { return i.placeId; });
  const afterIds = after.items.map(function (i) { return i.placeId; });

  beforeIds.forEach(function (id) {
    if (afterIds.indexOf(id) === -1) {
      const drop = after.dropped.find(function (d) { return d.placeId === id; });
      if (drop && drop.reason === "closure") {
        const c = (ctx.closures || []).find(function (x) { return x.placeId === id; });
        facts.closed.push({ placeId: id, closure: c || (extra && extra.closure) || null });
      } else if (drop && drop.reason === "last-entry") {
        facts.late.push({ placeId: id, arrive: drop.arrive, lastEntry: drop.lastEntry });
      } else {
        facts.late.push({ placeId: id, arrive: null, lastEntry: null });
      }
    }
  });

  after.items.forEach(function (it) {
    const old = before.items.find(function (b) { return b.placeId === it.placeId; });
    if (!old) return;
    const place = placeById(it.placeId);
    if (!place || place.indoor) return;
    const was = heatMinutes(place, old.start, old.end);
    const now = heatMinutes(place, it.start, it.end);
    if (now < was) facts.heat.push({ placeId: it.placeId, from: old.start, to: it.start, savedMin: was - now });
  });

  facts.orderChanged = beforeIds.join(",") !== afterIds.join(",");
  return facts;
}

/* The alternative plan for one of the four reasons.
   change = { type: "closed"|"late"|"tired"|"hot", placeId, minutes } */
function replan(dayItems, change, ctx) {
  const originalOrder = dayItems.map(function (it) { return it.placeId; });
  const before = buildDay(originalOrder, ctx);
  const weights = { travel: 1, heat: 10, change: 15 };
  const ctx2 = Object.assign({}, ctx);
  const extra = {};

  if (change.type === "closed" && change.placeId) {
    ctx2.closureIds = new Set(ctx.closureIds || []);
    ctx2.closureIds.add(change.placeId);
    extra.closure = { placeId: change.placeId, reason: change.reason || "visitor", source_url: null, recorded_at: new Date().toISOString() };
  }
  if (change.type === "late" && change.minutes) {
    ctx2.startMin = ctx.startMin + change.minutes;
  }
  if (change.type === "hot") {
    weights.heat = 45;
  }
  if (change.type === "tired" && change.placeId) {
    ctx2.closureIds = new Set(ctx.closureIds || []);
    ctx2.closureIds.add(change.placeId);
    extra.tired = true;
  }

  const best = bestOrder(originalOrder.slice(), ctx2, originalOrder, weights);
  const after = best.day;
  const facts = explainChanges(before, after, ctx2, extra);
  if (change.type === "late") facts.lateMinutes = change.minutes;
  if (change.type === "hot") facts.hotDay = true;
  if (change.type === "tired" && change.placeId) facts.tiredPlace = change.placeId;

  /* a lesser-known place from the same area, offered for an empty slot */
  const afterIds = after.items.map(function (i) { return i.placeId; });
  const removedIds = before.items.map(function (i) { return i.placeId; })
    .filter(function (id) { return afterIds.indexOf(id) === -1; });
  let suggestion = null;
  removedIds.forEach(function (gone) {
    if (suggestion) return;
    const near = PLACES.filter(function (p) { return p.lesserKnown && afterIds.indexOf(p.id) === -1; })
      .map(function (p) { return { place: p, minutes: travelMinutes(gone, p.id) }; })
      .sort(function (a, b) { return a.minutes - b.minutes; });
    for (let i = 0; i < near.length && !suggestion; i++) {
      const cand = near[i];
      const trial = bestOrder(afterIds.concat([cand.place.id]), ctx2, originalOrder, weights);
      const fits = trial.day.items.some(function (it) { return it.placeId === cand.place.id; });
      if (fits) suggestion = { placeId: cand.place.id, minutes: cand.minutes };
    }
  });

  return { before: before, after: after, facts: facts, suggestion: suggestion, change: change };
}

/* The closure check: three answers, in the order the design fixes. */
function closureCheck(placeId, now, store) {
  const place = placeById(placeId);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const closure = (store.closures || []).find(function (c) {
    if (c.placeId !== placeId) return false;
    const from = new Date(c.starts_on + "T00:00:00");
    const to = new Date((c.ends_on || c.starts_on) + "T23:59:59");
    return now >= from && now <= to;
  });
  if (closure) return { state: "closed", reason: "closure", closure: closure };

  const h = hoursFor(place, now, store.ramadan);
  if (!h) return { state: "closed", reason: "no-hours" };
  if (nowMin < toMin(h.open)) {
    return { state: "closed", reason: "before-open", opens: h.open, hours: h };
  }
  if (nowMin >= toMin(h.lastEntry)) {
    return { state: "closed", reason: "past-last-entry", lastEntry: h.lastEntry, opens: h.open, hours: h };
  }
  const status = (store.dailyStatus || []).find(function (d) {
    return d.placeId === placeId && d.state === "open" && sameDay(new Date(d.confirmed_at), now);
  });
  if (status) return { state: "open", status: status, hours: h };
  return { state: "unsure", hours: h };
}

function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function priceFor(place, visitorType) {
  let row = place.prices.find(function (p) { return p.type === visitorType; });
  if (!row) row = place.prices.find(function (p) { return p.type === "egyptian"; });
  return row ? row.amount : null;
}

function dayCost(ids, visitorType) {
  return ids.reduce(function (sum, id) {
    const p = placeById(id);
    return sum + (p ? priceFor(p, visitorType) : 0);
  }, 0);
}

function costByType(ids) {
  return {
    egyptian: dayCost(ids, "egyptian"),
    foreign: dayCost(ids, "foreign"),
    student: dayCost(ids, "student")
  };
}
