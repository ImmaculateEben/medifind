// ============================================================
// Pharmacy portal: Stock (portal-stock.html)
//
// The pharmacist changes prices and pack counts, then presses
// "Save changes". Nothing is saved until then.
// They can also add a medicine from the MediFind catalogue.
//
// portal-stock.html?medicine=4 highlights one medicine
// (the dashboard's low-stock "Update" links use this).
// ============================================================


const pharmacyId = portalUser.pharmacyId;
const pharmacy = getPharmacy(pharmacyId);

// This pharmacy's medicines, with any changes that are not saved yet.
// Each row: { medicine, price, packs, savedPrice, savedPacks }
let rows = [];

let filter = 'all';    // which button is on: 'all', 'low' or 'out'
let searchText = '';   // what is typed in the search box

// The medicine to highlight, e.g. portal-stock.html?medicine=4 (0 if none).
const params = new URLSearchParams(window.location.search);
const highlightId = Number(params.get('medicine'));


// ---------- Start ----------
expireOldReservations();
showPortalNav('stock', 'Stock');
loadRows();
showList();
showAddForm();

// After the page has its final layout, scroll to the highlighted medicine.
window.addEventListener('load', function () {
  const highlighted = document.getElementById('row-' + highlightId);
  if (highlighted) {
    highlighted.scrollIntoView({ block: 'center' });
  } else if (highlightId > 0) {
    // Not listed yet: it is already chosen in the "Add a medicine" form.
    document.getElementById('add-section').scrollIntoView({ block: 'center' });
  }
});


// ---------- The rows ----------

// Read this pharmacy's stock again (after saving, or at the start).
function loadRows() {
  rows = [];
  for (const item of stockAtPharmacy(pharmacyId)) {
    rows.push({ medicine: item.medicine, price: item.price, packs: item.packs, savedPrice: item.price, savedPacks: item.packs });
  }
  sortRows();
}

// A to Z by medicine name, and update "9 medicines listed at ...".
function sortRows() {
  rows.sort(function (a, b) {
    return a.medicine.name.localeCompare(b.medicine.name);
  });
  document.getElementById('listed-count').textContent = rows.length + ' medicines listed at ' + pharmacy.name;
}

// true if this row has a change that is not saved yet.
function isChanged(row) {
  return row.price !== row.savedPrice || row.packs !== row.savedPacks;
}

function findRow(medicineId) {
  for (const row of rows) {
    if (row.medicine.id === Number(medicineId)) {
      return row;
    }
  }
  return null;
}

// The coloured badge: Out of stock, Low stock or In stock.
function statusBadgeHtml(packs) {
  if (packs === 0) {
    return '<span class="text-xs font-bold px-2 py-1 rounded bg-red-50 text-red-700 whitespace-nowrap">Out of stock</span>';
  }
  if (packs < LOW_STOCK) {
    return '<span class="text-xs font-bold px-2 py-1 rounded bg-orange-50 text-orange-800 whitespace-nowrap">Low stock</span>';
  }
  return '<span class="text-xs font-bold px-2 py-1 rounded bg-green-50 text-green-800 whitespace-nowrap">In stock</span>';
}

// Does this row pass the All / Low / Out button and the search box?
function isShown(row) {
  if (filter === 'low' && !(row.packs > 0 && row.packs < LOW_STOCK)) {
    return false;
  }
  if (filter === 'out' && row.packs !== 0) {
    return false;
  }
  const words = (row.medicine.name + ' ' + row.medicine.generic + ' ' + row.medicine.brand).toLowerCase();
  return words.includes(searchText.trim().toLowerCase());
}


// ---------- Draw the filter buttons and the list ----------
function showList() {
  // Count low and out of stock (using the numbers on screen, saved or not).
  let lowCount = 0;
  let outCount = 0;
  for (const row of rows) {
    if (row.packs === 0) {
      outCount = outCount + 1;
    } else if (row.packs < LOW_STOCK) {
      lowCount = lowCount + 1;
    }
  }

  document.getElementById('filters').innerHTML = `
    ${filterButtonHtml('all', 'All')}
    ${filterButtonHtml('low', 'Low stock (' + lowCount + ')')}
    ${filterButtonHtml('out', 'Out of stock (' + outCount + ')')}
  `;
  for (const button of document.querySelectorAll('.filter-button')) {
    button.addEventListener('click', function () {
      filter = button.dataset.filter;
      showList();
    });
  }

  let html = '';
  for (const row of rows) {
    if (isShown(row)) {
      html += rowHtml(row);
    }
  }
  if (html === '') {
    html = '<p class="bg-white rounded-2xl p-4 text-muted md:px-2">No medicines match.</p>';
  }
  document.getElementById('stock-list').innerHTML = html;

  addRowEvents();
  showSaveButton();
}

function filterButtonHtml(name, text) {
  let style = 'bg-white border-gray-300 text-ink';
  if (filter === name) {
    style = 'bg-brand border-brand text-white';
  }
  return `<button type="button" data-filter="${name}" aria-pressed="${filter === name}" class="filter-button shrink-0 h-11 px-4 rounded-full border text-sm font-bold whitespace-nowrap ${style}">${text}</button>`;
}

