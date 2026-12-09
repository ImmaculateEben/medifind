// ============================================================
// Reservation page (reservation.html?code=MF-4827)
//
// Shows the pickup code and status of one reservation, the
// pharmacy (with Call and Directions), the order and a timeline.
//
// Status can be: pending, confirmed, rejected, expired, cancelled
// or collected. Each one gets its own card at the top.
// ============================================================


// Read the code from the address, e.g. reservation.html?code=MF-4827
const params = new URLSearchParams(window.location.search);
const code = params.get('code');

// How long the pharmacy has to reply, and how long the pack is held, in minutes.
const confirmMinutes = CONFIRM_TIME / ONE_MINUTE; // 30
const holdMinutes = HOLD_TIME / ONE_MINUTE;       // 180

showPage();

// Draw the page again every minute, so the countdown stays correct.
// Each redraw replaces the old buttons with new ones, so adding
// their click events again (in addButtonEvents) does not double them.
setInterval(showPage, ONE_MINUTE);


// ---------- Draw the whole page ----------
function showPage() {
  // Reservations whose time ran out become 'expired' (see data.js).
  expireOldReservations();

  showHeader('reservations');
  showTabBar('reservations');

  const reservation = findReservation(code);
  const box = document.getElementById('reservation');

  // Wrong or missing code in the address.
  if (reservation === null) {
    box.innerHTML = `
      <section class="mt-2 bg-white border border-line rounded-2xl p-6 flex flex-col items-center gap-3 text-center">
        <h1 class="text-xl font-bold">We could not find this reservation</h1>
        <p class="text-muted">Check the code, or open the reservation from your list.</p>
        <a href="my-reservations.html" class="h-12 px-6 flex items-center rounded-xl bg-brand-light text-white font-bold">Go to my reservations</a>
      </section>
    `;
    return;
  }

  const medicine = getMedicine(reservation.medicineId);
  const pharmacy = getPharmacy(reservation.pharmacyId);

  // Two columns on desktop. On phones the right column goes under the left one.
  box.innerHTML = `
    <div class="mt-2 flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
      <div class="flex flex-col gap-4 md:flex-1">
        ${statusCardHtml(reservation, medicine, pharmacy)}
        ${pharmacyCardHtml(pharmacy)}
        ${orderCardHtml(reservation, medicine)}
        ${whatToBringHtml(reservation)}
      </div>
      <div class="flex flex-col gap-4 md:w-80 md:shrink-0">
        ${timelineHtml(reservation)}
        <p class="flex gap-2 items-start text-sm font-semibold text-amber-800">
          <i data-lucide="triangle-alert" class="w-4 h-4 mt-0.5 shrink-0"></i>
          Do not switch medicines without pharmacist approval.
        </p>
        ${cancelButtonHtml(reservation)}
        ${demoBoxHtml(reservation)}
      </div>
    </div>
  `;

  // The buttons are new HTML, so we add their click events again.
  addButtonEvents();
  drawIcons();
}


// ---------- The big card at the top (one for each status) ----------
function statusCardHtml(reservation, medicine, pharmacy) {
  if (reservation.status === 'pending') {
    return pendingCardHtml(reservation, pharmacy);
  }
  if (reservation.status === 'confirmed') {
    return confirmedCardHtml(reservation);
  }
  if (reservation.status === 'rejected') {
    return rejectedCardHtml(reservation, medicine);
  }
  if (reservation.status === 'expired') {
    return expiredCardHtml(reservation, medicine, pharmacy);
  }
  if (reservation.status === 'cancelled') {
    return cancelledCardHtml(reservation);
  }
  if (reservation.status === 'collected') {
    return collectedCardHtml(reservation);
  }

  // Any other status is a mistake in the saved data.
  return `
    <section class="bg-white border border-line rounded-2xl p-5 md:p-8">
      <h1 class="text-xl font-bold">We could not read this reservation</h1>
      <p class="mt-2 text-muted">Please call the pharmacy to check its status.</p>
    </section>
  `;
}


