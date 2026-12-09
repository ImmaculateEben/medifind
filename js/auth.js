// ============================================================
// Sign up, log in and verify pages
// (signup.html, login.html and verify.html all use this file)
//
// There is no backend yet, so we only check that the boxes are
// filled in. We NEVER save passwords in the browser.
//
// Each page has a different form, so each part below first checks
// that its form is on the page before it does anything.
// ============================================================


// Show a red message above the button.
function showError(message) {
  const errorBox = document.getElementById('form-error');
  errorBox.textContent = message;
  errorBox.classList.remove('hidden');
}


// true if the text is exactly 6 digits, like "482731".
function isSixDigits(text) {
  if (text.length !== 6) {
    return false;
  }
  for (const character of text) {
    if (character < '0' || character > '9') {
      return false;
    }
  }
  return true;
}


// ---------- Sign up (signup.html) ----------
const signupForm = document.getElementById('signup-form');

if (signupForm) {
  signupForm.addEventListener('submit', function (event) {
    // Stop the browser from reloading the page.
    event.preventDefault();

    // Read the boxes. trim() removes spaces at the start and end.
    const firstName = document.getElementById('first-name').value.trim();
    const lastName = document.getElementById('last-name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    // Check the boxes, one rule at a time.
    if (firstName === '' || lastName === '' || phone === '' || password === '') {
      showError('Please fill in your first name, last name, phone number and password.');
      return;
    }
    if (password.length < 8) {
      showError('Your password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      showError('The two passwords are not the same. Please type them again.');
      return;
    }

    // A new patient starts with no alerts or recent searches
    // (otherwise they would see the sample patient's ones).
    // Reservations are kept, because the pharmacy portal needs them;
    // myReservations() only shows a patient their own.
    saveAlerts([]);
    saveList('medifind-recent', []);

    // Save the patient's details (never the password),
    // then go and verify the phone number.
    saveUser({ firstName: firstName, lastName: lastName, phone: phone, email: email });
    window.location.href = 'verify.html';
  });
}


// ---------- Verify the phone (verify.html) ----------
const verifyForm = document.getElementById('verify-form');

if (verifyForm) {
  // Show the phone number the code was sent to.
  document.getElementById('verify-phone').textContent = getUser().phone;

  verifyForm.addEventListener('submit', function (event) {
    event.preventDefault();

    const code = document.getElementById('code').value.trim();
    if (!isSixDigits(code)) {
      showError('Please enter the 6-digit code from the SMS.');
      return;
    }

    // No backend yet, so any 6 digits are accepted.
    window.location.href = 'home.html';
  });

  // "Send a new code": there is no SMS service yet, so we only show a message.
  document.getElementById('resend-button').addEventListener('click', function () {
    document.getElementById('resend-message').textContent = 'We sent a new code to ' + getUser().phone + '.';
  });
}


// ---------- Log in (login.html) ----------
const loginForm = document.getElementById('login-form');

if (loginForm) {
  loginForm.addEventListener('submit', function (event) {
    event.preventDefault();

    const phoneOrEmail = document.getElementById('phone-or-email').value.trim();
    const password = document.getElementById('password').value;

    if (phoneOrEmail === '' || password === '') {
      showError('Please enter your phone number or email, and your password.');
      return;
    }

    // No backend yet, so we check the demo accounts in data.js.
    const account = findDemoAccount(phoneOrEmail);
    if (account !== null) {
      if (password !== DEMO_PASSWORD) {
        showError('That password is not right. Every demo account uses the password ' + DEMO_PASSWORD + '.');
        return;
      }
      logInAs(account);
      return;
    }

    // Someone who signed up in this browser can log in with their own phone or email.
    // (We never save passwords in the browser, so we cannot check theirs.)
    const savedUser = localStorage.getItem('medifind-user');
    if (savedUser !== null) {
      const user = JSON.parse(savedUser);
      const typed = cleanLogin(phoneOrEmail);
      if (cleanLogin(user.phone) === typed || cleanLogin(user.email) === typed) {
        window.location.href = 'home.html';
        return;
      }
    }

    showError('We could not find that account. Check the phone number or email, or use a demo account below.');
  });

  showDemoAccounts();
}

// Open the right part of MediFind for this demo account.
function logInAs(account) {
  if (account.role === 'patient') {
    saveUser({ firstName: account.firstName, lastName: account.lastName, phone: account.phone, email: account.email });
    window.location.href = 'home.html';
  } else if (account.role === 'pharmacy') {
    // savePortalUser() is in data.js. The portal pages show this pharmacy.
    savePortalUser({ name: account.name, initials: account.initials, role: account.job, pharmacyId: account.pharmacyId });
    window.location.href = 'portal-dashboard.html';
  } else {
    window.location.href = 'admin-verify.html';
  }
}

// The list of demo accounts under the form. "Use" fills in the form.
function showDemoAccounts() {
  document.getElementById('demo-password').textContent = DEMO_PASSWORD;

  let html = '';
  for (const account of demoAccounts) {
    let who = 'Patient · ' + account.firstName + ' ' + account.lastName;
    if (account.role === 'admin') {
      who = 'MediFind admin';
    } else if (account.role === 'pharmacy') {
      who = 'Pharmacy staff · ' + getPharmacy(account.pharmacyId).name;
    }

    html += `
      <div class="py-2 border-t border-line flex items-center gap-3">
        <div class="flex-1 min-w-0">
          <p class="text-sm font-bold">${who}</p>
          <p class="text-sm text-muted break-all">${account.email}</p>
        </div>
        <button type="button" data-email="${account.email}" class="use-account shrink-0 h-11 px-4 rounded-xl border border-line text-brand font-bold hover:border-brand-light">Use</button>
      </div>
    `;
  }

  const box = document.getElementById('demo-accounts');
  box.innerHTML = html;

  for (const button of box.querySelectorAll('.use-account')) {
    button.addEventListener('click', function () {
      document.getElementById('phone-or-email').value = button.dataset.email;
      document.getElementById('password').value = DEMO_PASSWORD;
      window.scrollTo(0, 0);
    });
  }
}
