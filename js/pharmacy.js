// ============================================================
// Pharmacy profile page (pharmacy.html)
//
// Opens as pharmacy.html?id=1             (just the pharmacy)
//      or pharmacy.html?id=1&medicine=1   (coming from search results:
//                                           we also show that medicine at the top)
// ============================================================

const pharmacyPage = document.getElementById('pharmacy-page');

const params = new URLSearchParams(window.location.search);
const pharmacy = getPharmacy(params.get('id'));
const searchedMedicine = getMedicine(params.get('medicine'));


function showPharmacy() {
  // Wrong or missing id in the address bar.
  if (pharmacy === null) {
    pharmacyPage.innerHTML = `
      <div class="bg-white border border-line rounded-2xl p-6 text-center">
        <p class="font-bold">Pharmacy not found</p>
        <a href="home.html" class="inline-block mt-3 text-brand font-semibold underline">Go back home</a>
      </div>
    `;
    return;
  }

  document.title = pharmacy.name + ' · MediFind';

  // Where the back link goes.
  let backLink = 'home.html';
  let backText = 'Home';
  if (searchedMedicine !== null) {
    backLink = 'results.html?medicine=' + searchedMedicine.id;
    backText = 'Back to results';
  }

  let hoursStyle = 'bg-green-100 text-green-800';
  if (!pharmacy.isOpen) {
    hoursStyle = 'bg-page text-muted border border-line';
  }

  pharmacyPage.innerHTML = `
    <a href="${backLink}" class="inline-flex items-center gap-1 text-sm text-brand font-semibold">
      <i data-lucide="arrow-left" class="w-4 h-4"></i> ${backText}
    </a>

    <!-- Name and details -->
    <div class="flex items-start gap-4 mt-4">
      <span class="w-14 h-14 shrink-0 rounded-2xl bg-mint text-brand text-lg font-bold flex items-center justify-center">${pharmacy.initials}</span>
      <div>
        <h1 class="text-2xl md:text-3xl font-bold">${pharmacy.name}</h1>
        <p class="text-muted flex flex-wrap items-center gap-x-2 gap-y-1 mt-1">
          <span>${pharmacy.area} · ${pharmacy.distanceKm} km away</span>
          <span class="flex items-center gap-1"><i data-lucide="star" class="w-4 h-4 text-amber-500"></i> ${pharmacy.rating} (${pharmacy.reviews} reviews)</span>
        </p>
        <div class="flex flex-wrap gap-2 mt-2">
          <span class="text-xs font-bold px-2 py-1 rounded-full ${hoursStyle}">${pharmacy.hours}</span>
          <span class="text-xs font-bold px-2 py-1 rounded-full bg-mint text-brand flex items-center gap-1">
            <i data-lucide="badge-check" class="w-3.5 h-3.5"></i> PCN verified
          </span>
        </div>
      </div>
    </div>

    <div class="grid md:grid-cols-5 gap-6 mt-6">

      <!-- Left: the medicine you searched for + everything in stock -->
      <div class="md:col-span-3 flex flex-col gap-6">
        ${makeSearchedMedicineBox()}
        <section>
          <h2 class="text-lg font-bold mb-3">Medicines at this pharmacy</h2>
          <div class="bg-white border border-line rounded-2xl">
            ${makeStockList()}
          </div>
          <p class="text-xs text-muted mt-2">Prices are for one pack and are set by the pharmacy.</p>
        </section>
      </div>

      <!-- Right: map, address, directions and call -->
      <div class="md:col-span-2">
        <div class="bg-white border border-line rounded-2xl overflow-hidden">
          <div class="relative">
            <img src="images/maps/pharmacy-${pharmacy.id}.jpg" alt="Map showing where ${pharmacy.name} is" class="w-full block">
            <a href="https://www.openstreetmap.org/copyright" target="_blank"
              class="absolute bottom-1 right-1 bg-white/80 text-[10px] text-muted px-1.5 py-0.5 rounded">© OpenStreetMap contributors</a>
          </div>
          <div class="p-4">
            <p class="font-bold">${pharmacy.address}</p>
            <p class="text-sm text-muted mt-1">${pharmacy.landmark}</p>
            <div class="flex gap-2 mt-4">
              <a href="https://www.google.com/maps/dir/?api=1&destination=${pharmacy.lat},${pharmacy.lng}" target="_blank"
                class="flex-1 h-11 rounded-xl bg-brand text-white font-bold flex items-center justify-center gap-2">
                <i data-lucide="navigation" class="w-4 h-4"></i> Directions
              </a>
              <a href="tel:${pharmacy.phone.replaceAll(' ', '')}"
                class="flex-1 h-11 rounded-xl border border-line font-semibold flex items-center justify-center gap-2">
                <i data-lucide="phone" class="w-4 h-4"></i> Call
              </a>
            </div>
          </div>
        </div>
      </div>

    </div>
  `;
}


