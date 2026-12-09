// ============================================================
// Pharmacy portal: reservations queue (portal-queue.html)
//
// Three tabs:
//   New               -> requests waiting for the pharmacist (approve or decline)
//   Ready for pickup  -> approved, the pack is on hold for 3 hours (check code, collect)
//   Done today        -> collected, declined, expired or cancelled today
//
// The address says what is open, for example:
//   portal-queue.html?tab=ready&code=MF-5940
// ============================================================

const pharmacy = getPharmacy(portalUser.pharmacyId);

// Requests older than 30 minutes and holds older than 3 hours expire first.
expireOldReservations();

const params = new URLSearchParams(window.location.search);
let currentTab = params.get('tab') || 'new';
let selectedCode = params.get('code');
let message = '';  // the green message after an action

// If we came with a code (e.g. "Review" on the dashboard), open the right tab for it.
if (selectedCode !== null) {
  const reservation = findReservation(selectedCode);
  if (reservation === null || reservation.pharmacyId !== pharmacy.id) {
    selectedCode = null;
  } else if (reservation.status === 'pending') {
    currentTab = 'new';
  } else if (reservation.status === 'confirmed') {
    currentTab = 'ready';
  } else {
    currentTab = 'done';
  }
}


// ---------- Which reservations go in which tab ----------

// Finished today: collected, declined, expired or cancelled.
function doneToday() {
  const done = [];
  for (const reservation of getReservations()) {
    const finished = reservation.status !== 'pending' && reservation.status !== 'confirmed';
    const when = reservation.collectedAt || reservation.createdAt;
    if (reservation.pharmacyId === pharmacy.id && finished && isToday(when)) {
      done.push(reservation);
    }
  }
  return done;
}

function listForTab(tab) {
  if (tab === 'new') {
    return pharmacyReservations(pharmacy.id, 'pending');
  }
  if (tab === 'ready') {
    return pharmacyReservations(pharmacy.id, 'confirmed');
  }
  return doneToday();
}

const statusText = {
  collected: 'Collected',
  rejected: 'Declined',
  expired: 'Expired',
  cancelled: 'Cancelled by patient'
};


// ---------- Tabs ----------

function showTabs() {
  const tabs = [
    { key: 'new', text: 'New' },
    { key: 'ready', text: 'Ready for pickup' },
    { key: 'done', text: 'Done today' }
  ];

  let html = '';
  for (const tab of tabs) {
    let style = 'bg-white border border-line text-ink';
    if (tab.key === currentTab) {
      style = 'bg-brand text-white';
    }
    const count = listForTab(tab.key).length;
    html += `<a href="portal-queue.html?tab=${tab.key}" class="shrink-0 h-11 px-4 rounded-full font-semibold flex items-center ${style}">${tab.text} (${count})</a>`;
  }
  document.getElementById('tabs').innerHTML = html;

  // The pickup-code box only belongs on the "Ready for pickup" tab.
  if (currentTab === 'ready') {
    document.getElementById('code-form').classList.remove('hidden');
  } else {
    document.getElementById('code-form').classList.add('hidden');
  }
}


// ---------- The list ----------