// One medicine: a card on phones, a table-like row on computers.
function rowHtml(row) {
  const medicine = row.medicine;

  let rxText = '';
  if (medicine.needsPrescription) {
    rxText = ' · <span class="font-bold text-orange-800">Rx</span>';
  }

  // Light green = changed but not saved. Green ring = the medicine from the address.
  let background = 'bg-white';
  if (isChanged(row)) {
    background = 'bg-mint';
  }
  let ring = '';
  if (medicine.id === highlightId) {
    ring = 'ring-2 ring-inset ring-brand-light';
  }

  return `
    <div id="row-${medicine.id}" class="${background} ${ring} border border-line rounded-2xl p-4 flex flex-col gap-3 md:flex-row md:items-center md:gap-4 md:rounded-none md:border-0 md:border-t md:px-2 md:py-3">
      <div class="flex items-start justify-between gap-3 md:flex-1 min-w-0">
        <div class="min-w-0">
          <p class="font-bold">${medicine.name}</p>
          <p class="text-sm text-muted">${medicine.brand} · ${medicine.form}, ${medicine.pack}${rxText}</p>
        </div>
        <span class="md:hidden shrink-0">${statusBadgeHtml(row.packs)}</span>
      </div>

      <div class="flex items-end justify-between gap-3 md:gap-4">
        <label class="flex flex-col gap-1 text-xs font-semibold text-muted">
          <span class="md:sr-only">Price (₦)</span>
          <input type="number" min="1" value="${row.price}" data-medicine-id="${medicine.id}" aria-label="Price of ${medicine.name} in Naira" class="price-input w-28 h-11 px-3 bg-white border border-gray-300 rounded-lg text-ink text-base font-normal">
        </label>
        <div class="flex items-center gap-2 md:w-36">
          <button type="button" data-medicine-id="${medicine.id}" aria-label="One pack less of ${medicine.name}" class="minus-button w-11 h-11 rounded-lg border border-gray-300 bg-white text-xl">−</button>
          <span class="w-10 text-center text-lg font-extrabold">${row.packs}</span>
          <button type="button" data-medicine-id="${medicine.id}" aria-label="One pack more of ${medicine.name}" class="plus-button w-11 h-11 rounded-lg border border-gray-300 bg-white text-xl">+</button>
        </div>
      </div>

      <span class="hidden md:block md:w-28 shrink-0">${statusBadgeHtml(row.packs)}</span>
    </div>
  `;
}

// The − and + buttons and the price boxes (each knows its medicine from data-medicine-id).
function addRowEvents() {
  for (const button of document.querySelectorAll('.minus-button')) {
    button.addEventListener('click', function () {
      const row = findRow(button.dataset.medicineId);
      row.packs = Math.max(row.packs - 1, 0);   // never below 0
      showList();
    });
  }

  for (const button of document.querySelectorAll('.plus-button')) {
    button.addEventListener('click', function () {
      const row = findRow(button.dataset.medicineId);
      row.packs = row.packs + 1;
      showList();
    });
  }

  // For prices we do not redraw the list while typing (that would move the cursor out of the box).
  for (const input of document.querySelectorAll('.price-input')) {
    input.addEventListener('input', function () {
      const row = findRow(input.dataset.medicineId);
      row.price = Number(input.value);
      showSaveButton();
    });
  }
}


// ---------- Save ----------

// "No changes" (grey, can't press) or "Save 2 changes".
function showSaveButton() {
  let count = 0;
  for (const row of rows) {
    if (isChanged(row)) {
      count = count + 1;
    }
  }

  const button = document.getElementById('save-button');
  if (count === 0) {
    button.textContent = 'No changes';
    button.disabled = true;
  } else if (count === 1) {
    button.textContent = 'Save 1 change';
    button.disabled = false;
  } else {
    button.textContent = 'Save ' + count + ' changes';
    button.disabled = false;
  }
}

// Green message, or red when isError is true.
function showMessage(text, isError) {
  const box = document.getElementById('save-message');
  box.textContent = text;
  box.classList.remove('hidden', 'bg-green-50', 'text-green-800', 'bg-red-50', 'text-red-700');
  if (isError) {
    box.classList.add('bg-red-50', 'text-red-700');
  } else {
    box.classList.add('bg-green-50', 'text-green-800');
  }
}

document.getElementById('save-button').addEventListener('click', function () {
  // First check every changed price.
  for (const row of rows) {
    if (isChanged(row) && row.price <= 0) {
      showMessage('Please enter a price for ' + row.medicine.name + '.', true);
      return;
    }
  }

  // Save each changed row. Remember which medicines came back in stock (0 packs before, some now).
  const backInStock = [];
  let savedCount = 0;
  for (const row of rows) {
    if (isChanged(row)) {
      if (row.savedPacks === 0 && row.packs > 0) {
        backInStock.push(row.medicine.id);
      }
      setStock(pharmacyId, row.medicine.id, row.price, row.packs);
      savedCount = savedCount + 1;
    }
  }

  loadRows();
  showList();
  let changesText = savedCount + ' changes';
  if (savedCount === 1) {
    changesText = '1 change';
  }
  showMessage('Saved ' + changesText + '. Patients see the new stock now.', false);
  showWaitingNotices(backInStock);
});