// Waiting for the pharmacy to reply (they have 30 minutes).
function pendingCardHtml(reservation, pharmacy) {
  const replyBy = reservation.createdAt + CONFIRM_TIME;
  const left = minutesLeft(replyBy);

  // How much of the 30 minutes has gone, as a percent for the bar.
  const percentGone = 100 - Math.round(left / confirmMinutes * 100);

  let checking = 'their stock';
  if (reservation.hasPrescription) {
    checking = 'your prescription';
  }

  return `
    <section class="bg-white border border-line rounded-2xl p-5 md:p-8 flex flex-col gap-3">
      <span class="self-start bg-blue-50 text-blue-900 text-sm font-bold rounded-full px-3 py-1">Waiting for pharmacy</span>
      <h1 class="text-2xl md:text-3xl font-extrabold">${pharmacy.name} is checking ${checking}</h1>
      <p class="text-muted leading-relaxed">
        They will reply by <strong class="text-ink">${formatTime(replyBy)}</strong> (within 30 minutes).
        Your pickup code works once they confirm, and we also send it by SMS.
        You do not need to keep this page open.
      </p>
      <p class="font-semibold">${formatMinutes(left)} left for the pharmacy to reply</p>
      <div class="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div class="h-full bg-blue-600" style="width: ${percentGone}%"></div>
      </div>
      <p class="text-sm text-muted">Reservation code: <strong class="font-mono text-ink">${safeText(reservation.code)}</strong></p>
    </section>
  `;
}


// Confirmed: show the pickup code and the 3-hour countdown.
function confirmedCardHtml(reservation) {
  const holdEnds = reservation.confirmedAt + HOLD_TIME;
  const left = minutesLeft(holdEnds);

  // How much of the 3 hours is left, as a percent for the bar.
  const percentLeft = Math.round(left / holdMinutes * 100);

  return `
    <section class="bg-brand text-white rounded-2xl p-5 md:p-8 flex flex-col gap-4">
      <span class="self-start bg-white text-brand text-sm font-bold rounded-full px-3 py-1">Confirmed · ready</span>
      <div class="text-center">
        <p class="text-sm text-white/80">Show this code at the counter</p>
        <p class="mt-2 bg-white text-brand rounded-xl py-3 font-mono text-4xl md:text-5xl font-extrabold tracking-widest">${safeText(reservation.code)}</p>
      </div>
      <div class="bg-white/10 rounded-xl p-4 flex flex-col gap-2">
        <p class="text-lg font-bold">${formatMinutes(left)} left to collect</p>
        <p class="text-sm text-white/80">Held until ${formatTime(holdEnds)}</p>
        <div class="h-2.5 bg-white/20 rounded-full overflow-hidden">
          <div class="h-full bg-emerald-200" style="width: ${percentLeft}%"></div>
        </div>
        <p class="text-sm text-white/80 leading-relaxed">If you do not collect by ${formatTime(holdEnds)}, the reservation expires and the pack goes back on the shelf.</p>
      </div>
    </section>
  `;
}


// The pharmacy declined.
function rejectedCardHtml(reservation, medicine) {
  // Only offer a new prescription photo if this medicine needed one.
  let tryAgainLink = '';
  if (reservation.hasPrescription) {
    tryAgainLink = `
      <a href="reserve.html?pharmacy=${reservation.pharmacyId}&medicine=${reservation.medicineId}" class="min-h-12 py-2 px-3 flex items-center justify-center text-center rounded-xl border-2 border-line text-brand font-bold">Send a clearer prescription photo</a>
    `;
  }

  // The pharmacist's reason, if they gave one (typed in the portal, so made safe).
  let reasonHtml = '';
  if (reservation.declineReason) {
    reasonHtml = `
      <p class="bg-red-50 rounded-xl p-4 text-sm leading-relaxed"><strong>Reason from the pharmacy:</strong><br>${safeText(reservation.declineReason)}</p>
    `;
  }

  return `
    <section class="bg-white border-2 border-red-200 rounded-2xl p-5 md:p-8 flex flex-col gap-3">
      <span class="self-start bg-red-50 text-red-700 text-sm font-bold rounded-full px-3 py-1">Not confirmed</span>
      <h1 class="text-2xl md:text-3xl font-extrabold">The pharmacy could not confirm this reservation</h1>
      ${reasonHtml}
      <p class="text-muted">Nothing was charged and no stock was held.</p>
      ${otherPharmaciesLinkHtml(medicine)}
      ${tryAgainLink}
    </section>
  `;
}


