# مسار — Masar (prototype)

A static web app for the Smart Tourism & Cultural Heritage Hackathon 2027, track:
Smart Travel Applications. Built from the paper design v3.3 (25 December 2026).

It plans and informs a trip in Egypt: opening hours with last entry, ticket prices for
Egyptian, foreign and student visitors, a day-by-day plan with its cost, a re-planning
engine that runs on the phone, and a closure check for the moment someone at a gate
says the place is shut.

No build step, no backend, no framework. Plain HTML, CSS and JavaScript.

---

## How to run it

**On a computer, fastest way:** open `index.html` in Chrome. Everything works except the
service worker (browsers block it on `file://`), and nothing else needs it.

**On a phone, over the local network:**

```
cd masar
python3 -m http.server 8000
```

Then open `http://<your-computer-ip>:8000` on the phone (same Wi-Fi). This way the
service worker installs, so the app also opens with the connection off.

**On GitHub Pages:** create a repository, upload the contents of this folder to the root
(the folder itself, not a parent folder), then Settings → Pages → Source: *Deploy from a
branch* → `main` / `/ (root)`. The app is at `https://<user>.github.io/<repo>/`. All paths
are relative, so it works from a subfolder.

**Direct links to one screen** (useful in front of a judge): `#plan`, `#place/gem`,
`#check/citadel`, `#editor`.

There is no account screen: accounts and sync are switched off in the demo, as the design
says. The app opens straight into the guest flow, in Arabic, with an English toggle.

---

## The six screens