// ---------- The search box ----------
document.getElementById('search-input').addEventListener('input', function () {
  searchText = document.getElementById('search-input').value;
  showList();
});


// ---------- Add a medicine ----------
function showAddForm() {
  const box = document.getElementById('add-medicine');

  // Medicines in the MediFind catalogue that this pharmacy does not list yet.
  let options = '';
  for (const medicine of medicines) {
    if (getStock(pharmacyId, medicine.id) === null) {
      let selected = '';
      if (medicine.id === highlightId) {
        selected = 'selected';
      }
      options += `<option value="${medicine.id}" ${selected}>${medicine.name}</option>`;
    }
  }

  if (options === '') {
    box.innerHTML = '<p class="text-sm text-muted">You already list every medicine in the MediFind catalogue.</p>';
    return;
  }

  box.innerHTML = `
    <form id="add-form" class="flex flex-col gap-4">
      <label class="flex flex-col gap-1.5 text-sm font-semibold">
        Medicine from the MediFind catalogue
        <select id="add-select" class="h-12 px-3 bg-white border border-gray-300 rounded-xl text-base font-normal">${options}</select>
      </label>
      <p id="add-details" class="bg-portal rounded-xl p-3 text-sm leading-relaxed"></p>
      <div class="flex gap-3">
        <label class="flex-1 flex flex-col gap-1.5 text-sm font-semibold">
          Price (₦)
          <input id="add-price" type="number" min="1" placeholder="0" class="w-full h-12 px-3 bg-white border border-gray-300 rounded-xl text-base font-normal">
        </label>
        <label class="flex-1 flex flex-col gap-1.5 text-sm font-semibold">
          Packs
          <input id="add-packs" type="number" min="0" value="0" class="w-full h-12 px-3 bg-white border border-gray-300 rounded-xl text-base font-normal">
        </label>
      </div>
      <button type="submit" class="h-12 rounded-xl bg-brand text-white font-bold">Add to my stock</button>
    </form>
  `;

  showAddDetails();
  document.getElementById('add-select').addEventListener('change', showAddDetails);
  document.getElementById('add-form').addEventListener('submit', addToMyStock);
}

// The grey box under the dropdown: generic name, brand, and if it needs a prescription.
function showAddDetails() {
  const medicine = getMedicine(document.getElementById('add-select').value);
  let prescription = 'No prescription needed';
  if (medicine.needsPrescription) {
    prescription = '<strong class="text-orange-800">Prescription needed</strong>';
  }
  document.getElementById('add-details').innerHTML = `
    Generic: ${medicine.generic} · Brand: ${medicine.brand}<br>
    ${medicine.form}, ${medicine.pack} · ${prescription}
  `;
}

// (Not called addMedicine: data.js has an addMedicine() for the admin catalogue.)
function addToMyStock(event) {
  // Stop the browser from reloading the page.
  event.preventDefault();

  const medicineId = Number(document.getElementById('add-select').value);
  const price = Number(document.getElementById('add-price').value);
  const packs = Number(document.getElementById('add-packs').value);

  if (price <= 0) {
    showMessage('Please enter a price for the new medicine.', true);
    return;
  }
  if (!Number.isInteger(packs) || packs < 0) {
    showMessage('Packs must be a whole number (0 or more).', true);
    return;
  }

  setStock(pharmacyId, medicineId, price, packs);

  // Add the new medicine to the list on the page. We don't reload the whole
  // list, so changes in other rows that are not saved yet are kept.
  rows.push({ medicine: getMedicine(medicineId), price: price, packs: packs, savedPrice: price, savedPacks: packs });
  sortRows();
  showList();
  showAddForm();
  showMessage(getMedicine(medicineId).name + ' added. Patients can find it now.', false);

  // Someone may already be waiting for it.
  if (packs > 0) {
    showWaitingNotices([medicineId]);
  }
}


// ---------- Ask the MediFind team to add a medicine ----------
// For a medicine that is not in the catalogue yet. The request shows up
// for the team on admin-catalogue.html.
document.getElementById('request-form').addEventListener('submit', function (event) {
  // Stop the browser from reloading the page.
  event.preventDefault();

  const name = document.getElementById('request-name').value.trim();
  const note = document.getElementById('request-note').value.trim();
  const message = document.getElementById('request-message');
  message.classList.remove('hidden', 'bg-green-50', 'text-green-800', 'bg-red-50', 'text-red-700');

  if (name === '') {
    message.textContent = 'Please write the name of the medicine.';
    message.classList.add('bg-red-50', 'text-red-700');
    return;
  }

  addCatalogueRequest(pharmacyId, name, note);
  document.getElementById('request-form').reset();

  // textContent, because the name was typed by the user.
  message.textContent = 'Sent to the MediFind team. Once they add ' + name + ' to the catalogue, you can list it here.';
  message.classList.add('bg-green-50', 'text-green-800');
});