// Time ran out: either the 3-hour hold ended, or the pharmacy never replied.
function expiredCardHtml(reservation, medicine, pharmacy) {
  let title = '';
  let text = '';

  // confirmedAt is empty (null) if the pharmacy never confirmed.
  if (reservation.confirmedAt) {
    title = 'Your 3-hour hold ended at ' + formatTime(reservation.confirmedAt + HOLD_TIME);
    text = 'The pack was released for other patients. If you still need ' + medicine.name + ', you can reserve it again.';
  } else {
    title = 'The pharmacy did not reply in time';
    text = pharmacy.name + ' did not confirm within 30 minutes, so the request was closed. Nothing was charged.';
  }

  return `
    <section class="bg-white border border-line rounded-2xl p-5 md:p-8 flex flex-col gap-3">
      <span class="self-start bg-gray-100 text-gray-700 text-sm font-bold rounded-full px-3 py-1">Expired</span>
      <h1 class="text-2xl md:text-3xl font-extrabold">${title}</h1>
      <p class="text-muted leading-relaxed">${text}</p>
      ${reserveAgainLinkHtml(reservation)}
      ${otherPharmaciesLinkHtml(medicine)}
    </section>
  `;
}


// The patient cancelled.
function cancelledCardHtml(reservation) {
  return `
    <section class="bg-white border border-line rounded-2xl p-5 md:p-8 flex flex-col gap-3">
      <span class="self-start bg-gray-100 text-gray-700 text-sm font-bold rounded-full px-3 py-1">Cancelled</span>
      <h1 class="text-2xl md:text-3xl font-extrabold">You cancelled this reservation</h1>
      <p class="text-muted leading-relaxed">Nothing was charged. The pharmacy has been told, so the pack goes back on the shelf.</p>
      ${reserveAgainLinkHtml(reservation)}
    </section>
  `;
}


// The patient picked it up and paid.
function collectedCardHtml(reservation) {
  return `
    <section class="bg-white border border-line rounded-2xl p-5 md:p-8 flex flex-col gap-3">
      <span class="self-start bg-green-50 text-green-800 text-sm font-bold rounded-full px-3 py-1">Collected</span>
      <h1 class="text-2xl md:text-3xl font-extrabold">You collected your medicine</h1>
      <p class="text-muted leading-relaxed">Thank you for using MediFind. We hope you feel better soon.</p>
      ${reserveAgainLinkHtml(reservation)}
    </section>
  `;
}


// Button: reserve the same medicine at the same pharmacy again.
function reserveAgainLinkHtml(reservation) {
  return `
    <a href="reserve.html?pharmacy=${reservation.pharmacyId}&medicine=${reservation.medicineId}" class="h-12 flex items-center justify-center rounded-xl bg-brand-light hover:bg-brand text-white font-bold">Reserve again</a>
  `;
}


// Button: the same medicine at other pharmacies (never a different medicine).
function otherPharmaciesLinkHtml(medicine) {
  return `
    <a href="results.html?medicine=${medicine.id}" class="min-h-12 py-2 px-3 flex items-center justify-center text-center rounded-xl border-2 border-line text-brand font-bold">Other pharmacies with ${medicine.name}</a>
  `;
}


// ---------- Pharmacy: map, address, Call and Directions ----------
function pharmacyCardHtml(pharmacy) {
  // Phone links do not like spaces: "0803 000 1101" -> "08030001101"
  const phoneNumber = pharmacy.phone.replaceAll(' ', '');

  // Google Maps directions to the pharmacy's real position.
  const mapsLink = `https://www.google.com/maps/dir/?api=1&destination=${pharmacy.lat},${pharmacy.lng}`;

  // The map image comes from OpenStreetMap, so we must show their credit.
  return `
    <section class="bg-white border border-line rounded-2xl overflow-hidden">
      <div class="relative">
        <img src="images/maps/pharmacy-${pharmacy.id}.jpg" alt="Map showing where ${pharmacy.name} is" class="w-full block">
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener"
          class="absolute bottom-1 right-1 bg-white/80 text-[10px] text-muted px-1.5 py-0.5 rounded">© OpenStreetMap contributors</a>
      </div>
      <div class="p-4 md:p-6 flex flex-col gap-3">
        <h2 class="text-lg font-bold">${pharmacy.name}</h2>
        <div class="text-sm text-muted leading-relaxed">
          <p>${pharmacy.address}</p>
          <p>${pharmacy.landmark}</p>
          <p>${pharmacy.hours}</p>
        </div>
        <div class="flex gap-3">
          <a href="tel:${phoneNumber}" class="flex-1 h-12 flex items-center justify-center gap-2 rounded-xl bg-brand-light hover:bg-brand text-white font-bold">
            <i data-lucide="phone" class="w-5 h-5"></i> Call
          </a>
          <a href="${mapsLink}" target="_blank" rel="noopener" class="flex-1 h-12 flex items-center justify-center gap-2 rounded-xl border-2 border-line text-brand font-bold">
            <i data-lucide="navigation" class="w-5 h-5"></i> Directions
          </a>
        </div>
      </div>
    </section>
  `;
}


