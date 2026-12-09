// ============================================================
// Search results page (results.html)
//
// The page opens in one of two ways:
//   results.html?q=amlodipine   -> the text the patient typed
//   results.html?medicine=1     -> one medicine picked from a list
// ============================================================

const resultsPage = document.getElementById('results-page');

// Read the values from the address bar.
const params = new URLSearchParams(window.location.search);
const searchText = params.get('q') || '';
const medicineIdInUrl = params.get('medicine');

// The medicine we are showing results for (set further down).
let chosenMedicine = null;

// The filters. They change when the patient uses the filter controls.
let openNowOnly = false;
let maxDistance = 0;       // 0 means any distance
let sortBy = 'nearest';    // 'nearest' or 'price'


// ---------- Decide what to show ----------

function startPage() {
  // Put the searched text back in the search box.
  document.getElementById('search-input').value = searchText;

  // 1. A medicine was picked from a list.
  if (medicineIdInUrl) {
    const medicine = getMedicine(medicineIdInUrl);
    if (medicine === null) {
      showNothingFound();
    } else {
      showMedicine(medicine, '');
    }
    return;
  }

  // 2. Nothing was typed.
  if (searchText.trim() === '') {
    resultsPage.innerHTML = `
      <div class="bg-white border border-line rounded-2xl p-6 text-center">
        <i data-lucide="search" class="w-8 h-8 text-brand mx-auto"></i>
        <p class="font-bold mt-3">What medicine do you need?</p>
        <p class="text-sm text-muted mt-1">Type the name in the search box above to see which pharmacies near you have it.</p>
      </div>
    `;
    return;
  }

  // 3. Text was typed. Look for it.
  let matches = searchMedicines(searchText);
  let note = '';

  // No exact match? Maybe it is a spelling mistake.
  if (matches.length === 0) {
    matches = guessMedicines(searchText);
    note = `No exact match for "${safeText(searchText)}".`;
  }

  if (matches.length === 0) {
    showNothingFound();
  } else if (matches.length === 1) {
    if (note !== '') {
      note = note + ` Showing results for <strong>${matches[0].name}</strong>.`;
    }
    showMedicine(matches[0], note);
  } else {
    showChooser(matches, note);
  }
}


// ---------- No medicine found ----------

function showNothingFound() {
  resultsPage.innerHTML = `
    <div class="bg-white border border-line rounded-2xl p-6 text-center">
      <i data-lucide="search-x" class="w-8 h-8 text-muted mx-auto"></i>
      <p class="font-bold mt-3">We could not find "${safeText(searchText)}"</p>
      <p class="text-sm text-muted mt-1">Check the spelling, or try the generic name written on the old pack.</p>
    </div>
  `;
}


// ---------- More than one medicine matches ----------
// Example: "amlodipine" matches Amlodipine 5mg and Amlodipine 10mg.
// We ask the patient which one, because a different strength is a different medicine.

function showChooser(matches, note) {
  let html = '';

  if (note !== '') {
    html += `<p class="text-sm bg-amber-50 text-amber-900 rounded-xl px-4 py-3 mb-4">${note} Did you mean one of these?</p>`;
  }

  html += `<h1 class="text-xl font-bold mb-3">Which one do you need?</h1>`;
  html += `<div class="flex flex-col gap-3">`;

  for (const medicine of matches) {
    const count = findStock(medicine.id).length;
    let rxBadge = '';
    if (medicine.needsPrescription) {
      rxBadge = `<span class="text-xs font-bold px-2 py-0.5 rounded bg-orange-100 text-orange-900">Rx</span>`;
    }
    html += `
      <a href="results.html?medicine=${medicine.id}" class="bg-white border border-line rounded-2xl p-4 flex items-center justify-between gap-3 hover:border-brand">
        <span>
          <span class="font-bold">${medicine.name}</span> ${rxBadge}<br>
          <span class="text-sm text-muted">${medicine.brand} · ${medicine.form}, ${medicine.pack}</span><br>
          <span class="text-sm text-brand font-semibold">In stock at ${count} pharmacies near you</span>
        </span>
        <i data-lucide="chevron-right" class="w-5 h-5 text-muted shrink-0"></i>
      </a>
    `;
  }

  html += `</div>`;
  resultsPage.innerHTML = html;
}


// ---------- One medicine: the main results ----------

