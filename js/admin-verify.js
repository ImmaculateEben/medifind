// ============================================================
// admin-verify.html: the MediFind team checks each pharmacy's PCN licence
// before patients can find it. Nothing is approved automatically.
//
// The page address says which application is open:
//   admin-verify.html?id=APP-101
// With no id, the oldest waiting application opens.
// ============================================================

const params = new URLSearchParams(window.location.search);
let openId = params.get('id');

// The green message at the top after a decision ('' = no message)
let message = '';

// Words and colours for each status
const statusNames = {
  'pending': 'Pending',
  'more-info': 'Asked for more info',
  'verified': 'Verified',
  'rejected': 'Rejected'
};
const statusColours = {
  'pending': 'bg-amber-100 text-amber-900',
  'more-info': 'bg-blue-50 text-blue-900',
  'verified': 'bg-green-50 text-green-900',
  'rejected': 'bg-red-50 text-red-800'
};


// ---------- Draw the whole page ----------

function showPage() {
  pickApplication();
  showAdminNav('verify', 'Licence verification');
  showSummary();
  showMessage();
  showWaitingList();
  showDecidedList();
  showDetail();
  drawIcons();
}

// If there is no (real) id in the address, open the oldest waiting application.
function pickApplication() {
  if (openId !== null && findApplication(openId) !== null) {
    return;
  }
  const waiting = waitingApplications();
  if (waiting.length > 0) {
    openId = waiting[0].id;
  } else {
    openId = null;
  }
}

function showSummary() {
  document.getElementById('summary').textContent =
    `Every pharmacy is checked by a person. Nothing is approved automatically. ` +
    `${verifiedPharmacyCount()} verified · ${waitingApplications().length} waiting · goal ${adminStats.pharmacyGoal} at launch`;
}

function showMessage() {
  const box = document.getElementById('message');
  if (message === '') {
    box.classList.add('hidden');
  } else {
    box.textContent = message;
    box.classList.remove('hidden');
  }
}


// ---------- The lists on the left ----------

// "today, 9:12 AM", "yesterday" or "3 Dec"
function whenText(time) {
  if (isToday(time)) {
    return 'today, ' + formatTime(time);
  }
  // One day later would be today -> it was yesterday
  if (isToday(time + ONE_DAY)) {
    return 'yesterday';
  }
  return formatDay(time);
}

// One application in a list. It is a link, so clicking it opens that application.
// lastLine is the small coloured line at the bottom of the card.
function makeCard(application, lastLine) {
  let style = 'bg-white border-line hover:border-brand';
  if (application.id === openId) {
    style = 'bg-mint/40 border-brand';
  }
  return `
    <a href="admin-verify.html?id=${application.id}" class="block rounded-2xl border ${style} p-4">
      <span class="block font-bold">${safeText(application.name)}</span>
      <span class="block text-sm text-muted">${safeText(application.address)} · submitted ${whenText(application.submittedAt)}</span>
      ${lastLine}
    </a>
  `;
}

function showWaitingList() {
  const waiting = waitingApplications();
  let html = '';
  for (const application of waiting) {
    let lastLine = '<span class="block text-sm font-semibold text-brand mt-1">New application</span>';
    if (application.resubmitted) {
      lastLine = '<span class="block text-sm font-semibold text-amber-800 mt-1">Resubmitted after info request</span>';
    }
    html += makeCard(application, lastLine);
  }
  if (waiting.length === 0) {
    html = '<p class="bg-white rounded-2xl border border-line p-4 text-muted">Nothing waiting. New pharmacy sign-ups will show here.</p>';
  }
  document.getElementById('waiting-list').innerHTML = html;
}

function showDecidedList() {
  let html = '';
  for (const application of getApplications()) {
    if (application.status !== 'pending') {
      const badge = `<span class="inline-block mt-2 text-xs font-bold px-2 py-1 rounded-full ${statusColours[application.status]}">${statusNames[application.status]}</span>`;
      html += makeCard(application, badge);
    }
  }
  if (html === '') {
    html = '<p class="text-muted">Nothing decided yet.</p>';
  }
  document.getElementById('decided-list').innerHTML = html;
}