// ---------- Order details and price ----------
function orderCardHtml(reservation, medicine) {
  // reservation.price is the price of ONE pack.
  const total = reservation.price * reservation.quantity;

  let prescriptionText = 'Not needed';
  let privacyNote = '';
  if (reservation.hasPrescription) {
    prescriptionText = 'Photo sent';
    privacyNote = '<p class="text-sm text-muted">Your prescription photo is private and is deleted after 30 days.</p>';
  }

  return `
    <section class="bg-white border border-line rounded-2xl p-4 md:p-6 flex flex-col gap-3">
      <h2 class="text-lg font-bold">Order details</h2>
      <div class="flex justify-between gap-3">
        <div>
          <p>${medicine.name} × ${reservation.quantity}</p>
          <p class="text-sm text-muted">${medicine.form}, ${medicine.pack}</p>
        </div>
        <p class="font-bold">${formatNaira(total)}</p>
      </div>
      <div class="flex justify-between gap-3 text-sm text-muted">
        <span>Prescription</span>
        <span>${prescriptionText}</span>
      </div>
      <div class="flex justify-between gap-3 pt-3 border-t border-line text-lg font-extrabold">
        <span>Pay at pickup</span>
        <span>${formatNaira(total)}</span>
      </div>
      <p class="text-sm text-muted">Pay at the pharmacy. No online payment and no delivery.</p>
      ${privacyNote}
    </section>
  `;
}


// ---------- What to bring (only when it is ready for pickup) ----------
function whatToBringHtml(reservation) {
  if (reservation.status !== 'confirmed') {
    return '';
  }

  let prescriptionLine = '';
  if (reservation.hasPrescription) {
    prescriptionLine = '<li>The original prescription, if you have it</li>';
  }

  const total = reservation.price * reservation.quantity;

  return `
    <section class="bg-mint rounded-2xl p-4 md:p-6 flex flex-col gap-2">
      <h2 class="text-lg font-bold">What to bring</h2>
      <ul class="list-disc pl-5 text-sm leading-relaxed">
        <li>Your pickup code (${safeText(reservation.code)}) or this screen</li>
        ${prescriptionLine}
        <li>${formatNaira(total)} to pay at the counter</li>
      </ul>
    </section>
  `;
}


// ---------- Status timeline ----------
// Each step has a title, a detail line and a state:
// 'done', 'now' (happening now), 'todo' (not yet) or 'bad' (it stopped here).
function makeSteps(reservation) {
  const steps = [];
  const status = reservation.status;
  const replyBy = reservation.createdAt + CONFIRM_TIME;
  const holdEnds = reservation.confirmedAt + HOLD_TIME;

  // Step 1: the patient sent the request.
  steps.push({ title: 'Request sent', detail: formatTime(reservation.createdAt), state: 'done' });

  // Step 2: the pharmacy replies.
  // We check confirmedAt BEFORE 'cancelled' and 'expired', because those can happen
  // either before the pharmacy confirmed (no step 3) or after it (step 3 shows what happened).
  if (status === 'pending') {
    steps.push({ title: 'Pharmacy is checking', detail: 'Reply by ' + formatTime(replyBy), state: 'now' });
  } else if (status === 'rejected') {
    steps.push({ title: 'Not confirmed', detail: 'The pharmacy declined', state: 'bad' });
    return steps;
  } else if (reservation.confirmedAt) {
    steps.push({ title: 'Confirmed · code ' + safeText(reservation.code), detail: formatTime(reservation.confirmedAt) + ' · held until ' + formatTime(holdEnds), state: 'done' });
  } else if (status === 'cancelled') {
    steps.push({ title: 'Cancelled by you', detail: 'Before the pharmacy replied', state: 'bad' });
    return steps;
  } else {
    steps.push({ title: 'No reply in time', detail: 'The pharmacy did not reply by ' + formatTime(replyBy), state: 'bad' });
    return steps;
  }

  // Step 3: the patient collects and pays.
  if (status === 'collected') {
    steps.push({ title: 'Collected and paid', detail: 'At the counter', state: 'done' });
  } else if (status === 'expired') {
    steps.push({ title: 'Hold ended', detail: formatTime(holdEnds) + ' · pack released', state: 'bad' });
  } else if (status === 'cancelled') {
    steps.push({ title: 'Cancelled by you', detail: 'Pack released', state: 'bad' });
  } else {
    steps.push({ title: 'Collect and pay', detail: 'Pay at the counter', state: 'todo' });
  }
  return steps;
}

