// ============================================================
// Admin: Medicine catalogue (admin-catalogue.html)
//
// The one shared list of medicines. Pharmacies can only list medicines
// from this list, so every pharmacy names a medicine the same way.
// The team can search it, add a medicine, and answer pharmacies that
// asked for a medicine to be added.
// ============================================================


let activeCategory = 'All';   // which category button is on
let searchText = '';          // what is typed in the search box
let reviewingRequest = null;  // the pharmacy request being added (null if none)

showAdminNav('catalogue', 'Medicine catalogue');
showCategoryChips();
showCategoryOptions();
showCatalogue();
showRequests();
drawIcons();


// ---------- Categories ----------

// Every category used in the catalogue, in the order they first appear.
function categoryList() {
  const list = [];
  for (const medicine of medicines) {
    if (!list.includes(medicine.category)) {
      list.push(medicine.category);
    }
  }
  return list;
}

// The "All", "Blood pressure", "Malaria"... buttons.
function showCategoryChips() {
  const names = ['All'].concat(categoryList());
  let html = '';
  for (const name of names) {
    let style = 'bg-white border-gray-300 text-ink';
    if (name === activeCategory) {
      style = 'bg-ink border-ink text-white';
    }
    html += `<button type="button" data-category="${name}" aria-pressed="${name === activeCategory}" class="category-chip shrink-0 h-11 px-4 rounded-full border text-sm font-bold whitespace-nowrap ${style}">${name}</button>`;
  }

  const box = document.getElementById('category-chips');
  box.innerHTML = html;

  for (const button of box.querySelectorAll('.category-chip')) {
    button.addEventListener('click', function () {
      activeCategory = button.dataset.category;
      showCategoryChips();
      showCatalogue();
    });
  }
}

// The category drop-down in the "Add a medicine" form.
function showCategoryOptions() {
  let html = '';
  for (const name of categoryList()) {
    html += `<option>${name}</option>`;
  }
  document.getElementById('add-category').innerHTML = html;
}


// ---------- The catalogue list ----------

function showCatalogue() {
  // Search first (searchMedicines in data.js also looks at "also searched as"),
  // then keep only the chosen category.
  let found = medicines;
  if (searchText.trim() !== '') {
    found = searchMedicines(searchText);
  }

  const shown = [];
  for (const medicine of found) {
    if (activeCategory === 'All' || medicine.category === activeCategory) {
      shown.push(medicine);
    }
  }

  let tableHtml = '';
  let cardsHtml = '';
  for (const medicine of shown) {
    tableHtml += tableRowHtml(medicine);
    cardsHtml += cardHtml(medicine);
  }
  document.getElementById('catalogue-table').innerHTML = tableHtml;
  document.getElementById('catalogue-cards').innerHTML = cardsHtml;

  // "Showing 3 of 10 medicines."
  let countText = medicines.length + ' medicines.';
  if (shown.length < medicines.length) {
    countText = 'Showing ' + shown.length + ' of ' + medicines.length + ' medicines.';
  }
  document.getElementById('catalogue-count').textContent = countText;

  // Nothing found: say so.
  const noResults = document.getElementById('no-results');
  noResults.classList.toggle('hidden', shown.length > 0);
  noResults.textContent = 'No medicine matches. You can add it with the form.';
}

// "Required" (orange) or "No" (grey).
function rxBadgeHtml(medicine) {
  if (medicine.needsPrescription) {
    return '<span class="text-xs font-bold rounded-md px-2 py-1 bg-orange-100 text-orange-900 whitespace-nowrap">Rx required</span>';
  }
  return '<span class="text-xs font-bold rounded-md px-2 py-1 bg-gray-100 text-gray-700 whitespace-nowrap">No Rx</span>';
}

// Safe text for the page, or a dash when the box was left empty.
function textOrDash(text) {
  if (text === '') {
    return '—';
  }
  return safeText(text);
}