// ---------- The open application on the right ----------

// "22 Gboko Road, North Bank, Benue"
// (Applications saved before we asked for the state have no state.)
function placeText(application) {
  let text = application.address;
  if (application.area !== '' && application.area !== 'Other') {
    text = text + ', ' + application.area;
  }
  if (application.state) {
    text = text + ', ' + application.state;
  }
  return text;
}

// "13:00" -> "1:00 PM"
function formatClock(clock) {
  // The pharmacy may have left a time box empty
  if (clock === '') {
    return 'not given';
  }
  const parts = clock.split(':');
  let hour = Number(parts[0]);
  let half = 'AM';
  if (hour >= 12) {
    half = 'PM';
  }
  hour = hour % 12;
  if (hour === 0) {
    hour = 12;
  }
  return hour + ':' + parts[1] + ' ' + half;
}

// One line per day, like "Mon  8:00 AM – 9:00 PM"
function hoursHtml(application) {
  if (application.open24) {
    return '<p class="font-semibold">Open 24 hours, every day</p>';
  }
  let html = '';
  for (const row of application.hours) {
    let times = formatClock(row.opens) + ' – ' + formatClock(row.closes);
    if (row.closed) {
      times = 'Closed';
    }
    html += `<p><span class="inline-block w-12 text-muted">${row.day.slice(0, 3)}</span> ${times}</p>`;
  }
  return html;
}

// A small label with a value under it
function infoItem(label, value) {
  return `
    <div>
      <p class="text-xs font-bold uppercase tracking-wide text-muted">${label}</p>
      <div class="mt-1 font-semibold">${value}</div>
    </div>
  `;
}

function showDetail() {
  const box = document.getElementById('detail');

  if (openId === null) {
    box.innerHTML = `
      <div class="bg-white rounded-2xl border border-line p-8 text-center">
        <i data-lucide="shield-check" class="w-10 h-10 mx-auto text-brand"></i>
        <p class="font-bold text-lg mt-3">All caught up</p>
        <p class="text-muted mt-1">No pharmacy is waiting for a licence check.</p>
      </div>
    `;
    return;
  }

  const application = findApplication(openId);

  let superintendent = safeText(application.superintendent);
  if (superintendent === '') {
    superintendent = '<span class="text-red-800">Not given</span>';
  }

  let email = '';
  if (application.email !== '') {
    email = infoItem('Email', safeText(application.email));
  }

  // What the team wrote last time (only when the pharmacy sent its details again)
  let earlierNote = '';
  if (application.status === 'pending' && application.resubmitted && application.reviewNote !== '') {
    earlierNote = `
      <div class="mt-5 bg-amber-50 text-amber-900 rounded-xl p-4">
        <p class="font-bold">Resubmitted. Your earlier note to the pharmacy:</p>
        <p class="mt-1">"${safeText(application.reviewNote)}"</p>
      </div>
    `;
  }

  // Pending: checks + buttons.  Decided: what was decided.
  let bottom = '';
  if (application.status === 'pending') {
    bottom = checksAndButtonsHtml(application);
  } else {
    bottom = decisionHtml(application);
  }

  box.innerHTML = `
    <div class="bg-white rounded-2xl border border-line p-5 md:p-6">
      <div class="flex items-start gap-3">
        <div class="flex-1 min-w-0">
          <h2 class="text-xl md:text-2xl font-bold">${safeText(application.name)}</h2>
          <p class="text-muted">${safeText(placeText(application))}</p>
        </div>
        <span class="shrink-0 text-sm font-bold px-3 py-1 rounded-full ${statusColours[application.status]}">${statusNames[application.status]}</span>
      </div>

      ${earlierNote}

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-6">
        ${infoItem('PCN premises licence', `<span class="font-mono">${safeText(application.licenceNumber)}</span>`)}
        ${infoItem('Superintendent pharmacist', superintendent)}
        ${infoItem('Phone', hidePhone(application.phone))}
        ${email}
        ${infoItem('Opening hours', `<div class="text-sm font-normal">${hoursHtml(application)}</div>`)}
      </div>

      ${bottom}
    </div>
  `;

  if (application.status === 'pending') {
    addButtonEvents(application);
  }
}

