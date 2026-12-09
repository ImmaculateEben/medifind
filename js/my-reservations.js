// ============================================================
// My reservations page (my-reservations.html)
//
// Top part: the patient's reservations, Active or Past.
// Bottom part (id="alerts"): medicines the patient is watching,
// so we can send an SMS when they are back in stock.
// ============================================================


// Which list is showing: 'active' or 'past'.
let showing = 'active';

// The words and colours of the badge for each status.
const badges = {
  pending: { text: 'Waiting for pharmacy', style: 'bg-blue-50 text-blue-900' },
  confirmed: { text: 'Ready for pickup', style: 'bg-brand-light text-white' },
  collected: { text: 'Collected', style: 'bg-green-50 text-green-800' },
  rejected: { text: 'Not confirmed', style: 'bg-red-50 text-red-700' },
  expired: { text: 'Expired', style: 'bg-gray-100 text-gray-700' },
  cancelled: { text: 'Cancelled', style: 'bg-gray-100 text-gray-700' }
};


// Reservations whose time ran out become 'expired' (see data.js).
expireOldReservations();

showBars();
showReservations();
showAlerts();
document.getElementById('sms-phone').textContent = getUser().phone;

// Every minute, expire old reservations and draw the list again,
// so the times stay correct while the page is open.
setInterval(function () {
  expireOldReservations();
  showBars();
  showReservations();
}, ONE_MINUTE);


// ---------- Header and tab bar ----------
// The Alerts tab links to my-reservations.html#alerts,
// so highlight the Alerts tab when the address ends in #alerts.
function showBars() {
  showHeader('reservations');
  if (window.location.hash === '#alerts') {
    showTabBar('alerts');
  } else {
    showTabBar('reservations');
  }
}

// Tapping a tab that only changes the #part does not reload the page,
// so we update the tab bar ourselves.
window.addEventListener('hashchange', showBars);

// Tailwind styles the page a moment after it loads, which can move things.
// So if the address ends in #alerts, scroll to the alerts again at the end.
window.addEventListener('load', function () {
  if (window.location.hash === '#alerts') {
    document.getElementById('alerts').scrollIntoView();
  }
});


// ---------- Reservations ----------

function showReservations() {
  // Split the reservations into still going on (active) and finished (past).
  const active = [];
  const past = [];
  // myReservations() = only this patient's (other patients' bookings are in the list too).
  for (const reservation of myReservations()) {
    if (reservation.status === 'pending' || reservation.status === 'confirmed') {
      active.push(reservation);
    } else {
      past.push(reservation);
    }
  }

  // The Active / Past buttons, with how many are in each.
  document.getElementById('list-tabs').innerHTML = `
    ${tabButtonHtml('active-tab', 'Active (' + active.length + ')', showing === 'active')}
    ${tabButtonHtml('past-tab', 'Past (' + past.length + ')', showing === 'past')}
  `;

  document.getElementById('active-tab').addEventListener('click', function () {
    showing = 'active';
    showReservations();
  });
  document.getElementById('past-tab').addEventListener('click', function () {
    showing = 'past';
    showReservations();
  });

  // Pick the list to show, and what to say if it is empty.
  let list = active;
  let emptyHtml = `
    <div class="bg-white border border-line rounded-2xl p-6 text-center">
      <p class="font-bold">No active reservations</p>
      <p class="mt-1 text-sm text-muted">Find a medicine and reserve it for pickup.</p>
      <a href="results.html" class="mt-4 inline-flex items-center h-12 px-6 rounded-xl bg-brand-light text-white font-bold">Find medicine</a>
    </div>
  `;
  if (showing === 'past') {
    list = past;
    emptyHtml = `
      <div class="bg-white border border-line rounded-2xl p-6 text-center">
        <p class="font-bold">No past reservations yet</p>
        <p class="mt-1 text-sm text-muted">Reservations you collect, cancel or miss will show here.</p>
      </div>
    `;
  }

  let cardsHtml = '';
  for (const reservation of list) {
    cardsHtml += reservationCardHtml(reservation);
  }
  if (list.length === 0) {
    cardsHtml = emptyHtml;
  }
  document.getElementById('reservation-list').innerHTML = cardsHtml;
  drawIcons();
}