// One row of the table (computers).
// Medicines added by the team are typed in, so their words go through safeText().
function tableRowHtml(medicine) {
  return `
    <tr class="border-b border-line last:border-b-0 align-top">
      <td class="py-3 pr-3">
        <p class="font-bold">${safeText(medicine.name)}</p>
        <p class="text-muted">${safeText(medicine.generic)}</p>
        <p class="text-xs text-muted mt-1">Also: ${textOrDash(medicine.alsoSearched)}</p>
      </td>
      <td class="py-3 pr-3">${textOrDash(medicine.brand)}</td>
      <td class="py-3 pr-3">${safeText(medicine.form)}<br><span class="text-muted whitespace-nowrap">${safeText(medicine.pack)}</span></td>
      <td class="py-3 pr-3">${rxBadgeHtml(medicine)}</td>
      <td class="py-3">${safeText(medicine.category)}</td>
    </tr>
  `;
}

// One card (phones).
function cardHtml(medicine) {
  return `
    <div class="border border-line rounded-xl p-4">
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="font-bold">${safeText(medicine.name)}</p>
          <p class="text-sm text-muted">${safeText(medicine.generic)}</p>
        </div>
        ${rxBadgeHtml(medicine)}
      </div>
      <p class="mt-2 text-sm"><span class="text-muted">Brands:</span> ${textOrDash(medicine.brand)}</p>
      <p class="text-sm"><span class="text-muted">Form:</span> ${safeText(medicine.form)}, ${safeText(medicine.pack)}</p>
      <p class="text-sm"><span class="text-muted">Category:</span> ${safeText(medicine.category)}</p>
      <p class="text-sm"><span class="text-muted">Also searched as:</span> ${textOrDash(medicine.alsoSearched)}</p>
    </div>
  `;
}

document.getElementById('search-input').addEventListener('input', function () {
  searchText = document.getElementById('search-input').value;
  showCatalogue();
});


// ---------- Messages ----------

function showMessage(text) {
  const box = document.getElementById('message');
  box.textContent = text;
  box.classList.remove('hidden');
}

function showAddError(text) {
  const box = document.getElementById('add-error');
  box.textContent = text;
  box.classList.remove('hidden');
}

// Hide the green message and the red error, so an old one does not stay on screen.
function hideMessages() {
  document.getElementById('message').classList.add('hidden');
  document.getElementById('add-error').classList.add('hidden');
}


// ---------- Add a medicine ----------
document.getElementById('add-form').addEventListener('submit', function (event) {
  // Stop the browser from reloading the page.
  event.preventDefault();
  hideMessages();

  const name = document.getElementById('add-name').value.trim();
  const generic = document.getElementById('add-generic').value.trim();
  const brand = document.getElementById('add-brand').value.trim();
  const pack = document.getElementById('add-pack').value.trim();
  const alsoSearched = document.getElementById('add-also').value.trim();

  if (name === '' || generic === '' || pack === '') {
    showAddError('Please fill in the name patients see, the generic name and the pack.');
    return;
  }

  // Medicine names are shown on many pages, inside HTML.
  // < > and " could break those pages, so we stop them here,
  // the one place medicine details are typed in.
  const allText = name + generic + brand + pack + alsoSearched;
  if (allText.includes('<') || allText.includes('>') || allText.includes('"')) {
    showAddError('Please don\'t use < > or " in medicine details.');
    return;
  }

  // The same name twice would confuse patients and pharmacies.
  for (const medicine of medicines) {
    if (medicine.name.toLowerCase() === name.toLowerCase()) {
      showAddError(name + ' is already in the catalogue.');
      return;
    }
  }

  // addMedicine() is in data.js. It gives the medicine its id and saves it.
  addMedicine({
    name: name,
    generic: generic,
    brand: brand,
    form: document.getElementById('add-form-type').value,
    pack: pack,
    category: document.getElementById('add-category').value,
    alsoSearched: alsoSearched,
    needsPrescription: document.getElementById('add-rx').checked
  });

  // If this answered a pharmacy's request, the request is done.
  if (reviewingRequest !== null) {
    removeCatalogueRequest(reviewingRequest.id);
    showMessage(name + ' added. ' + getPharmacy(reviewingRequest.pharmacyId).name + ' can list it now.');
  } else {
    showMessage(name + ' added. Pharmacies can list it now.');
  }

  // Empty the form, and show the new list.
  document.getElementById('add-form').reset();
  stopReview();
  showCatalogue();
  showRequests();
  showAdminNav('catalogue', 'Medicine catalogue');   // updates the requests count in the menu
  window.scrollTo(0, 0);
});