// The box at the top for the medicine the patient searched for.
// Empty if they did not come from a search.
function makeSearchedMedicineBox() {
  if (searchedMedicine === null) {
    return '';
  }

  const item = getStock(pharmacy.id, searchedMedicine.id);

  // This pharmacy does not have it (or ran out).
  if (item === null || item.packs === 0) {
    return `
      <div class="bg-white border border-line rounded-2xl p-5">
        <p class="text-sm text-muted">You searched for</p>
        <p class="text-lg font-bold">${searchedMedicine.name}</p>
        <p class="text-sm text-orange-800 font-semibold mt-1">Out of stock at this pharmacy</p>
        <a href="results.html?medicine=${searchedMedicine.id}" class="mt-4 h-11 rounded-xl border border-brand text-brand font-bold flex items-center justify-center">See other pharmacies</a>
      </div>
    `;
  }

  let button = `<a href="reserve.html?pharmacy=${pharmacy.id}&medicine=${searchedMedicine.id}" class="mt-4 h-12 rounded-xl bg-brand text-white font-bold flex items-center justify-center">Reserve ${searchedMedicine.name}</a>`;
  if (!pharmacy.isOpen) {
    button = `<p class="mt-4 h-12 rounded-xl bg-page text-muted font-bold flex items-center justify-center">Closed now. You can reserve when it opens.</p>`;
  } else if (!canReserve(pharmacy)) {
    button = `<p class="mt-4 min-h-12 px-3 py-2 rounded-xl bg-page text-muted font-bold flex items-center justify-center text-center">This pharmacy is not taking reservations right now.</p>`;
  }

  let rxNote = '';
  if (searchedMedicine.needsPrescription) {
    rxNote = `<p class="text-sm text-muted mt-2 flex items-center gap-2"><i data-lucide="file-text" class="w-4 h-4"></i> You will add a photo of your prescription when you reserve.</p>`;
  }

  return `
    <div class="bg-white border border-brand rounded-2xl p-5">
      <p class="text-sm text-muted">You searched for</p>
      <div class="flex items-start justify-between gap-3">
        <p class="text-lg font-bold">${searchedMedicine.name}</p>
        <p class="text-lg font-bold">${formatNaira(item.price)}</p>
      </div>
      <p class="text-sm text-brand font-semibold">${item.packs} packs left</p>
      ${rxNote}
      ${button}
    </div>
  `;
}


// Every medicine this pharmacy lists, in stock or not.
function makeStockList() {
  let html = '';
  for (const item of stockAtPharmacy(pharmacy.id)) {
    let right = '';
    if (item.packs === 0) {
      right = `<span class="text-sm text-muted">Out of stock</span>`;
    } else if (canReserve(pharmacy)) {
      right = `<a href="reserve.html?pharmacy=${pharmacy.id}&medicine=${item.medicine.id}" class="h-10 px-4 rounded-xl bg-mint text-brand font-bold text-sm flex items-center">Reserve</a>`;
    }

    html += `
      <div class="flex items-center justify-between gap-3 px-4 py-3 border-b border-line last:border-b-0">
        <div>
          <p class="font-semibold">${item.medicine.name}</p>
          <p class="text-sm text-muted">${formatNaira(item.price)} · ${item.medicine.pack}</p>
        </div>
        ${right}
      </div>
    `;
  }
  return html;
}


// ---------- When the page opens ----------

showHeader('search');
expireOldReservations();
showTabBar('search');
showPharmacy();
drawIcons();
