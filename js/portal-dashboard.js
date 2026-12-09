// ============================================================
// Pharmacy portal: dashboard (portal-dashboard.html)
// A quick look at today: requests to answer, pickups, low stock
// and what patients nearby are looking for.
// ============================================================

const pharmacy = getPharmacy(portalUser.pharmacyId);


// ---------- Greeting and date ----------

function showGreeting() {
  document.getElementById('greeting').textContent = greetingWord() + ', ' + portalUser.name;
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  document.getElementById('today').textContent = today + ' · ' + pharmacy.name;
}


// ---------- "Accepting reservations" switch ----------
// When it is off, patients see "Reservations paused" and cannot reserve here.

function showAcceptingButton() {
  const button = document.getElementById('accepting-button');
  if (isAccepting(pharmacy.id)) {
    button.innerHTML = `
      <span class="w-10 h-6 rounded-full bg-brand-light flex items-center justify-end px-1"><span class="w-4 h-4 rounded-full bg-white"></span></span>
      Accepting reservations
    `;
  } else {
    button.innerHTML = `
      <span class="w-10 h-6 rounded-full bg-gray-300 flex items-center justify-start px-1"><span class="w-4 h-4 rounded-full bg-white"></span></span>
      Reservations paused
    `;
  }
}

document.getElementById('accepting-button').addEventListener('click', function () {
  setAccepting(pharmacy.id, !isAccepting(pharmacy.id));
  showAcceptingButton();
});


// ---------- The four numbers at the top ----------

function makeStatCard(title, number, detail, style) {
  return `
    <div class="bg-white border ${style} rounded-2xl p-4 md:p-5">
      <p class="text-sm font-semibold">${title}</p>
      <p class="text-3xl md:text-4xl font-extrabold mt-2">${number}</p>
      <p class="text-xs md:text-sm text-muted mt-2">${detail}</p>
    </div>
  `;
}

function showStats() {
  const waiting = pharmacyReservations(pharmacy.id, 'pending');
  const ready = pharmacyReservations(pharmacy.id, 'confirmed');
  const collected = pharmacyReservations(pharmacy.id, 'collected');

  // 1. Waiting for a reply. The list is oldest first, so waiting[0] has waited longest.
  let waitingDetail = 'Nothing waiting right now';
  let waitingStyle = 'border-line';
  if (waiting.length > 0) {
    const minutes = Math.floor((Date.now() - waiting[0].createdAt) / ONE_MINUTE);
    waitingDetail = 'Oldest: ' + minutes + ' min ago';
    waitingStyle = 'border-orange-300';
  }

  // 2. Ready for pickup: when do the 3-hour holds end?
  let readyDetail = 'No packs on hold';
  if (ready.length > 0) {
    let first = ready[0].confirmedAt + HOLD_TIME;
    let last = first;
    for (const reservation of ready) {
      const ends = reservation.confirmedAt + HOLD_TIME;
      first = Math.min(first, ends);
      last = Math.max(last, ends);
    }
    readyDetail = 'Holds end between ' + formatTime(first) + ' and ' + formatTime(last);
  }

  // 3. Collected today, and the money paid at the counter.
  let collectedToday = 0;
  let paidToday = 0;
  for (const reservation of collected) {
    const when = reservation.collectedAt || reservation.createdAt;
    if (isToday(when)) {
      collectedToday = collectedToday + 1;
      paidToday = paidToday + reservation.price * reservation.quantity;
    }
  }

  document.getElementById('stats').innerHTML =
    makeStatCard('Waiting for your reply', `<span class="text-orange-800">${waiting.length}</span>`, waitingDetail, waitingStyle) +
    makeStatCard('Ready for pickup', ready.length, readyDetail, 'border-line') +
    makeStatCard('Collected today', collectedToday, formatNaira(paidToday) + ' paid at the counter', 'border-line') +
    makeStatCard('Pickup rate · 30 days', `<span class="text-brand-light">${portalStats.pickupRate}%</span>`, 'Goal ' + portalStats.pickupGoal + '%', 'border-line');
}


// ---------- Requests that need a reply ----------

function showRequests() {
  const waiting = pharmacyReservations(pharmacy.id, 'pending');
  const box = document.getElementById('requests');

  if (waiting.length === 0) {
    box.innerHTML = `<p class="text-sm text-muted bg-portal rounded-xl p-4">No requests waiting. New ones will show up here.</p>`;
    return;
  }

  let html = '';
  for (const reservation of waiting) {
    const medicine = getMedicine(reservation.medicineId);
    const left = minutesLeft(reservation.createdAt + CONFIRM_TIME);

    // Orange when time is running out.
    let timeStyle = 'bg-mint text-brand';
    if (left < 15) {
      timeStyle = 'bg-orange-50 text-orange-800';
    }

    let rxText = 'No prescription needed';
    if (medicine.needsPrescription) {
      rxText = 'Prescription attached';
    }

    html += `
      <div class="border border-line rounded-xl p-3 flex flex-wrap sm:flex-nowrap items-center gap-3">
        <span class="w-16 shrink-0 rounded-lg py-2 text-center ${timeStyle}">
          <span class="block text-lg font-bold leading-none">${left}</span>
          <span class="block text-xs font-semibold">min left</span>
        </span>
        <span class="flex-1 min-w-0">
          <span class="block font-bold">${medicine.name} × ${reservation.quantity}</span>
          <span class="block text-sm text-muted">${safeText(reservation.name)} · ${rxText}</span>
        </span>
        <!-- On phones the button goes under the text, full width -->
        <a href="portal-queue.html?code=${reservation.code}" class="w-full sm:w-auto h-11 px-4 rounded-xl bg-brand text-white font-bold flex items-center justify-center">Review</a>
      </div>
    `;
  }
  box.innerHTML = html;
}