function timelineHtml(reservation) {
  let stepsHtml = '';

  for (const step of makeSteps(reservation)) {
    // Pick the dot colour for this step.
    let dotStyle = 'bg-brand-light border-brand-light';
    let titleStyle = 'text-ink';
    if (step.state === 'now') {
      dotStyle = 'bg-white border-brand-light';
    }
    if (step.state === 'todo') {
      dotStyle = 'bg-white border-gray-300';
      titleStyle = 'text-muted';
    }
    if (step.state === 'bad') {
      dotStyle = 'bg-red-600 border-red-600';
    }

    stepsHtml += `
      <li class="flex gap-3">
        <div class="flex flex-col items-center">
          <span class="w-5 h-5 rounded-full border-2 shrink-0 ${dotStyle}"></span>
          <span class="w-0.5 flex-1 min-h-5 bg-line"></span>
        </div>
        <div class="pb-4">
          <p class="font-bold ${titleStyle}">${step.title}</p>
          <p class="text-sm text-muted">${step.detail}</p>
        </div>
      </li>
    `;
  }

  return `
    <section class="bg-white border border-line rounded-2xl p-4 md:p-6">
      <h2 class="text-lg font-bold mb-4">Status</h2>
      <ol>${stepsHtml}</ol>
    </section>
  `;
}


// ---------- Cancel button (only while it is still going on) ----------
function cancelButtonHtml(reservation) {
  if (reservation.status !== 'pending' && reservation.status !== 'confirmed') {
    return '';
  }
  return `
    <button id="cancel-button" type="button" class="h-12 rounded-xl border-2 border-red-200 bg-white text-red-700 font-bold hover:bg-red-50">Cancel reservation</button>
  `;
}


// ---------- Demo buttons ----------
// There is no backend yet, so these buttons play the pharmacy's part.
function demoBoxHtml(reservation) {
  let buttons = '';
  if (reservation.status === 'pending') {
    buttons = `
      <button id="demo-confirm" type="button" class="flex-1 h-11 rounded-lg bg-white border border-gray-300 text-sm font-semibold">Pharmacy confirms</button>
      <button id="demo-decline" type="button" class="flex-1 h-11 rounded-lg bg-white border border-gray-300 text-sm font-semibold">Pharmacy declines</button>
    `;
  } else if (reservation.status === 'confirmed') {
    buttons = `
      <button id="demo-collect" type="button" class="flex-1 h-11 rounded-lg bg-white border border-gray-300 text-sm font-semibold">Patient collects and pays</button>
    `;
  } else {
    return '';
  }

  return `
    <section class="bg-gray-100 border border-gray-200 rounded-2xl p-4 flex flex-col gap-3">
      <p class="text-xs font-bold tracking-widest text-gray-500">DEMO ONLY</p>
      <p class="text-sm text-gray-600">There is no backend yet. Use these buttons to act as the pharmacy.</p>
      <div class="flex gap-2">${buttons}</div>
    </section>
  `;
}


// ---------- Button clicks ----------
// Change the status, save it (data.js does that) and draw the page again.
function changeStatus(newStatus) {
  updateReservationStatus(code, newStatus);
  showPage();
}

function addButtonEvents() {
  const cancelButton = document.getElementById('cancel-button');
  if (cancelButton) {
    cancelButton.addEventListener('click', function () {
      // confirm() shows an OK / Cancel box. It gives true if the patient taps OK.
      if (confirm('Cancel this reservation? The pack will go back on the shelf.')) {
        changeStatus('cancelled');
      }
    });
  }

  const confirmButton = document.getElementById('demo-confirm');
  if (confirmButton) {
    confirmButton.addEventListener('click', function () {
      changeStatus('confirmed');
    });
  }

  const declineButton = document.getElementById('demo-decline');
  if (declineButton) {
    declineButton.addEventListener('click', function () {
      changeStatus('rejected');
    });
  }

  const collectButton = document.getElementById('demo-collect');
  if (collectButton) {
    collectButton.addEventListener('click', function () {
      changeStatus('collected');
    });
  }
}