function showMedicine(medicine, note) {
  chosenMedicine = medicine;
  addRecentSearch(medicine.name);

  let html = '';

  if (note !== '') {
    html += `<p class="text-sm bg-amber-50 text-amber-900 rounded-xl px-4 py-3 mb-4">${note}</p>`;
  }

  // Medicine name and details
  let rxBadge = '';
  if (medicine.needsPrescription) {
    rxBadge = `<span class="text-xs font-bold px-2 py-1 rounded-full bg-orange-100 text-orange-900">Prescription needed</span>`;
  }
  html += `
    <div class="flex flex-wrap items-center gap-2">
      <h1 class="text-2xl md:text-3xl font-bold">${medicine.name}</h1>
      ${rxBadge}
    </div>
    <p class="text-muted mt-1">${medicine.brand} · ${medicine.form}, ${medicine.pack}</p>
  `;

  // Nobody has it in stock.
  if (findStock(medicine.id).length === 0) {
    html += makeOutOfStockBox(medicine);
    resultsPage.innerHTML = html;
    drawIcons();
    const watchButton = document.getElementById('watch-button');
    if (watchButton) {
      watchButton.addEventListener('click', watchMedicine);
    }
    return;
  }

  // Filters
  html += `
    <p id="result-count" class="text-sm mt-2"></p>
    <div class="flex flex-wrap items-center gap-3 mt-5">
      <label class="flex items-center gap-2 h-11 px-4 bg-white border border-line rounded-full cursor-pointer">
        <input id="open-now" type="checkbox" class="w-4 h-4 accent-brand">
        Open now
      </label>
      <select id="distance" class="h-11 px-4 bg-white border border-line rounded-full">
        <option value="0">Any distance</option>
        <option value="1">Within 1 km</option>
        <option value="3">Within 3 km</option>
        <option value="5">Within 5 km</option>
      </select>
      <select id="sort-by" class="h-11 px-4 bg-white border border-line rounded-full">
        <option value="nearest">Nearest first</option>
        <option value="price">Lowest price first</option>
      </select>
    </div>
    <p class="text-xs text-muted mt-3">Only ${medicine.name} is shown. We never suggest substitutes.</p>
  `;

  // Cards on the left, map on the right (on phones the map comes first).
  html += `
    <div class="grid md:grid-cols-5 gap-6 mt-5">
      <div id="card-list" class="md:col-span-3 flex flex-col gap-3"></div>

      <div class="md:col-span-2 order-first md:order-none">
        <div class="md:sticky md:top-20">
          <div class="relative rounded-2xl overflow-hidden border border-line">
            <img src="images/maps/makurdi-map.jpg" alt="Map of Makurdi showing the pharmacies" class="w-full block">
            <div id="map-pins"></div>
            <!-- You are here (blue dot) -->
            <span class="absolute w-4 h-4 rounded-full bg-blue-600 border-2 border-white ring-4 ring-blue-600/25 -translate-x-1/2 -translate-y-1/2"
              style="left: ${userOnMap.x}%; top: ${userOnMap.y}%" title="You are here"></span>
            <a href="https://www.openstreetmap.org/copyright" target="_blank"
              class="absolute bottom-1 right-1 bg-white/80 text-[10px] text-muted px-1.5 py-0.5 rounded">© OpenStreetMap contributors</a>
          </div>
          <p class="text-xs text-muted mt-2 flex items-center gap-1">
            <span class="w-2.5 h-2.5 rounded-full bg-blue-600"></span> You (High Level)
          </p>
        </div>
      </div>
    </div>
  `;

  resultsPage.innerHTML = html;

  // When a filter changes, read its new value and draw the results again.
  document.getElementById('open-now').addEventListener('change', function () {
    openNowOnly = this.checked;
    showResults();
  });
  document.getElementById('distance').addEventListener('change', function () {
    maxDistance = Number(this.value);
    showResults();
  });
  document.getElementById('sort-by').addEventListener('change', function () {
    sortBy = this.value;
    showResults();
  });

  showResults();
}


// Draw the pharmacy cards and the map pins, using the filters.
function showResults() {
  const allResults = findStock(chosenMedicine.id);  // already nearest first

  // Keep only the pharmacies that pass the filters.
  const results = [];
  for (const result of allResults) {
    let keep = true;
    if (openNowOnly && !result.pharmacy.isOpen) {
      keep = false;
    }
    if (maxDistance > 0 && result.pharmacy.distanceKm > maxDistance) {
      keep = false;
    }
    if (keep) {
      results.push(result);
    }
  }

  if (sortBy === 'price') {
    results.sort(function (a, b) {
      return a.price - b.price;
    });
  }

  document.getElementById('result-count').innerHTML =
    `In stock at <strong>${allResults.length} pharmacies</strong> near High Level`;

  let cardsHtml = '';
  let pinsHtml = '';
  let number = 1;
  for (const result of results) {
    cardsHtml += makeCard(result, number);
    pinsHtml += makePin(result, number);
    number = number + 1;
  }

  if (results.length === 0) {
    cardsHtml = `
      <p class="bg-white border border-line rounded-2xl p-5 text-sm text-muted">
        No pharmacy matches these filters. Try a bigger distance or turn off "Open now".
      </p>
    `;
  }

  document.getElementById('card-list').innerHTML = cardsHtml;
  document.getElementById('map-pins').innerHTML = pinsHtml;
  drawIcons();
}


