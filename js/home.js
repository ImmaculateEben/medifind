// ============================================================
// Patient home page (home.html)
// ============================================================

// "Good morning, Mama" — changes with the time of day.
function showGreeting() {
  const user = getUser();
  document.getElementById('greeting').textContent = greetingWord() + ', ' + user.firstName;
}


// ---------- Suggestions while typing ----------

const searchInput = document.getElementById('search-input');
const suggestionsBox = document.getElementById('suggestions');

searchInput.addEventListener('input', showSuggestions);

function showSuggestions() {
  const text = searchInput.value;

  // Nothing typed yet: hide the box.
  if (text.trim().length < 2) {
    suggestionsBox.classList.add('hidden');
    return;
  }

  let matches = searchMedicines(text);
  let html = '';

  // No exact match? Maybe it is a spelling mistake.
  if (matches.length === 0) {
    matches = guessMedicines(text);
    if (matches.length > 0) {
      html += `<p class="px-4 py-3 text-sm bg-amber-50 text-amber-900">No exact match for "${safeText(text)}". Did you mean <strong>${matches[0].name}</strong>?</p>`;
    }
  }

  if (matches.length === 0) {
    html += `<p class="px-4 py-3 text-sm text-muted">No medicine found. Check the spelling or try the generic name.</p>`;
  }

  for (const medicine of matches) {
    const count = findStock(medicine.id).length;
    let rxBadge = '';
    if (medicine.needsPrescription) {
      rxBadge = `<span class="text-xs font-bold px-2 py-0.5 rounded bg-orange-100 text-orange-900">Rx</span>`;
    }
    html += `
      <a href="results.html?medicine=${medicine.id}" class="flex items-center justify-between gap-3 px-4 py-3 border-t border-line hover:bg-page">
        <span>
          <span class="font-semibold">${medicine.name}</span><br>
          <span class="text-sm text-brand">In stock at ${count} pharmacies near you</span>
        </span>
        ${rxBadge}
      </a>
    `;
  }

  suggestionsBox.innerHTML = html;
  suggestionsBox.classList.remove('hidden');
}


// ---------- Active reservation ----------

function showActiveReservation() {
  const box = document.getElementById('active-reservation');
  const active = activeReservations();

  if (active.length === 0) {
    box.innerHTML = `<p class="text-sm text-muted bg-white border border-line rounded-2xl p-5">You have no active reservation. Search for a medicine to reserve one.</p>`;
    return;
  }

  // Show the newest one.
  const reservation = active[0];
  const medicine = getMedicine(reservation.medicineId);
  const pharmacy = getPharmacy(reservation.pharmacyId);

  let badge = '';
  let timeText = '';
  if (reservation.status === 'confirmed') {
    const pickupBy = reservation.confirmedAt + HOLD_TIME;
    badge = `<span class="text-xs font-bold px-2 py-1 rounded-full bg-brand text-white">Ready for pickup</span>`;
    timeText = `By ${formatTime(pickupBy)} today · ${formatMinutes(minutesLeft(pickupBy))} left`;
  } else {
    const replyBy = reservation.createdAt + CONFIRM_TIME;
    badge = `<span class="text-xs font-bold px-2 py-1 rounded-full bg-blue-100 text-blue-900">Waiting for pharmacy</span>`;
    timeText = `Pharmacy replies by ${formatTime(replyBy)}`;
  }

  box.innerHTML = `
    <div class="bg-white border border-brand rounded-2xl p-5">
      <div class="flex flex-wrap items-center gap-2">
        <h3 class="text-lg font-bold">${medicine.name}</h3>
        ${badge}
      </div>
      <p class="text-sm text-muted mt-1">${pharmacy.name} · Code <strong class="text-ink">${reservation.code}</strong></p>
      <p class="text-sm font-semibold text-orange-800 mt-2 flex items-center gap-2">
        <i data-lucide="clock" class="w-4 h-4"></i> ${timeText}
      </p>
      <a href="reservation.html?code=${reservation.code}" class="mt-4 h-12 rounded-xl bg-brand-light text-white font-bold flex items-center justify-center">Show pickup code</a>
    </div>
  `;
}


// ---------- Back-in-stock alerts ----------

function showAlerts() {
  const box = document.getElementById('alerts-list');
  const alerts = getAlerts();

  if (alerts.length === 0) {
    box.innerHTML = `<p class="text-sm text-muted">You are not watching any medicine yet.</p>`;
    return;
  }

  let html = '';
  for (const alert of alerts) {
    const medicine = getMedicine(alert.medicineId);

    if (alert.status === 'back') {
      const pharmacy = getPharmacy(alert.pharmacyId);
      const item = getStock(alert.pharmacyId, alert.medicineId);
      html += `
        <div class="bg-white border border-line rounded-2xl p-4">
          <p class="font-bold">${medicine.name} is back</p>
          <p class="text-sm text-muted">${pharmacy.name}, ${pharmacy.area} · ${pharmacy.distanceKm} km · ${formatNaira(item.price)}</p>
          <a href="reserve.html?pharmacy=${pharmacy.id}&medicine=${medicine.id}" class="mt-3 h-11 rounded-xl bg-brand text-white font-bold flex items-center justify-center">Reserve now</a>
        </div>
      `;
    } else {
      html += `
        <div class="bg-white border border-line rounded-2xl p-4 flex items-center gap-3">
          <span class="w-10 h-10 rounded-full bg-page flex items-center justify-center"><i data-lucide="bell" class="w-5 h-5 text-muted"></i></span>
          <span>
            <span class="font-bold">${medicine.name}</span><br>
            <span class="text-sm text-muted">Waiting · we will text you when a pharmacy within 5 km restocks</span>
          </span>
        </div>
      `;
    }
  }
  box.innerHTML = html;
}


// ---------- Recent searches ----------

function showRecentSearches() {
  const searches = getRecentSearches();

  // Nothing searched yet: hide the whole section.
  if (searches.length === 0) {
    document.getElementById('recent-section').classList.add('hidden');
    return;
  }

  let html = '';
  for (const text of searches) {
    html += `
      <a href="results.html?q=${encodeURIComponent(text)}" class="bg-white border border-line rounded-xl px-4 h-12 flex items-center justify-between">
        <span class="flex items-center gap-3"><i data-lucide="history" class="w-4 h-4 text-brand"></i>${safeText(text)}</span>
        <i data-lucide="chevron-right" class="w-4 h-4 text-muted"></i>
      </a>
    `;
  }
  document.getElementById('recent-list').innerHTML = html;
}


// ---------- Pharmacies open now ----------

function showOpenPharmacies() {
  let html = '';
  let shown = 0;

  // pharmacies are already listed nearest first in data.js
  for (const pharmacy of pharmacies) {
    if (pharmacy.isOpen && shown < 3) {
      html += `
        <a href="pharmacy.html?id=${pharmacy.id}" class="bg-white border border-line rounded-2xl p-4 block hover:border-brand">
          <p class="font-bold">${pharmacy.name}</p>
          <p class="text-sm text-muted">${pharmacy.area} · ${pharmacy.distanceKm} km</p>
          <span class="inline-block mt-2 text-xs font-bold px-2 py-1 rounded-full bg-green-100 text-green-800">${pharmacy.hours}</span>
        </a>
      `;
      shown = shown + 1;
    }
  }
  document.getElementById('open-list').innerHTML = html;
}


// ---------- When the page opens ----------

expireOldReservations();
showHeader('home');
showTabBar('home');
showGreeting();
showActiveReservation();
showAlerts();
showRecentSearches();
showOpenPharmacies();
drawIcons();
