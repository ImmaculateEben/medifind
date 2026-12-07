# MediFind

**Find your medicine before you leave home.**

All over Nigeria, a patient with a prescription often walks from pharmacy to pharmacy asking
"do you have this?", and many come back empty-handed. MediFind shows which nearby pharmacy
has the medicine in stock and what it costs. The patient can then reserve it and collect it
with a pickup code. It is for patients and pharmacies anywhere in Nigeria.

Capstone project: TechCrush Cohort 9, Group 3.

## Who it is for

- **Patients** search for a medicine, compare pharmacies, and reserve it for pickup.
- **Pharmacies** keep their stock and prices up to date and answer reservations.
- **The MediFind team** checks every pharmacy's PCN licence and manages the medicine list.

## What it does

**For patients**
- Search for a medicine by name. Results show the pharmacies that have it, with the price,
  the distance, whether they are open now, and a map.
- Reserve packs at one pharmacy. Once the pharmacy confirms, the patient gets a pickup code,
  and the medicine is held for **3 hours**.
- Prescription medicines need a photo of the prescription.
- Medicine out of stock everywhere? Ask to be told when it is back.
- See all reservations and their status in one place.

**For pharmacies**
- Register with a PCN licence. A MediFind admin checks it before patients can see the pharmacy.
- Approve or decline reservations, check pickup codes, and mark medicines as collected.
- Update prices and stock one by one, or upload the whole list as a CSV file.
- Tell waiting patients when a medicine is back in stock.
- See what patients nearby searched for and could not find.
- Pause reservations when the pharmacy is too busy.

**For the MediFind team (admin)**
- Verify pharmacy licences: approve, ask for more information, or reject.
- Manage the medicine catalogue, the one shared list every pharmacy uses.
- Follow the numbers against the project goals, and deal with flagged pharmacies, reviews and patients.

**One rule always applies:** MediFind never suggests a different medicine. It only shows
where the medicine the patient asked for is available.

## How it is built

| Part | Built with |
|---|---|
| Web frontend (this repository) | HTML, Tailwind CSS and plain JavaScript; no build step, nothing to install |
| Backend API | Node.js + Express (built by the backend team) |
| Maps | Pictures of OpenStreetMap data, plus Google Maps for directions |

**Status:** every frontend page is built and works with sample data saved in the browser.
The next step is to connect the pages to the backend API.

## How to run it

1. Open this folder in VS Code.
2. Install the **Live Server** extension (by Ritwick Dey), if you don't have it yet.
3. Right-click `index.html` and choose **Open with Live Server**.

You can also double-click `index.html` to open it in a browser.
You need internet the first time, because Tailwind, the icons and the font load from the web.

## Pages

| Page | What it does |
|---|---|
| `index.html` | Landing page |
| `login.html`, `signup.html`, `verify.html` | Log in, sign up, phone code check |
| `home.html` | Patient home: search box, active reservation, stock alerts |
| `results.html` | Search results: pharmacies that have the medicine, filters, map |
| `pharmacy.html` | One pharmacy: map, directions, call, everything in stock |
| `reserve.html` | Reserve form: how many packs, name, phone, prescription photo |
| `reservation.html` | One reservation: pickup code and status |
| `my-reservations.html` | All reservations and stock alerts |

**Pharmacy portal** (for pharmacy staff, logged in as GreenCare Pharmacy):

| Page | What it does |
|---|---|
| `pharmacy-signup.html` | A new pharmacy registers (PCN licence); an admin verifies it |
| `portal-dashboard.html` | Today at a glance: requests to answer, pickups, low stock, waiting patients |
| `portal-queue.html` | Reservations: approve or decline requests, check pickup codes, mark as collected |
| `portal-stock.html` | Change prices and packs, add medicines, notify waiting patients |
| `portal-import.html` | Upload the whole stock list as a CSV file |
| `portal-insights.html` | What patients nearby searched for and could not find |

The portal pages use `js/portal-layout.js` for the green sidebar (computers) and the tab bar (phones).

**Admin** (for the MediFind team; open from "MediFind team? Admin sign-in" on `login.html`):

| Page | What it does |
|---|---|
| `admin-verify.html` | Check each new pharmacy's PCN licence, then verify, ask for more information, or reject |
| `admin-catalogue.html` | The medicine list patients search; add the medicines pharmacies asked for |
| `admin-analytics.html` | Platform numbers against the PRD goals, plus **Moderation & flags** (`#moderation`) |

The admin pages use `js/admin-layout.js` for the dark sidebar (computers) and the top bar (phones).

Pages pass information to each other in the address bar, for example
`results.html?q=coartem` or `reserve.html?pharmacy=1&medicine=3`.
Each page reads it with `new URLSearchParams(window.location.search)`.

## Folders