// One Active / Past button. isOn = true for the one that is showing.
function tabButtonHtml(id, text, isOn) {
  let style = 'bg-white border-line text-muted';
  if (isOn) {
    style = 'bg-mint border-brand-light text-brand';
  }
  return `<button id="${id}" type="button" aria-pressed="${isOn}" class="h-11 px-5 rounded-full border-2 text-sm font-bold ${style}">${text}</button>`;
}

// One reservation card. The button opens reservation.html?code=...
function reservationCardHtml(reservation) {
  const medicine = getMedicine(reservation.medicineId);
  const pharmacy = getPharmacy(reservation.pharmacyId);
  const badge = badges[reservation.status];
  const total = reservation.price * reservation.quantity;

  // The code is saved in the browser, where anyone can change it,
  // so we make it safe before putting it into the HTML.
  const code = safeText(reservation.code);

  // The small grey line and the button text depend on the status.
  let detail = 'Code ' + code + ' · ' + formatDay(reservation.createdAt);
  let buttonText = 'View details';
  if (reservation.status === 'confirmed') {
    detail = 'Code ' + code + ' · collect by ' + formatTime(reservation.confirmedAt + HOLD_TIME);
    buttonText = 'Show code';
  }
  if (reservation.status === 'pending') {
    detail = 'Sent ' + formatTime(reservation.createdAt) + ' · pharmacy replies by ' + formatTime(reservation.createdAt + CONFIRM_TIME);
    buttonText = 'View status';
  }

  return `
    <article class="bg-white border border-line rounded-2xl p-4 flex flex-col gap-3">
      <div class="flex gap-3 items-start">
        <span class="w-11 h-11 rounded-xl bg-mint text-brand flex items-center justify-center shrink-0">
          <i data-lucide="pill" class="w-5 h-5"></i>
        </span>
        <div class="flex flex-col items-start gap-1.5">
          <h3 class="font-bold">${medicine.name}</h3>
          <span class="text-xs font-bold rounded-full px-2.5 py-0.5 ${badge.style}">${badge.text}</span>
        </div>
      </div>
      <div>
        <p class="text-sm">${pharmacy.name}, ${pharmacy.area} · ${formatNaira(total)}</p>
        <p class="mt-1 text-sm text-muted">${detail}</p>
      </div>
      <a href="reservation.html?code=${code}" class="h-12 flex items-center justify-center rounded-xl border-2 border-line text-brand font-bold hover:border-brand-light">${buttonText}</a>
    </article>
  `;
}


// ---------- Back-in-stock alerts ----------