| # | Screen | Where it is |
|---|--------|-------------|
| 1 | **Home** — language toggle, search, sections, the closure button as the first action | first screen |
| 2 | **Place page** — hours with last entry, three prices with source and date, how to get there, guide text, phrasebook, price report, driver card, closure check line | tap any place |
| 3 | **Plan** — day by day with times, day cost by visitor type, budget left, “something changed?” | tab 2 |
| 4 | **Closure check** — the three answers in the fixed order, each with its wording and source line, plus the Arabic card for the gate | tab 3 |
| 5 | **Alternative plan** — what changed, why (in the visitor's language), proposed order, accept or keep | after “something changed?” |
| 6 | **Editor console** — daily status list, confirm it is open today, record a closure with a source, false-closure claims count, the six counters | tab 4 |

Sheets on top of them: saved plan (offline), phrasebook, emergency numbers, all
governorates, driver card, price report, add to plan, record a closure.

### A 90-second demo that shows the promises

1. Home → **هو فاتح؟** → pick the Citadel → it says closed now, opens 08:00, with the source.
   That is the hours check, not a closure: no closure is recorded.
2. **Editor** → **أكد إنه فاتح النهاردة** on the Citadel → back to **هو فاتح؟** → green,
   “no closure is recorded”, with the time of the confirmation. This is the only way to green.
3. **Editor** → **سجل إغلاق** on the Grand Egyptian Museum, reason maintenance, paste a
   source link → publish. Go to **Plan**, day 1: the museum is out of the day with a warning.
4. **Plan** → **حاجة اتغيرت؟** → *a place is closed* → the alternative plan names the
   closure, writes the reason, offers a lesser-known place nearby, and says three times that
   nothing has moved. Accept, and the order changes; keep, and it does not.
5. **Plan** → **حاجة اتغيرت؟** → *it is too hot* on day 2: the Citadel moves from 12:30 to
   09:00 because the heat score rises. That is the engine, on the device.
6. **Plan** → **احفظ الخطة بدون إنترنت** → turn the phone's connection off → the saved plan
   still opens with its written directions, the emergency numbers and the driver card.

---

## What is real

- **Eight places**, Cairo and Giza only, each with hours per day, last entry, three ticket
  prices, coordinates, visit duration, indoor or outdoor, a lesser-known flag, how to get
  there, a best-time note and guide text in Arabic and English. Sources and the date they
  were read are on the place page and listed at the bottom of this file.
- **The planning engine** (five steps of section 8 of the design): visited places fixed,
  closed and unreachable places removed, the orders tried, scored on travel time + heat
  exposure + smallest change, and returned with the facts that explain it. It runs entirely
  in the browser with no network. Five places give 120 orders; the code caps at 7 places
  (5,040 orders) and still runs in milliseconds.
- **The 28 travel-time pairs** between the eight places (8 × 7 ÷ 2 = 28), as a fixed table.
  They are the app's own approximations, labelled *approximate* everywhere they appear.
- **The closure check**, in the order the design fixes: recorded closure → outside hours or
  past last entry → a confirmation dated today → otherwise not sure. Green needs a
  `dailyStatus` row dated today and no closure. The strongest sentence the app can print is
  “no closure is recorded”.
- **The editor records**: closures (reason + source URL + dates), same-day confirmations
  (place, state, time, editor, source), closure claims (no name), price reports.
- **Offline**: the saved plan is a snapshot in `localStorage` with the written directions
  for every leg, the emergency numbers, the driver card and the closure check. A service
  worker caches the app's own files when it is served over http.
- **The counters** of section 12: saved offline plans, alternative plans accepted and kept,
  closure checks, price reports, closures today. They are written on the device and sent
  nowhere.
- **Bilingual**: Arabic RTL by default, English on one tap, every screen and every place.

## What is a placeholder, and what is not built

- **Photos**: none. The place page shows a labelled placeholder box where the photos go.
  The design has photos in the record; the prototype has no image files.
- **The map**: not built. The design's demo list of six screens does not include it.
- **Accounts and sync**: not built (switched off in the demo, as the design says).
- **Hotels, restaurants and cafés, a separate museums list, other governorate pages**: not
  built. The governorate list carries all 27 governorates with a one-line record, and the
  others are marked next step.
- **The AI text review queue and the ministry view of claims**: not built. The editor
  console shows the claims count only.
- **The fare band is an estimate, not a published fare.** No official published fare exists
  for these hops, so the app applies the Cairo white-taxi meter tariff (17 EGP to open,
  first km included, then 4.5 EGP a km, from 10 December 2026) to the distance between two
  places, multiplied by 1.3 for the road. The basis and the date are printed next to every
  estimate. Where a place has no leg in the plan, the app says so instead of showing a number.
- **Last entry** is marked *estimate* on three places (Giza plateau, Baron Empain Palace,
  Al-Mu'izz Street) because the official page publishes opening hours but not the last entry.
- **Hospital and pharmacy numbers** for Cairo and Giza are not recorded. The emergency sheet
  says so and lists only the numbers confirmed from an official source.
- **The guide text** was written for this build and is stored per place and language. It is
  not generated at runtime, and nothing on the screen claims it was.
- **There is no backend.** The editor console writes to this device's `localStorage`, so a
  closure does not reach anyone else's phone. In the design it travels on the next online
  check; here the two sides are the same device, which is enough for the demo and is said
  plainly in the editor console.

## Rules the app keeps

- No statistic anywhere. No number of visitors, no percentages, no growth figures.
- Nothing says the app is the first of its kind.
- Every price and opening time carries its source and the date it was read.
- No price or closure exists without a source: the closure form refuses to publish without a
  source URL.
- Nothing calls a person a tout, a scammer or a thief. Claims are private and never public.
- Nothing is paid or booked inside the app; booking is a link out.
- Ramadan hours are their own rows, never a closure.

## The files

```
index.html            the one page
css/app.css           the teal-and-amber style, mobile first
js/data.js            the eight places, 27 governorates, 28 travel pairs, phrases,
                      emergency numbers, sources, the meter tariff
js/engine.js          the planning engine, the re-planning, the closure check
js/app.js             the screens, the sheets, localStorage
sw.js                 service worker, caches the app's own files
manifest.webmanifest  so it can be added to a phone home screen
```

The code is deliberately plain: one function per screen, one function per button, no
framework, no bundler. Every place and price is a record you can point at during the demo.

## Sources, read on 25 December 2026

| What | Source |
|------|--------|
| Ticket prices for the archaeological sites and museums (Citadel, Baron Empain, Al-Mu'izz Street, Egyptian Museum, Museum of Islamic Art, Coptic Museum, Giza Necropolis) | Ministry of Tourism and Antiquities price sheet — https://www.mota.gov.eg/media/3ptichok/ticket-english-1.pdf |
| Egyptian Museum hours, prices, last ticket | https://egymonuments.gov.eg/museums/egyptian-museum/ |
| Coptic Museum hours, prices, last ticket | https://egymonuments.gov.eg/museums/the-coptic-museum/ |
| Museum of Islamic Art hours, prices, last ticket | https://egymonuments.gov.eg/museums/museum-of-islamic-art/ |
| Baron Empain Palace | https://egymonuments.gov.eg/monuments/baron-empain-palace/ |
| Citadel winter / summer / Ramadan hours and last entry | https://www.egymonuments.com/locations/details/SalahElDin |
| Grand Egyptian Museum hours and last entry | https://tickets.gem.eg/ |
| Grand Egyptian Museum prices from 1 November 2026 (220 / 1,830 / 110 EGP) | Ahram Online, 17 October 2026 — https://english.ahram.org.eg/UI/Front/Inner.aspx?NewsContentID=580158 |
| Cairo white-taxi meter tariff from 10 December 2026 (17 EGP + 4.5 EGP/km) | Youm7, 10 December 2026 — https://www.youm7.com/story/2026/12/10/7650097 |
| Earlier taxi tariff sheet (15 EGP + 4 EGP/km, 12 March 2026), kept for reference | https://www.cairo.gov.eg/media/i0dhrtqy/taxiiii.pdf |
| Tourist police 126, ambulance 123, tourism authority 19654 | Egyptian Tourism Authority — https://www.experienceegypt.eg/en/usefulinfo |
| Hotline 19654 | https://egymonuments.gov.eg/en/news/hot-line-service-19654 |
| Police 122 | https://www.gov.uk/foreign-travel-advice/egypt/getting-help |

The GEM's own ticketing site does not publish a price list in its page text, so its three
prices are stored from the museum board's announced increase (state press, dated) and the
row is marked *announced* rather than *official* on the place page. The official ticketing
page is linked from the booking section.