function showList() {
  const list = listForTab(currentTab);

  // Nothing open yet? Open the first one (not on the "Done today" tab).
  if (selectedCode === null && list.length > 0 && currentTab !== 'done') {
    selectedCode = list[0].code;
  }

  if (list.length === 0) {
    let emptyText = 'No new requests. They show up here as soon as a patient reserves.';
    if (currentTab === 'ready') {
      emptyText = 'No packs on hold right now.';
    } else if (currentTab === 'done') {
      emptyText = 'Nothing finished yet today.';
    }
    document.getElementById('list').innerHTML = `<p class="bg-white border border-line rounded-2xl p-5 text-sm text-muted">${emptyText}</p>`;
    return;
  }

  let html = '';
  for (const reservation of list) {
    const medicine = getMedicine(reservation.medicineId);

    // What the right side and the bottom line of the card say depends on the tab.
    let rightText = '';
    let bottomText = '';
    if (currentTab === 'new') {
      const left = minutesLeft(reservation.createdAt + CONFIRM_TIME);
      let leftStyle = 'text-ink';
      if (left < 15) {
        leftStyle = 'text-orange-800';
      }
      rightText = `<span class="text-sm font-bold ${leftStyle}">${left} min left</span>`;
      if (medicine.needsPrescription) {
        bottomText = `<span class="text-sm font-semibold text-orange-800">Prescription to check</span>`;
      } else {
        bottomText = `<span class="text-sm font-semibold">No prescription needed</span>`;
      }
    } else if (currentTab === 'ready') {
      rightText = `<span class="text-sm font-bold">Until ${formatTime(reservation.confirmedAt + HOLD_TIME)}</span>`;
      bottomText = `<span class="text-sm text-muted">${formatNaira(reservation.price * reservation.quantity)} to collect</span>`;
    } else {
      rightText = `<span class="text-xs font-bold px-2 py-1 rounded-full bg-portal">${statusText[reservation.status]}</span>`;
      if (reservation.declineReason) {
        bottomText = `<span class="text-sm text-muted">${safeText(reservation.declineReason)}</span>`;
      }
    }

    let cardStyle = 'border-line bg-white';
    if (reservation.code === selectedCode) {
      cardStyle = 'border-brand bg-mint/40';
    }

    // Each card is a link: opening it reloads the page with ?code=...
    html += `
      <a href="portal-queue.html?tab=${currentTab}&code=${reservation.code}" class="block border ${cardStyle} rounded-2xl p-4">
        <span class="flex items-start justify-between gap-3">
          <span>
            <span class="block font-bold">${medicine.name} × ${reservation.quantity}</span>
            <span class="block text-sm text-muted">${safeText(reservation.name)} · ${reservation.code}</span>
          </span>
          ${rightText}
        </span>
        ${bottomText}
      </a>
    `;
  }
  document.getElementById('list').innerHTML = html;
}


// ---------- The open reservation ----------

function showDetail() {
  const box = document.getElementById('detail');
  box.innerHTML = '';
  if (selectedCode === null || currentTab === 'done') {
    return;
  }
  const reservation = findReservation(selectedCode);
  if (reservation === null) {
    return;
  }
  if (reservation.status === 'pending') {
    showRequestDetail(reservation);
  } else if (reservation.status === 'confirmed') {
    showPickupDetail(reservation);
  }
}