```
css/style.css        the few styles Tailwind can't do
js/tailwind-config.js our colours and font, used by Tailwind
js/data.js           sample data + helper functions used by every page
js/layout.js         header and phone tab bar (same on every patient page)
js/portal-layout.js  sidebar and phone tab bar (same on every pharmacy portal page)
js/portal-waiting.js the "N patients waiting" notice (used by portal stock and import)
js/admin-layout.js   dark sidebar and phone top bar (same on every admin page)
js/auth.js           the code for login.html, signup.html and verify.html (shared)
js/<page>.js         the code for one page (home.js is for home.html, etc.)
images/              logo and photos
images/maps/         map pictures (from OpenStreetMap)
files/sample-stock.csv  an example stock file to try on portal-import.html
```

## Where the data comes from (for now)

The backend (Node.js + Express + PostgreSQL) is not ready yet, so:

- **Medicines, pharmacies and stock** are lists at the top of `js/data.js`.
- **Things the patient creates** (reservations, alerts, recent searches, their account)
  are saved in the browser with `localStorage`, so they are still there after a refresh.

The sample reservations run on real time: the "waiting" one expires 30 minutes after
your first visit, and the "ready for pickup" one after 3 hours.
**Before a demo, start fresh** by adding `?reset` to any address, for example:

```
home.html?reset
```

(That runs `localStorage.clear()`, which you can also type in the browser console.)

On `reservation.html` there is a grey **Demo only** box. Its buttons play the pharmacy's part
(confirm, decline, mark as collected), so you can show every status of a reservation.
Remove it once the backend and the pharmacy portal can do this for real.

## Demo: patient and pharmacy together

Patients and the pharmacy share the same saved lists, so you can show the whole story
in one browser (two tabs work well):

1. Open `home.html?reset` to start fresh.
2. **Patient:** search "Paracetamol", choose **GreenCare Pharmacy**, reserve 2 packs.
   The reservation page says "Waiting for pharmacy".
3. **Pharmacy:** open `portal-dashboard.html`. The request is under "Needs your reply".
   Tap **Review**, then **Approve and hold for 3 hours**.
4. **Patient:** refresh the reservation page. It now shows the pickup code.
5. **Pharmacy:** in Reservations, open **Ready for pickup**, type the code in
   "Check a pickup code", then tap **Patient collected and paid**. The stock goes down by 2.
6. **Back in stock:** the patient is waiting for Insulin glargine. In **Stock**, give Insulin
   some packs and save, then tap **Notify waiting patients**. The patient's home page now says
   "Insulin glargine is back" with a Reserve button.
7. Switch **Accepting reservations** off on the dashboard: patients now see
   "Reservations paused" for GreenCare.

## Demo: pharmacy and admin together

1. **New pharmacy:** fill in `pharmacy-signup.html` and submit it.
2. **Admin:** open `admin-verify.html`. The new pharmacy is last under "Waiting for a check"
   (the oldest waits at the top). Open it, tick the four checks, then **Approve and verify**.
   Or tap **Ask for more information**, write what to fix, and send it.
3. **New pharmacy:** refresh `pharmacy-signup.html`. It shows the admin's decision (and the note).
   After a request for more information, tap **Add the missing information** (after a rejection:
   **Correct my details and send again**), change the details, then **Submit for verification**.
   The application goes back to the admin's queue, marked "Resubmitted after info request".
4. **Medicine catalogue:** on `portal-stock.html` a pharmacy types a medicine that is not in the
   list and taps **Ask the MediFind team**. On `admin-catalogue.html` the admin taps **Review**
   next to the request, fills in the rest, then **Add to catalogue**. Patients can now search for it.

## When the backend is ready

Most of the change is in `js/data.js` (and `js/auth.js`): each helper becomes a call to the API.
For example `findStock(medicineId)` becomes a `fetch('/api/stock?medicine=' + medicineId)`.

One thing to know: `fetch()` does not give the answer straight away. The data arrives a moment
later, so a page cannot simply write `const results = findStock(1);` any more. Each page will
need a small change to wait for the data first, for example:

```js
findStock(1).then(function (results) {
  // draw the page with results here
});
```

The page names, the HTML and the drawing code stay the same.

**Typed text:** for now, medicine names can only come from the admin catalogue form, and that form
refuses `<`, `>` and `"`. That is why most pages can put medicine names straight into the HTML.
Text that people type elsewhere (names, notes, reasons) goes through `safeText()`.
The API must check names the same way, because the frontend will then trust whatever the API sends.

## Maps

The sample pharmacies are in Makurdi, so the maps are pictures of real OpenStreetMap data
for Makurdi, not a live map. Once there are real pharmacies all over Nigeria, this becomes a live map.
Pins are placed with percentages (`mapX`, `mapY` in `data.js`), so they stay
in the right place when the picture shrinks on a phone.
The **Directions** button opens Google Maps with the pharmacy's real position (`lat`, `lng`).

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
The credit label on every map must stay.