// ---------- Low stock ----------

function showLowStock() {
  // Everything below 5 packs, the emptiest first.
  const low = [];
  for (const item of stockAtPharmacy(pharmacy.id)) {
    if (item.packs < LOW_STOCK) {
      low.push(item);
    }
  }
  low.sort(function (a, b) {
    return a.packs - b.packs;
  });

  if (low.length === 0) {
    document.getElementById('low-stock').innerHTML = `<p class="text-sm text-muted py-3">Everything has 5 packs or more.</p>`;
    return;
  }

  let html = '';
  for (const item of low) {
    let badge = `<span class="text-xs font-bold px-2 py-1 rounded bg-orange-50 text-orange-800">${item.packs} left</span>`;
    if (item.packs === 0) {
      badge = `<span class="text-xs font-bold px-2 py-1 rounded bg-red-50 text-red-700">Out</span>`;
    }
    html += `
      <div class="flex items-center justify-between gap-3 py-3 border-b border-line last:border-b-0">
        <span class="font-semibold">${item.medicine.name}</span>
        <span class="flex items-center gap-3 shrink-0">
          ${badge}
          <a href="portal-stock.html?medicine=${item.medicine.id}" class="h-11 flex items-center text-sm text-brand font-semibold underline">Update</a>
        </span>
      </div>
    `;
  }
  document.getElementById('low-stock').innerHTML = html;
}


// ---------- Waiting patients and unmet demand ----------

// A medicine this pharmacy has in stock again, while patients are still waiting for it.
// Returns the demand item, or null if there is none.
function findRestockedWithWaiting() {
  for (const item of demand) {
    const inStock = getStock(pharmacy.id, item.medicineId);
    if (item.waiting > 0 && inStock !== null && inStock.packs > 0) {
      return item;
    }
  }
  return null;
}

function showDemand() {
  let html = '';

  // 1. "Patients are waiting" (only if there is something to tell them about)
  const restocked = findRestockedWithWaiting();
  if (restocked !== null) {
    const medicine = getMedicine(restocked.medicineId);
    html += `
      <section id="notify-box" class="bg-brand text-white rounded-2xl p-5 md:p-6">
        <p class="text-xs font-bold tracking-wider uppercase text-white/80">Patients are waiting</p>
        <h2 class="text-xl font-bold mt-2">You have ${medicine.name} in stock again</h2>
        <p class="text-white/90 mt-2">${restocked.waiting} patients within 5 km asked to be told when it is back. One tap sends each of them an SMS.</p>
        <button id="notify-button" type="button" class="mt-4 h-12 px-5 rounded-xl bg-white text-brand font-bold flex items-center gap-2">
          <i data-lucide="megaphone" class="w-5 h-5"></i> Notify waiting patients
        </button>
      </section>
    `;
  }

  // 2. Unmet demand: medicines people searched for and could not find, most first.
  const missing = [];
  for (const item of demand) {
    if (item.notFound > 0) {
      missing.push(item);
    }
  }
  missing.sort(function (a, b) {
    return b.notFound - a.notFound;
  });

  if (missing.length > 0) {
    const top = missing[0];
    let alsoText = '';
    for (let i = 1; i < missing.length; i++) {
      if (alsoText !== '') {
        alsoText += ', ';
      }
      alsoText += getMedicine(missing[i].medicineId).name + ' (' + missing[i].notFound + ')';
    }
    if (alsoText !== '') {
      alsoText = 'Also missing nearby: ' + alsoText;
    }
    // Full width when the "Patients are waiting" box is not there.
    let width = '';
    if (restocked === null) {
      width = 'md:col-span-2';
    }
    html += `
      <section class="${width} bg-white border border-line rounded-2xl p-5 md:p-6">
        <p class="text-xs font-bold tracking-wider uppercase text-orange-800">Unmet demand this week</p>
        <h2 class="text-xl font-bold mt-2">${top.notFound} people searched for ${getMedicine(top.medicineId).name} near ${pharmacy.area} and found no stock</h2>
        <p class="text-sm text-muted mt-2">${alsoText}</p>
        <a href="portal-insights.html" class="inline-flex mt-4 h-11 px-5 rounded-xl border border-line text-brand font-bold items-center">See all insights</a>
      </section>
    `;
  }

  document.getElementById('demand-row').innerHTML = html;

  if (restocked !== null) {
    document.getElementById('notify-button').addEventListener('click', function () {
      const count = notifyWaitingPatients(pharmacy.id, restocked.medicineId);
      document.getElementById('notify-box').innerHTML = `
        <p class="text-xs font-bold tracking-wider uppercase text-white/80">Done</p>
        <h2 class="text-xl font-bold mt-2 flex items-center gap-2"><i data-lucide="circle-check" class="w-6 h-6"></i> SMS sent to ${count} patients</h2>
        <p class="text-white/90 mt-2">They can now reserve ${getMedicine(restocked.medicineId).name} at ${pharmacy.name}.</p>
      `;
      drawIcons();
    });
  }
}


// ---------- Draw everything ----------

function showDashboard() {
  expireOldReservations();
  showPortalNav('dashboard', 'Dashboard');
  showGreeting();
  showAcceptingButton();
  showStats();
  showRequests();
  showLowStock();
  showDemand();
  drawIcons();
}

showDashboard();

// Redraw every minute so the "min left" numbers stay correct.
setInterval(function () {
  expireOldReservations();
  showPortalNav('dashboard', 'Dashboard');
  showStats();
  showRequests();
  drawIcons();
}, ONE_MINUTE);
