// ============================================================
// Reserve page (reserve.html)
//
// Opens as reserve.html?pharmacy=1&medicine=1
// The patient picks how many packs, checks their name and phone,
// adds a prescription photo if needed, and sends the reservation.
// ============================================================

const MAX_PACKS = 3;  // one patient can reserve at most 3 packs at a time

const params = new URLSearchParams(window.location.search);
const pharmacy = getPharmacy(params.get('pharmacy'));
const medicine = getMedicine(params.get('medicine'));

const form = document.getElementById('reserve-form');
const quantityBox = document.getElementById('quantity');
const nameBox = document.getElementById('name');
const prescriptionBox = document.getElementById('prescription');
const errorBox = document.getElementById('form-error');

// The stock line for this medicine at this pharmacy (price and packs left).
let item = null;
if (pharmacy !== null && medicine !== null) {
  item = getStock(pharmacy.id, medicine.id);
}


// ---------- Set up the page ----------

function startPage() {
  // Something is wrong: hide the form and explain why.
  if (pharmacy === null || medicine === null) {
    showCannotReserve('We could not find this medicine or pharmacy.');
    return;
  }
  if (item === null || item.packs === 0) {
    showCannotReserve(`${pharmacy.name} does not have ${medicine.name} in stock right now.`);
    return;
  }
  if (!pharmacy.isOpen) {
    showCannotReserve(`${pharmacy.name} is closed now (${pharmacy.hours}). Please try again when it opens.`);
    return;
  }
  if (!canReserve(pharmacy)) {
    showCannotReserve(`${pharmacy.name} is not taking reservations right now. Please try another pharmacy.`);
    return;
  }

  document.getElementById('back-link').href = `pharmacy.html?id=${pharmacy.id}&medicine=${medicine.id}`;

  showSummary();
  fillQuantityOptions();
  showTotal();

  // Fill in the patient's name so they do not have to type it.
  // (They can change it, e.g. if someone else will collect.) The phone is their account number.
  const user = getUser();
  nameBox.value = user.firstName + ' ' + user.lastName;
  document.getElementById('phone-text').textContent = user.phone;

  if (medicine.needsPrescription) {
    document.getElementById('prescription-section').classList.remove('hidden');
  }
}


function showCannotReserve(message) {
  document.getElementById('reserve-area').classList.add('hidden');
  const box = document.getElementById('cannot-reserve');
  box.innerHTML = `
    <p class="font-bold">You cannot reserve this right now</p>
    <p class="text-sm text-muted mt-1">${message}</p>
    <a href="home.html" class="inline-block mt-4 text-brand font-semibold underline">Search again</a>
  `;
  box.classList.remove('hidden');
}


// The card that says what is being reserved and where.
function showSummary() {
  let rxText = '';
  if (medicine.needsPrescription) {
    rxText = `<span class="text-xs font-bold px-2 py-1 rounded-full bg-orange-100 text-orange-900">Prescription needed</span>`;
  }

  document.getElementById('summary').innerHTML = `
    <p class="text-sm text-muted">You are reserving</p>
    <div class="flex flex-wrap items-center gap-2 mt-1">
      <p class="text-lg font-bold">${medicine.name}</p>
      ${rxText}
    </div>
    <p class="text-sm text-muted">${medicine.form}, ${medicine.pack} · ${formatNaira(item.price)} each</p>
    <div class="border-t border-line mt-4 pt-4 flex items-start gap-3">
      <span class="w-10 h-10 shrink-0 rounded-xl bg-mint text-brand font-bold text-sm flex items-center justify-center">${pharmacy.initials}</span>
      <div>
        <p class="font-semibold">${pharmacy.name}</p>
        <p class="text-sm text-muted">${pharmacy.address}</p>
        <p class="text-sm text-muted">${pharmacy.distanceKm} km away · ${pharmacy.hours}</p>
      </div>
    </div>
  `;
}


// Options 1, 2, 3 (or fewer if the pharmacy has fewer packs left).
function fillQuantityOptions() {
  const most = Math.min(MAX_PACKS, item.packs);
  let html = '';
  for (let count = 1; count <= most; count++) {
    let word = 'packs';
    if (count === 1) {
      word = 'pack';
    }
    html += `<option value="${count}">${count} ${word}</option>`;
  }
  quantityBox.innerHTML = html;
}


// Total price = price of one pack × number of packs.
function showTotal() {
  const quantity = Number(quantityBox.value);
  document.getElementById('total').textContent = formatNaira(item.price * quantity);
}

quantityBox.addEventListener('change', showTotal);


// Show a small preview of the photo the patient picked.
// URL.createObjectURL gives a temporary link to the picked file so <img> can show it.
prescriptionBox.addEventListener('change', function () {
  const preview = document.getElementById('prescription-preview');
  const file = prescriptionBox.files[0];
  if (file) {
    preview.src = URL.createObjectURL(file);
    preview.classList.remove('hidden');
  } else {
    preview.classList.add('hidden');
  }
});


// ---------- Checking and sending the form ----------

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove('hidden');
}

form.addEventListener('submit', function (event) {
  // Stop the browser from reloading the page. We handle the form ourselves.
  event.preventDefault();
  errorBox.classList.add('hidden');

  const name = nameBox.value.trim();
  const hasPhoto = prescriptionBox.files.length > 0;

  if (name === '') {
    showError('Please enter your name.');
    return;
  }
  if (medicine.needsPrescription && !hasPhoto) {
    showError('Please add a photo of your prescription.');
    return;
  }

  // Save the reservation. (The photo itself is not saved yet:
  // when the backend is ready, it will be uploaded with the reservation.)
  // Make a pickup code. If (by bad luck) that code is already used, make another one.
  let code = makeCode();
  while (findReservation(code) !== null) {
    code = makeCode();
  }

  addReservation({
    code: code,
    medicineId: medicine.id,
    pharmacyId: pharmacy.id,
    quantity: Number(quantityBox.value),
    price: item.price,               // price of ONE pack
    name: name,
    phone: getUser().phone,          // the account's number: this is how "My reservations" finds it
    hasPrescription: hasPhoto,
    status: 'pending',
    createdAt: Date.now(),
    confirmedAt: null
  });

  // Go to the page that shows the new reservation.
  window.location.href = 'reservation.html?code=' + code;
});


// ---------- When the page opens ----------

showHeader('search');
expireOldReservations();
showTabBar('search');
startPage();
drawIcons();