// A new request: check it, then approve or decline.
function showRequestDetail(reservation) {
  const medicine = getMedicine(reservation.medicineId);
  const item = getStock(pharmacy.id, medicine.id);
  const left = minutesLeft(reservation.createdAt + CONFIRM_TIME);
  const total = reservation.price * reservation.quantity;

  // How many packs are on the shelf.
  let packs = 0;
  if (item !== null) {
    packs = item.packs;
  }
  let shelfText = `<p class="text-sm text-muted mt-3">On your shelf: <strong class="text-ink">${packs} packs</strong></p>`;
  if (packs < reservation.quantity) {
    shelfText = `<p class="text-sm font-semibold text-orange-800 bg-orange-50 rounded-xl px-4 py-3 mt-3">Only ${packs} packs on your shelf. Please update your stock if this is wrong.</p>`;
  }

  // Prescription medicines: photo + checklist. Approve only works when every box is ticked.
  let prescriptionHtml = '';
  if (medicine.needsPrescription) {
    prescriptionHtml = `
      <div class="grid sm:grid-cols-2 gap-4 mt-5">
        <div class="aspect-[4/3] rounded-xl bg-portal border border-line flex flex-col items-center justify-center text-muted text-sm gap-2">
          <i data-lucide="file-text" class="w-8 h-8"></i>
          Prescription photo
        </div>
        <div>
          <p class="font-semibold">Check before approving</p>
          <label class="flex items-center gap-3 min-h-11 cursor-pointer"><input type="checkbox" class="rx-check w-5 h-5 shrink-0 accent-brand"> Patient name matches</label>
          <label class="flex items-center gap-3 min-h-11 cursor-pointer"><input type="checkbox" class="rx-check w-5 h-5 shrink-0 accent-brand"> ${medicine.name}, exact strength</label>
          <label class="flex items-center gap-3 min-h-11 cursor-pointer"><input type="checkbox" class="rx-check w-5 h-5 shrink-0 accent-brand"> Signed and dated by a prescriber</label>
          <p class="text-xs text-muted mt-1">The photo is private and deleted after 30 days.</p>
        </div>
      </div>
    `;
  }

  document.getElementById('detail').innerHTML = `
    <div class="bg-white border border-line rounded-2xl p-5 md:p-6">
      <div class="flex items-start justify-between gap-3">
        <p class="text-sm text-muted">Reservation ${reservation.code} · received ${formatTime(reservation.createdAt)}</p>
        <span class="shrink-0 text-sm font-bold px-3 py-1 rounded-full bg-orange-50 text-orange-800">${left} min left</span>
      </div>
      <h2 class="text-2xl font-bold mt-1">${medicine.name} × ${reservation.quantity}</h2>
      <p class="text-muted mt-1">${safeText(reservation.name)} · ${hidePhone(reservation.phone)} · ${formatNaira(total)} to pay at the counter</p>
      ${shelfText}
      ${prescriptionHtml}

      <div class="flex flex-col sm:flex-row gap-3 mt-6">
        <button id="approve-button" type="button" class="h-12 px-5 rounded-xl bg-brand-light text-white font-bold disabled:opacity-40">Approve and hold for 3 hours</button>
        <button id="decline-button" type="button" class="h-12 px-5 rounded-xl border border-red-200 text-red-700 font-bold">Decline</button>
      </div>

      <!-- Shown after "Decline" is tapped: the patient is told the reason -->
      <div id="decline-area" class="hidden mt-5 border-t border-line pt-5">
        <p class="font-semibold">Why are you declining?</p>
        <label class="flex items-center gap-3 min-h-11 cursor-pointer"><input type="radio" name="reason" value="Out of stock at the pharmacy" class="w-5 h-5 shrink-0 accent-brand"> Out of stock</label>
        <label class="flex items-center gap-3 min-h-11 cursor-pointer"><input type="radio" name="reason" value="Prescription is not valid" class="w-5 h-5 shrink-0 accent-brand"> Prescription is not valid</label>
        <label class="flex items-center gap-3 min-h-11 cursor-pointer"><input type="radio" name="reason" value="Prescription photo is not clear. Please reserve again with a clearer photo." class="w-5 h-5 shrink-0 accent-brand"> Prescription photo is not clear</label>
        <label class="flex items-center gap-3 min-h-11 cursor-pointer"><input type="radio" name="reason" value="The pharmacist could not confirm this request" class="w-5 h-5 shrink-0 accent-brand"> Other reason</label>
        <p id="decline-error" class="hidden text-sm font-semibold text-red-700 mt-2">Please pick a reason.</p>
        <button id="confirm-decline" type="button" class="mt-3 h-12 px-5 rounded-xl bg-red-700 text-white font-bold">Decline and tell the patient</button>
      </div>
    </div>
  `;

  const approveButton = document.getElementById('approve-button');

  // Prescription checklist: approve is only possible when all boxes are ticked.
  const checks = document.querySelectorAll('.rx-check');
  if (checks.length > 0) {
    approveButton.disabled = true;
    for (const check of checks) {
      check.addEventListener('change', function () {
        let allTicked = true;
        for (const box of checks) {
          if (!box.checked) {
            allTicked = false;
          }
        }
        approveButton.disabled = !allTicked;
      });
    }
  }

  approveButton.addEventListener('click', function () {
    // The request may have expired while the page was open.
    if (findReservation(reservation.code).status !== 'pending') {
      message = 'This request is no longer waiting (it may have expired).';
    } else {
      updateReservationStatus(reservation.code, 'confirmed');
      message = `Approved. ${reservation.name} gets pickup code ${reservation.code} by SMS. The pack is held until ${formatTime(Date.now() + HOLD_TIME)}.`;
    }
    selectedCode = null;
    showQueue();
  });

  document.getElementById('decline-button').addEventListener('click', function () {
    document.getElementById('decline-area').classList.remove('hidden');
  });

  document.getElementById('confirm-decline').addEventListener('click', function () {
    const chosen = document.querySelector('input[name="reason"]:checked');
    if (chosen === null) {
      document.getElementById('decline-error').classList.remove('hidden');
      return;
    }
    declineReservation(reservation.code, chosen.value);
    message = `Declined. ${reservation.name} has been told why by SMS.`;
    selectedCode = null;
    showQueue();
  });
}