// One pharmacy card in the list.
function makeCard(result, number) {
  const pharmacy = result.pharmacy;
  const medicineId = chosenMedicine.id;

  // "Only 3 left" in orange when stock is low.
  let packsText = `<span class="text-brand">${result.packs} packs left</span>`;
  if (result.packs <= 3) {
    packsText = `<span class="text-orange-800">Only ${result.packs} left</span>`;
  }

  let hoursStyle = 'bg-green-100 text-green-800';
  let reserveButton = `<a href="reserve.html?pharmacy=${pharmacy.id}&medicine=${medicineId}" class="flex-1 h-11 rounded-xl bg-brand text-white font-bold flex items-center justify-center">Reserve</a>`;
  if (!pharmacy.isOpen) {
    hoursStyle = 'bg-page text-muted';
  }
  // Closed, or the pharmacy switched reservations off in its portal.
  if (!canReserve(pharmacy)) {
    let reason = 'Closed now';
    if (pharmacy.isOpen) {
      reason = 'Reservations paused';
    }
    reserveButton = `<span class="flex-1 h-11 rounded-xl bg-page text-muted text-sm font-bold flex items-center justify-center text-center">${reason}</span>`;
  }

  return `
    <div class="bg-white border border-line rounded-2xl p-4">
      <div class="flex items-start gap-3">
        <span class="w-8 h-8 shrink-0 rounded-full bg-brand text-white text-sm font-bold flex items-center justify-center">${number}</span>
        <div class="flex-1 min-w-0">
          <div class="flex items-start justify-between gap-3">
            <div>
              <a href="pharmacy.html?id=${pharmacy.id}&medicine=${medicineId}" class="font-bold hover:underline">${pharmacy.name}</a>
              <p class="text-sm text-muted">${pharmacy.area} · ${pharmacy.distanceKm} km</p>
              <p class="text-sm text-muted flex items-center gap-1">
                <i data-lucide="star" class="w-3.5 h-3.5 text-amber-500"></i> ${pharmacy.rating} (${pharmacy.reviews} reviews)
              </p>
            </div>
            <div class="text-right shrink-0">
              <p class="text-lg font-bold">${formatNaira(result.price)}</p>
              <p class="text-xs font-semibold">${packsText}</p>
            </div>
          </div>
          <span class="inline-block mt-2 text-xs font-bold px-2 py-1 rounded-full ${hoursStyle}">${pharmacy.hours}</span>
          <div class="flex gap-2 mt-3">
            <a href="pharmacy.html?id=${pharmacy.id}&medicine=${medicineId}" class="flex-1 h-11 rounded-xl border border-line font-semibold flex items-center justify-center">View pharmacy</a>
            ${reserveButton}
          </div>
        </div>
      </div>
    </div>
  `;
}


// One price pin on the map. mapX and mapY are percentages,
// so the pin stays in the right place when the map gets smaller on phones.
function makePin(result, number) {
  const pharmacy = result.pharmacy;
  return `
    <a href="pharmacy.html?id=${pharmacy.id}&medicine=${chosenMedicine.id}"
      class="absolute -translate-x-1/2 -translate-y-full flex items-center gap-1 bg-brand text-white text-xs font-bold rounded-full pl-1 pr-2 py-1 shadow-md whitespace-nowrap"
      style="left: ${pharmacy.mapX}%; top: ${pharmacy.mapY}%" title="${pharmacy.name}">
      <span class="w-5 h-5 rounded-full bg-white text-brand flex items-center justify-center">${number}</span>
      ${formatNaira(result.price)}
    </a>
  `;
}


// ---------- Out of stock everywhere ----------

// Are we already watching this medicine?
function isWatching(medicineId) {
  for (const alert of getAlerts()) {
    if (alert.medicineId === medicineId) {
      return true;
    }
  }
  return false;
}

function makeOutOfStockBox(medicine) {
  let button = `
    <button id="watch-button" type="button" class="mt-4 w-full h-12 rounded-xl border border-brand text-brand font-bold flex items-center justify-center gap-2">
      <i data-lucide="bell" class="w-5 h-5"></i> Notify me when back in stock
    </button>
  `;
  if (isWatching(medicine.id)) {
    button = makeWatchingText();
  }

  return `
    <div class="bg-white border border-line rounded-2xl p-5 mt-5 max-w-xl">
      <p class="font-bold text-lg">Out of stock near you</p>
      <p class="text-sm text-muted mt-1">No pharmacy within 5 km has ${medicine.name} right now.</p>
      <div id="watch-area">${button}</div>
      <p class="text-sm text-orange-800 mt-4 flex items-start gap-2">
        <i data-lucide="triangle-alert" class="w-4 h-4 shrink-0 mt-0.5"></i>
        Do not switch medicines without your doctor or pharmacist's approval.
      </p>
    </div>
  `;
}

function makeWatchingText() {
  return `
    <p class="mt-4 h-12 rounded-xl bg-mint text-brand font-bold flex items-center justify-center gap-2">
      <i data-lucide="bell-ring" class="w-5 h-5"></i> We will text you when it is back
    </p>
  `;
}

function watchMedicine() {
  addAlert(chosenMedicine.id);
  document.getElementById('watch-area').innerHTML = makeWatchingText();
  drawIcons();
}


// ---------- When the page opens ----------

showHeader('search');
expireOldReservations();
showTabBar('search');
startPage();
drawIcons();
