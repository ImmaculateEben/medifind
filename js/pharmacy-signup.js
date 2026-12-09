// ============================================================
// Register your pharmacy (pharmacy-signup.html)
//
// A pharmacy fills in its details and PCN licence and submits them.
// There is no backend yet, so the application is saved in the browser
// with saveMyApplication() from data.js. A MediFind admin checks the
// licence on admin-verify.html, and this page then shows their decision.
// ============================================================


const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

showHourRows();

// If this browser already sent an application, show what the MediFind team decided.
// getMyApplication() is in data.js. It gives null if this browser never sent one.
const myApplication = getMyApplication();
if (myApplication !== null) {
  fillForm(myApplication);
  showStatus(myApplication);
}

drawIcons();


// ---------- Opening hours: one row for each day ----------
function showHourRows() {
  let html = '';
  for (const day of days) {
    // Usual hours: 8 AM to 9 PM, and 1 PM to 6 PM on Sunday.
    let opens = '08:00';
    let closes = '21:00';
    if (day === 'Sunday') {
      opens = '13:00';
      closes = '18:00';
    }

    html += `
      <div class="py-3 border-t border-line flex flex-wrap items-center gap-x-4 gap-y-2">
        <span class="w-28 font-bold">${day}</span>
        <label class="ml-auto md:order-last flex items-center gap-2 h-11 text-sm text-muted">
          <input id="closed-${day}" type="checkbox" class="w-5 h-5 accent-brand-light"> Closed
        </label>
        <div class="w-full md:w-auto flex items-center gap-2">
          <input id="opens-${day}" type="time" value="${opens}" aria-label="${day} opening time" class="flex-1 min-w-0 md:flex-none md:w-40 h-12 px-3 text-base bg-white border border-gray-300 rounded-xl">
          <span class="text-sm text-muted">to</span>
          <input id="closes-${day}" type="time" value="${closes}" aria-label="${day} closing time" class="flex-1 min-w-0 md:flex-none md:w-40 h-12 px-3 text-base bg-white border border-gray-300 rounded-xl">
        </div>
      </div>
    `;
  }
  document.getElementById('hours-list').innerHTML = html;
}

// "Open 24 hours" hides the day-by-day hours.
document.getElementById('open-24').addEventListener('change', function () {
  const open24 = document.getElementById('open-24').checked;
  document.getElementById('hours-list').classList.toggle('hidden', open24);
});


// ---------- Licence photo: show what was chosen ----------
document.getElementById('licence-file').addEventListener('change', function () {
  const file = document.getElementById('licence-file').files[0];
  const preview = document.getElementById('licence-preview');

  if (!file) {
    preview.innerHTML = '';
    return;
  }

  // A photo: show it. A PDF: just show its name.
  // URL.createObjectURL makes a short-lived link to the file on this computer (nothing is uploaded).
  let picture = '';
  if (file.type.startsWith('image/')) {
    picture = `<img src="${URL.createObjectURL(file)}" alt="Your licence certificate" class="w-full max-h-64 object-contain rounded-xl bg-portal">`;
  }
  preview.innerHTML = `
    ${picture}
    <p class="mt-2 flex items-center gap-2 text-sm font-semibold text-green-800">
      <i data-lucide="circle-check" class="w-4 h-4"></i> <span id="licence-name"></span>
    </p>
  `;
  // The file name comes from the user's computer, so we use textContent (not innerHTML).
  document.getElementById('licence-name').textContent = file.name;
  drawIcons();
});


// ---------- Submit ----------

// Show a red message above the button.
function showError(message) {
  const errorBox = document.getElementById('form-error');
  errorBox.textContent = message;
  errorBox.classList.remove('hidden');
}

document.getElementById('pharmacy-form').addEventListener('submit', function (event) {
  // Stop the browser from reloading the page.
  event.preventDefault();

  const name = document.getElementById('ph-name').value.trim();
  const address = document.getElementById('ph-address').value.trim();
  const area = document.getElementById('ph-area').value.trim();
  const state = document.getElementById('ph-state').value;
  const phone = document.getElementById('ph-phone').value.trim();
  const licenceNumber = document.getElementById('licence-number').value.trim();
  const superintendent = document.getElementById('superintendent').value.trim();
  const licenceFile = document.getElementById('licence-file').files[0];

  if (name === '' || address === '' || area === '' || state === '' || phone === '') {
    showError('Please fill in the pharmacy name, street address, area, state and phone number.');
    return;
  }
  if (licenceNumber === '' || superintendent === '') {
    showError('Please fill in the PCN licence number and the superintendent pharmacist.');
    return;
  }
  if (!licenceFile && savedFileName() === '') {
    showError('Please upload a photo of your PCN licence certificate.');
    return;
  }

  // Read the hours for each day.
  const hours = [];
  for (const day of days) {
    hours.push({
      day: day,
      closed: document.getElementById('closed-' + day).checked,
      opens: document.getElementById('opens-' + day).value,
      closes: document.getElementById('closes-' + day).value
    });
  }

  // We only keep the licence file's NAME. Licence photos are private, so the
  // backend will store the photo itself safely later (not in the browser).
  let licenceFileName = savedFileName();
  if (licenceFile) {
    licenceFileName = licenceFile.name;
  }

  const application = {
    name: name,
    address: address,
    area: area,
    state: state,
    phone: phone,
    email: document.getElementById('ph-email').value.trim(),
    licenceNumber: licenceNumber,
    superintendent: superintendent,
    licenceFileName: licenceFileName,
    open24: document.getElementById('open-24').checked,
    hours: hours
  };

  // Hide any old error message.
  document.getElementById('form-error').classList.add('hidden');

  // saveMyApplication() (data.js) gives it an id and sets it to 'pending',
  // so an admin checks it (again, after "Edit my details").
  saveMyApplication(application);
  showStatus(getMyApplication());
});