// ---------- Requests from pharmacies ----------

function showRequests() {
  const requests = getCatalogueRequests();
  document.getElementById('requests-title').textContent = 'Requests from pharmacies (' + requests.length + ')';

  if (requests.length === 0) {
    document.getElementById('requests-list').innerHTML = '<p class="py-3 text-sm text-muted">No requests right now.</p>';
    return;
  }

  let html = '';
  for (const request of requests) {
    // "today" or "2 Dec"
    let day = formatDay(request.requestedAt);
    if (isToday(request.requestedAt)) {
      day = 'today';
    }

    // The note is optional.
    let noteHtml = '';
    if (request.note !== '') {
      noteHtml = `<p class="mt-1 text-sm">"${safeText(request.note)}"</p>`;
    }

    // The name and note were typed by a pharmacy, so they go through safeText().
    html += `
      <div class="py-3 border-t border-line">
        <p class="font-bold">${safeText(request.name)}</p>
        <p class="text-sm text-muted">${getPharmacy(request.pharmacyId).name} · ${day}</p>
        ${noteHtml}
        <div class="mt-2 flex gap-2">
          <button type="button" data-request-id="${request.id}" class="review-button h-11 px-4 rounded-xl border border-line text-brand font-bold hover:border-brand-light">Review</button>
          <button type="button" data-request-id="${request.id}" class="decline-button h-11 px-4 rounded-xl text-red-700 font-semibold hover:bg-red-50">Decline</button>
        </div>
      </div>
    `;
  }

  const list = document.getElementById('requests-list');
  list.innerHTML = html;

  for (const button of list.querySelectorAll('.review-button')) {
    button.addEventListener('click', function () {
      const request = findRequest(button.dataset.requestId);
      // Someone may have answered it already (in another tab).
      // Then show the list and the menu count again.
      if (request === null) {
        showRequests();
        showAdminNav('catalogue', 'Medicine catalogue');
        return;
      }
      startReview(request);
    });
  }
  for (const button of list.querySelectorAll('.decline-button')) {
    button.addEventListener('click', function () {
      const request = findRequest(button.dataset.requestId);
      if (request === null) {
        showRequests();
        showAdminNav('catalogue', 'Medicine catalogue');
        return;
      }
      if (confirm('Decline the request for ' + request.name + '?')) {
        removeCatalogueRequest(request.id);
        if (reviewingRequest !== null && reviewingRequest.id === request.id) {
          stopReview();
        }
        hideMessages();
        showMessage('Request for ' + request.name + ' declined.');
        showRequests();
        showAdminNav('catalogue', 'Medicine catalogue');
      }
    });
  }
}

function findRequest(id) {
  for (const request of getCatalogueRequests()) {
    if (request.id === Number(id)) {
      return request;
    }
  }
  return null;
}

// "Review": put the requested name into the form, so the team can check and complete it.
function startReview(request) {
  hideMessages();
  reviewingRequest = request;
  document.getElementById('add-name').value = request.name;

  const banner = document.getElementById('request-banner');
  banner.innerHTML = `
    <p><strong>Request from ${getPharmacy(request.pharmacyId).name}.</strong> Check the name, fill in the rest, then add it.</p>
    <button type="button" id="cancel-review" class="mt-1 h-11 font-semibold text-brand underline">Cancel</button>
  `;
  banner.classList.remove('hidden');
  document.getElementById('cancel-review').addEventListener('click', function () {
    document.getElementById('add-form').reset();
    stopReview();
  });

  document.getElementById('add-section').scrollIntoView({ behavior: 'smooth' });
  document.getElementById('add-generic').focus({ preventScroll: true });
}

function stopReview() {
  reviewingRequest = null;
  document.getElementById('request-banner').classList.add('hidden');
}