// Approved and on hold: the patient comes, shows the code and pays.
function showPickupDetail(reservation) {
  const medicine = getMedicine(reservation.medicineId);
  const holdEnds = reservation.confirmedAt + HOLD_TIME;
  const total = reservation.price * reservation.quantity;

  document.getElementById('detail').innerHTML = `
    <div class="bg-white border border-line rounded-2xl p-5 md:p-6">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-sm font-bold px-3 py-1 rounded-full bg-brand text-white whitespace-nowrap">Ready for pickup</span>
        <span class="text-sm text-muted">On hold until ${formatTime(holdEnds)} · ${formatMinutes(minutesLeft(holdEnds))} left</span>
      </div>
      <p class="text-sm text-muted mt-5">Pickup code</p>
      <p class="text-4xl font-extrabold tracking-wider text-brand">${reservation.code}</p>
      <h2 class="text-xl font-bold mt-4">${medicine.name} × ${reservation.quantity}</h2>
      <p class="text-muted mt-1">${safeText(reservation.name)} · ${hidePhone(reservation.phone)}</p>
      <p class="mt-4 bg-mint rounded-xl px-4 py-3">Collect <strong>${formatNaira(total)}</strong> at the counter (${formatNaira(reservation.price)} × ${reservation.quantity}).</p>
      <button id="collect-button" type="button" class="mt-5 w-full sm:w-auto h-12 px-5 rounded-xl bg-brand-light text-white font-bold">Patient collected and paid</button>
      <p class="text-xs text-muted mt-2">Your stock goes down by ${reservation.quantity} when you tap this.</p>
    </div>
  `;

  document.getElementById('collect-button').addEventListener('click', function () {
    collectReservation(reservation.code);
    message = `Done. ${reservation.code} is collected and your stock is updated.`;
    const item = getStock(pharmacy.id, medicine.id);
    if (item !== null) {
      message = `Done. ${medicine.name}: ${item.packs} packs left on your shelf.`;
    }
    selectedCode = null;
    showQueue();
  });
}


// ---------- "Check a pickup code" box ----------

document.getElementById('code-form').addEventListener('submit', function (event) {
  event.preventDefault();
  const errorBox = document.getElementById('code-error');
  errorBox.classList.add('hidden');

  // Accept "5940", "mf-5940" or "MF-5940".
  let code = document.getElementById('code-input').value.trim().toUpperCase();
  if (!code.startsWith('MF-')) {
    code = 'MF-' + code;
  }

  const reservation = findReservation(code);
  if (reservation === null || reservation.pharmacyId !== pharmacy.id) {
    errorBox.textContent = 'No reservation with code ' + code + ' at this pharmacy.';
    errorBox.classList.remove('hidden');
    return;
  }
  if (reservation.status !== 'confirmed') {
    errorBox.textContent = code + ' is not ready for pickup (it is ' + reservation.status + ').';
    errorBox.classList.remove('hidden');
    return;
  }

  selectedCode = code;
  showQueue();
});


// ---------- Draw everything ----------

function showQueue() {
  showPortalNav('queue', 'Reservations');
  showTabs();
  showList();
  showDetail();

  const messageBox = document.getElementById('message');
  if (message === '') {
    messageBox.classList.add('hidden');
  } else {
    messageBox.textContent = message;
    messageBox.classList.remove('hidden');
  }
  drawIcons();
}

showQueue();

// On phones the open reservation is below the list, so scroll down to it
// when one was picked from the list or from the dashboard.
if (params.get('code') !== null && window.innerWidth < 1024) {
  document.getElementById('detail').scrollIntoView();
}

// Keep the counts and "min left" numbers fresh (the open reservation is left alone,
// so ticked boxes are not lost).
setInterval(function () {
  expireOldReservations();
  showPortalNav('queue', 'Reservations');
  showTabs();
  showList();
  drawIcons();
}, ONE_MINUTE);