// The licence file name from an earlier application ('' if none),
// so "Edit my details" does not make them upload the photo again.
function savedFileName() {
  const saved = getMyApplication();
  if (saved === null) {
    return '';
  }
  return saved.licenceFileName;
}


// ---------- What the MediFind team decided ----------


function showStatus(application) {
  // The coloured label at the top for each status.
  // (It is inside the function because the page calls showStatus() before
  // the browser has read the lines further down this file.)
  const statusBadges = {
    'pending': '<span class="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 text-sm font-bold rounded-full px-3 py-1.5"><i data-lucide="clock" class="w-4 h-4"></i> Pending verification</span>',
    'more-info': '<span class="inline-flex items-center gap-2 bg-orange-50 border border-orange-200 text-orange-800 text-sm font-bold rounded-full px-3 py-1.5"><i data-lucide="circle-alert" class="w-4 h-4"></i> More information needed</span>',
    'verified': '<span class="inline-flex items-center gap-2 bg-green-50 border border-green-200 text-green-800 text-sm font-bold rounded-full px-3 py-1.5"><i data-lucide="badge-check" class="w-4 h-4"></i> Verified</span>',
    'rejected': '<span class="inline-flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm font-bold rounded-full px-3 py-1.5"><i data-lucide="circle-x" class="w-4 h-4"></i> Not approved</span>'
  };

  let title = '';
  let text = '';
  let editText = 'Edit my details';
  // Which parts of the page to show.
  let showNote = false;
  let showGetReady = true;
  let showPortal = true;
  let showEdit = true;

  if (application.status === 'more-info') {
    title = 'The MediFind team needs more information';
    text = 'Read the message below, then add what is missing and send your details again.';
    editText = 'Add the missing information';
    showNote = true;
  } else if (application.status === 'verified') {
    title = 'Verified! ' + application.name + ' can use the portal';
    text = 'Patients can now find your pharmacy in search. Keep your stock up to date so they find the right medicines.';
    showGetReady = false;
    showEdit = false;
  } else if (application.status === 'rejected') {
    title = 'We could not verify ' + application.name;
    text = 'Patients cannot see your pharmacy. You can correct your details and send them again.';
    editText = 'Correct my details and send again';
    showNote = true;
    showGetReady = false;
    showPortal = false;
  } else {
    // 'pending'
    title = 'Thanks. ' + application.name + ' is with our team.';
    text = 'An admin checks your PCN licence, usually within 2 working days. We will text you at ' + application.phone + ' when you are approved. Patients cannot see your pharmacy until then.';
    if (application.resubmitted) {
      text = 'Thanks for the new details. An admin checks them again, usually within 2 working days. We will text you at ' + application.phone + ' when you are approved.';
    }
  }

  document.getElementById('status-badge').innerHTML = statusBadges[application.status];
  // textContent, because the name, phone and the team's message are typed text.
  document.getElementById('status-title').textContent = title;
  document.getElementById('status-text').textContent = text;
  document.getElementById('review-note-text').textContent = application.reviewNote;
  document.getElementById('edit-button').textContent = editText;

  // "hidden" is added when the part should not show.
  document.getElementById('review-note').classList.toggle('hidden', !showNote);
  document.getElementById('get-ready').classList.toggle('hidden', !showGetReady);
  document.getElementById('portal-link').classList.toggle('hidden', !showPortal);
  document.getElementById('edit-button').classList.toggle('hidden', !showEdit);

  document.getElementById('form-view').classList.add('hidden');
  document.getElementById('status-view').classList.remove('hidden');
  window.scrollTo(0, 0);
  drawIcons();
}

// "Edit my details": back to the form (it still has their answers in it).
document.getElementById('edit-button').addEventListener('click', function () {
  document.getElementById('status-view').classList.add('hidden');
  document.getElementById('form-view').classList.remove('hidden');
});

// Put a saved application back into the form.
function fillForm(application) {
  document.getElementById('ph-name').value = application.name;
  document.getElementById('ph-address').value = application.address;
  document.getElementById('ph-area').value = application.area;
  // (An application saved before we asked for the state has no state.)
  if (application.state) {
    document.getElementById('ph-state').value = application.state;
  }
  document.getElementById('ph-phone').value = application.phone;
  document.getElementById('ph-email').value = application.email;
  document.getElementById('licence-number').value = application.licenceNumber;
  document.getElementById('superintendent').value = application.superintendent;
  document.getElementById('open-24').checked = application.open24;
  document.getElementById('hours-list').classList.toggle('hidden', application.open24);

  // (An older saved application may have no hours. Then the usual hours stay.)
  if (application.hours) {
    for (const item of application.hours) {
      document.getElementById('closed-' + item.day).checked = item.closed;
      document.getElementById('opens-' + item.day).value = item.opens;
      document.getElementById('closes-' + item.day).value = item.closes;
    }
  }

  // The photo cannot be put back into the file box, so just say which file was sent.
  document.getElementById('licence-preview').innerHTML = '<p class="text-sm font-semibold text-green-800">Licence photo sent: <span id="licence-name"></span></p>';
  document.getElementById('licence-name').textContent = application.licenceFileName;
}