// The licence photo, the four checks and the three buttons
function checksAndButtonsHtml(application) {
  return `
    <div class="grid grid-cols-1 sm:grid-cols-5 gap-5 mt-6">
      <!-- Demo: a grey box stands in for the uploaded photo -->
      <div class="sm:col-span-2 min-h-48 bg-gray-100 border border-line rounded-xl flex flex-col items-center justify-center gap-2 p-4 text-center text-muted">
        <i data-lucide="file-image" class="w-10 h-10"></i>
        <p class="text-sm">Licence certificate photo</p>
        <p class="text-xs font-mono break-all">${safeText(application.licenceFileName)}</p>
      </div>

      <div class="sm:col-span-3">
        <p class="font-bold">Checks</p>
        <label class="flex items-center gap-3 min-h-11 py-1 cursor-pointer"><input type="checkbox" class="licence-check w-5 h-5 shrink-0 accent-brand"> Licence number is on the PCN register</label>
        <label class="flex items-center gap-3 min-h-11 py-1 cursor-pointer"><input type="checkbox" class="licence-check w-5 h-5 shrink-0 accent-brand"> Name and address match the certificate</label>
        <label class="flex items-center gap-3 min-h-11 py-1 cursor-pointer"><input type="checkbox" class="licence-check w-5 h-5 shrink-0 accent-brand"> Certificate is for the current year</label>
        <label class="flex items-center gap-3 min-h-11 py-1 cursor-pointer"><input type="checkbox" class="licence-check w-5 h-5 shrink-0 accent-brand"> Address is the real premises</label>
        <a href="https://www.pcn.gov.ng" target="_blank" rel="noopener" class="inline-flex items-center gap-1 min-h-11 text-brand font-semibold underline">
          Open the PCN register in a new tab <i data-lucide="external-link" class="w-4 h-4"></i>
        </a>
      </div>
    </div>

    <div class="border-t border-line mt-6 pt-6 flex flex-wrap gap-3">
      <button id="approve-button" type="button" class="w-full sm:w-auto h-12 px-5 rounded-xl bg-brand-light text-white font-bold disabled:opacity-40" disabled>Approve and verify</button>
      <button id="info-button" type="button" class="w-full sm:w-auto h-12 px-5 rounded-xl border border-line bg-white font-bold">Ask for more information</button>
      <button id="reject-button" type="button" class="w-full sm:w-auto h-12 px-5 rounded-xl border border-red-200 bg-white text-red-800 font-bold">Reject</button>
    </div>
    <p id="approve-hint" class="text-sm text-muted mt-2">Tick all four checks to approve.</p>

    <!-- Opens after "Ask for more information" -->
    <div id="info-box" class="hidden mt-5 bg-portal rounded-xl p-4">
      <label for="info-note" class="font-bold">What should the pharmacy fix?</label>
      <textarea id="info-note" rows="3" class="mt-2 w-full p-3 bg-white border border-gray-300 rounded-xl" placeholder="e.g. The licence photo is blurry. Please upload a clearer one."></textarea>
      <p id="info-error" class="hidden text-sm text-red-800 font-semibold mt-1">Write a short note so the pharmacy knows what to fix.</p>
      <button id="info-send" type="button" class="mt-3 h-12 px-5 rounded-xl bg-brand-light text-white font-bold">Send to the pharmacy</button>
    </div>

    <!-- Opens after "Reject" -->
    <div id="reject-box" class="hidden mt-5 bg-red-50 rounded-xl p-4">
      <label for="reject-note" class="font-bold">Why is it rejected? The pharmacy will see this.</label>
      <textarea id="reject-note" rows="3" class="mt-2 w-full p-3 bg-white border border-gray-300 rounded-xl" placeholder="e.g. This licence number is not on the PCN register."></textarea>
      <p id="reject-error" class="hidden text-sm text-red-800 font-semibold mt-1">Write the reason before rejecting.</p>
      <button id="reject-send" type="button" class="mt-3 h-12 px-5 rounded-xl bg-red-700 text-white font-bold">Reject application</button>
    </div>
  `;
}