function showAlerts() {
  const list = getAlerts();
  let html = '';

  if (list.length === 0) {
    html = '<p class="bg-white border border-line rounded-2xl p-4 text-sm text-muted">You are not watching any medicines yet.</p>';
  }

  for (const alert of list) {
    const medicine = getMedicine(alert.medicineId);

    if (alert.status === 'back') {
      // A pharmacy restocked it: show where, and a Reserve button.
      const pharmacy = getPharmacy(alert.pharmacyId);
      const item = getStock(alert.pharmacyId, alert.medicineId);
      html += `
        <div class="bg-white border-2 border-brand-light rounded-2xl p-4 flex flex-col gap-3">
          <div class="flex flex-col items-start gap-1.5">
            <h3 class="font-bold">${medicine.name}</h3>
            <span class="bg-brand-light text-white text-xs font-bold rounded-full px-2.5 py-0.5">Back in stock</span>
          </div>
          <p class="text-sm text-muted">${pharmacy.name}, ${pharmacy.area} · ${pharmacy.distanceKm} km · ${formatNaira(item.price)}</p>
          <a href="reserve.html?pharmacy=${pharmacy.id}&medicine=${medicine.id}" class="h-12 flex items-center justify-center rounded-xl bg-brand text-white font-bold">Reserve now</a>
          <button type="button" data-medicine-id="${medicine.id}" class="stop-button h-11 text-sm font-semibold text-muted hover:text-ink">Turn off alert</button>
        </div>
      `;
    } else {
      // Still out of stock everywhere.
      html += `
        <div class="bg-white border border-line rounded-2xl p-4 flex flex-col gap-3">
          <div>
            <h3 class="font-bold">${medicine.name}</h3>
            <p class="text-sm text-muted">Waiting since ${safeText(alert.since)}</p>
          </div>
          <button type="button" data-medicine-id="${medicine.id}" class="stop-button h-12 rounded-xl border-2 border-line font-bold hover:border-gray-400">Turn off alert</button>
        </div>
      `;
    }
  }

  document.getElementById('alert-list').innerHTML = html;

  // Each "Turn off alert" button knows its medicine from data-medicine-id.
  for (const button of document.querySelectorAll('.stop-button')) {
    button.addEventListener('click', function () {
      removeAlert(button.dataset.medicineId);
      showAlerts();
      showBars(); // the red badge count may have changed
    });
  }
}

// true if the patient already watches this medicine.
function isWatching(medicineId) {
  for (const alert of getAlerts()) {
    if (alert.medicineId === Number(medicineId)) {
      return true;
    }
  }
  return false;
}


// ---------- Add a medicine to watch ----------

document.getElementById('watch-form').addEventListener('submit', function (event) {
  // Stop the browser from reloading the page.
  event.preventDefault();
  showWatchResults();
});

function showWatchResults() {
  const text = document.getElementById('watch-input').value;
  const box = document.getElementById('watch-results');

  if (text.trim() === '') {
    box.innerHTML = '';
    return;
  }

  // Look for the medicine. If nothing matches, try again in case of a spelling mistake.
  let found = searchMedicines(text);
  let introHtml = '';
  if (found.length === 0) {
    found = guessMedicines(text);
    introHtml = '<p class="text-sm text-muted">Did you mean:</p>';
  }

  if (found.length === 0) {
    box.innerHTML = '<p class="text-sm text-muted">We could not find that medicine. Check the spelling and try again.</p>';
    return;
  }

  let html = introHtml;
  for (const medicine of found) {
    // Tell the patient if they can already get it somewhere.
    const pharmacyCount = findStock(medicine.id).length;
    let note = 'Out of stock everywhere right now';
    if (pharmacyCount === 1) {
      note = `In stock at 1 pharmacy now · <a href="results.html?medicine=${medicine.id}" class="underline text-brand-light">see it</a>`;
    }
    if (pharmacyCount > 1) {
      note = `In stock at ${pharmacyCount} pharmacies now · <a href="results.html?medicine=${medicine.id}" class="underline text-brand-light">see them</a>`;
    }

    let button = `<button type="button" data-medicine-id="${medicine.id}" class="watch-button shrink-0 h-11 px-4 rounded-xl bg-brand-light hover:bg-brand text-white text-sm font-bold">Notify me</button>`;
    if (isWatching(medicine.id)) {
      button = '<span class="shrink-0 text-sm font-bold text-brand">Watching</span>';
    }

    html += `
      <div class="flex items-center justify-between gap-3 border border-line rounded-xl p-3">
        <div>
          <p class="font-semibold">${medicine.name}</p>
          <p class="text-sm text-muted">${note}</p>
        </div>
        ${button}
      </div>
    `;
  }
  box.innerHTML = html;

  // Each "Notify me" button knows its medicine from data-medicine-id.
  for (const button of box.querySelectorAll('.watch-button')) {
    button.addEventListener('click', function () {
      addAlert(button.dataset.medicineId);
      showAlerts();
      showWatchResults(); // so the button changes to "Watching"
    });
  }
}