// For an application that is already decided
function decisionHtml(application) {
  let when = '';
  if (application.reviewedAt) {
    when = ' · ' + whenText(application.reviewedAt);
  }
  let note = '';
  if (application.reviewNote !== '') {
    note = `<p class="mt-1">Note to the pharmacy: "${safeText(application.reviewNote)}"</p>`;
  }
  let next = '';
  if (application.status === 'more-info') {
    next = '<p class="mt-1">It comes back to "Waiting for a check" when the pharmacy updates its details.</p>';
  }
  return `
    <div class="mt-6 rounded-xl p-4 ${statusColours[application.status]}">
      <p class="font-bold">${statusNames[application.status]}${when}</p>
      ${note}
      ${next}
    </div>
  `;
}


// ---------- Buttons ----------

function addButtonEvents(application) {
  const approveButton = document.getElementById('approve-button');
  const infoBox = document.getElementById('info-box');
  const rejectBox = document.getElementById('reject-box');

  // Approve only works when all four checks are ticked.
  const checks = document.querySelectorAll('.licence-check');
  for (const check of checks) {
    check.addEventListener('change', function () {
      let allTicked = true;
      for (const box of checks) {
        if (!box.checked) {
          allTicked = false;
        }
      }
      approveButton.disabled = !allTicked;
      if (allTicked) {
        document.getElementById('approve-hint').classList.add('hidden');
      } else {
        document.getElementById('approve-hint').classList.remove('hidden');
      }
    });
  }

  approveButton.addEventListener('click', function () {
    reviewApplication(application.id, 'verified', '');
    decided(`${application.name} is verified. It now counts towards the launch goal.`);
  });

  // "Ask for more information" and "Reject" each open their own box (and close the other one).
  document.getElementById('info-button').addEventListener('click', function () {
    rejectBox.classList.add('hidden');
    infoBox.classList.remove('hidden');
    document.getElementById('info-note').focus();
  });

  document.getElementById('reject-button').addEventListener('click', function () {
    infoBox.classList.add('hidden');
    rejectBox.classList.remove('hidden');
    document.getElementById('reject-note').focus();
  });

  document.getElementById('info-send').addEventListener('click', function () {
    const note = document.getElementById('info-note').value.trim();
    if (note === '') {
      document.getElementById('info-error').classList.remove('hidden');
      return;
    }
    reviewApplication(application.id, 'more-info', note);
    decided(`Note sent to ${application.name}. It comes back here when they update their details.`);
  });

  document.getElementById('reject-send').addEventListener('click', function () {
    const note = document.getElementById('reject-note').value.trim();
    if (note === '') {
      document.getElementById('reject-error').classList.remove('hidden');
      return;
    }
    reviewApplication(application.id, 'rejected', note);
    decided(`${application.name} was rejected. They can see your reason.`);
  });
}

// After any decision: show the message and open the next waiting application.
function decided(text) {
  message = text;
  openId = null;
  showPage();
  window.scrollTo(0, 0);
}


// ---------- Start ----------

showPage();

// On phones the details are under the list, so jump down to them when one was clicked.
if (params.get('id') !== null && window.innerWidth < 1024) {
  document.getElementById('detail').scrollIntoView();
}
