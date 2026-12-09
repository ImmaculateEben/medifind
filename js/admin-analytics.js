// ============================================================
// Admin: Analytics and moderation (admin-analytics.html)
//
// The platform numbers come from adminStats in data.js (sample numbers
// for the last 30 days; the backend will calculate them later).
// "Reservations today" is counted from the reservations in this browser.
// At the bottom, flags the team must decide about (admin-analytics.html#moderation).
// ============================================================


expireOldReservations();
showNav();
showNorthStar();
showTiles();
showAreas();
showToday();
showFlags();
drawIcons();

// The menu link "Moderation & flags" opens this page at #moderation.
window.addEventListener('hashchange', showNav);

// After the page has its final layout, jump to the flags if asked.
window.addEventListener('load', function () {
  if (window.location.hash === '#moderation') {
    document.getElementById('moderation').scrollIntoView();
  }
});


// ---------- Menu ----------
// Highlight "Moderation & flags" when the address ends in #moderation.
function showNav() {
  if (window.location.hash === '#moderation') {
    showAdminNav('moderation', 'Moderation & flags');
  } else {
    showAdminNav('analytics', 'Analytics');
  }
}


// ---------- Small helpers ----------

// 160 -> "2 m 40 s"
function formatSeconds(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return minutes + ' m ' + rest + ' s';
}

// 1284 -> "1,284"
function formatNumber(number) {
  return number.toLocaleString('en-US');
}

// A thin bar. 'value' out of 'biggest' sets how wide it is.
function barHtml(value, biggest, colour) {
  let percent = 0;
  if (biggest > 0) {
    percent = Math.round(value / biggest * 100);
  }
  return `
    <div class="mt-2 h-2.5 bg-portal rounded">
      <div class="h-2.5 ${colour} rounded" style="width: ${percent}%"></div>
    </div>
  `;
}


// ---------- North star: reservations collected ----------
function showNorthStar() {
  document.getElementById('collected').textContent = formatNumber(adminStats.collected);

  // Up, down or the same as the 30 days before.
  // (Math.abs turns -5 into 5, so it reads "Down 5%".)
  const change = adminStats.collectedChange;
  let changeText = 'No change on the 30 days before';
  if (change > 0) {
    changeText = 'Up ' + change + '% on the 30 days before';
  } else if (change < 0) {
    changeText = 'Down ' + Math.abs(change) + '% on the 30 days before';
  }
  document.getElementById('collected-change').textContent = changeText;

  // One bar per week. Its height is a percentage of the biggest week.
  const weeks = adminStats.weeklyCollected;
  let biggest = 0;
  for (const week of weeks) {
    biggest = Math.max(biggest, week);
  }
  let html = '';
  for (let i = 0; i < weeks.length; i++) {
    let percent = 0;
    if (biggest > 0) {
      percent = Math.round(weeks[i] / biggest * 100);
    }
    const weeksAgo = weeks.length - 1 - i;
    html += `<span title="${weeksAgo} weeks ago: ${weeks[i]} collected" class="flex-1 bg-emerald-200 rounded-t" style="height: ${percent}%"></span>`;
  }

  const bars = document.getElementById('week-bars');
  bars.innerHTML = html;
  bars.setAttribute('aria-label', 'Reservations collected each week, from ' + weeks[0] + ' to ' + weeks[weeks.length - 1] + ' over ' + weeks.length + ' weeks');

  // The first bar is (number of weeks - 1) weeks ago: with 8 weeks, 7 weeks ago.
  document.getElementById('first-week').textContent = (weeks.length - 1) + ' weeks ago · ' + weeks[0];
  document.getElementById('last-week').textContent = 'This week · ' + weeks[weeks.length - 1];
}


// ---------- The five number tiles ----------
function showTiles() {
  const s = adminStats;
  const pharmacyCount = verifiedPharmacyCount();
  // The goal is written like '20–30'. parseInt() reads the first number: 20.
  const pharmacyLowGoal = parseInt(s.pharmacyGoal);

  // onTrack: true when the number reaches its goal.
  const tiles = [
    { label: 'Verified pharmacies', value: pharmacyCount, goal: 'Goal ' + s.pharmacyGoal, onTrack: pharmacyCount >= pharmacyLowGoal },
    { label: 'Search → reservation', value: s.searchToReservation + '%', goal: 'Goal ' + s.searchToReservationGoal + '%', onTrack: s.searchToReservation >= s.searchToReservationGoal },
    { label: 'Pickup rate', value: s.pickupRate + '%', goal: 'Goal ' + s.pickupRateGoal + '%', onTrack: s.pickupRate >= s.pickupRateGoal },
    // For these two, lower is better.
    { label: 'Declined for no stock', value: s.declinedNoStock + '%', goal: 'Goal under ' + s.declinedNoStockGoal + '%', onTrack: s.declinedNoStock < s.declinedNoStockGoal },
    { label: 'Median time to reserve', value: formatSeconds(s.medianReserveSeconds), goal: 'Goal under ' + (s.medianReserveGoalSeconds / 60) + ' min', onTrack: s.medianReserveSeconds < s.medianReserveGoalSeconds }
  ];

  let html = '';
  for (const tile of tiles) {
    // Words and an icon, not only colour, say if it is on track.
    let status = `<p class="mt-1 text-xs font-bold text-green-800 flex items-center gap-1"><i data-lucide="circle-check" class="w-4 h-4 shrink-0"></i> ${tile.goal} · on track</p>`;
    if (!tile.onTrack) {
      status = `<p class="mt-1 text-xs font-bold text-orange-800 flex items-center gap-1"><i data-lucide="triangle-alert" class="w-4 h-4 shrink-0"></i> ${tile.goal} · behind</p>`;
    }

    html += `
      <div class="bg-white border border-line rounded-2xl p-4">
        <p class="text-sm font-semibold text-muted">${tile.label}</p>
        <p class="mt-1 text-2xl md:text-3xl font-bold">${tile.value}</p>
        ${status}
      </div>
    `;
  }
  document.getElementById('kpi-tiles').innerHTML = html;
}


// ---------- Unmet searches by area ----------
function showAreas() {
  const areas = adminStats.unmetByArea;

  // The biggest number sets the full bar width.
  let biggest = 0;
  for (const area of areas) {
    biggest = Math.max(biggest, area.count);
  }

  let html = '';
  for (const area of areas) {
    html += `
      <div class="py-2">
        <div class="flex justify-between gap-3">
          <span>${area.area}</span>
          <strong>${area.count}</strong>
        </div>
        ${barHtml(area.count, biggest, 'bg-orange-700')}
      </div>
    `;
  }
  document.getElementById('area-list').innerHTML = html;
}


// ---------- Reservations made today, by status ----------
function showToday() {
  const rows = [
    { status: 'pending', label: 'Waiting for pharmacy reply' },
    { status: 'confirmed', label: 'Confirmed, waiting for pickup' },
    { status: 'collected', label: 'Collected' },
    { status: 'expired', label: 'Expired (not collected)' },
    { status: 'rejected', label: 'Declined by pharmacy' },
    { status: 'cancelled', label: 'Cancelled by patient' }
  ];

  // Count today's reservations for each status.
  let html = '';
  let total = 0;
  for (const row of rows) {
    let count = 0;
    for (const reservation of getReservations()) {
      if (reservation.status === row.status && isToday(reservation.createdAt)) {
        count = count + 1;
      }
    }
    total = total + count;

    html += `
      <div class="min-h-11 flex items-center justify-between gap-3 border-b border-line">
        <span>${row.label}</span>
        <strong class="text-lg">${count}</strong>
      </div>
    `;
  }

  html += `<p class="mt-3 font-bold">${total} made today</p>`;
  document.getElementById('today-list').innerHTML = html;
}


// ---------- Moderation & flags ----------
function showFlags() {
  const flags = getFlags();
  const openCount = openFlagCount();

  let summary = 'Nothing waiting. Well done.';
  if (openCount === 1) {
    summary = '1 needs a decision from the team';
  } else if (openCount > 1) {
    summary = openCount + ' need a decision from the team';
  }
  document.getElementById('flags-summary').textContent = summary;

  // Open flags first, then the ones already done.
  let openHtml = '';
  let doneHtml = '';
  for (const flag of flags) {
    if (flag.status === 'open') {
      openHtml += openFlagHtml(flag);
    } else {
      doneHtml += doneFlagHtml(flag);
    }
  }

  const list = document.getElementById('flag-list');
  list.innerHTML = openHtml + doneHtml;

  // Each button knows its flag (data-flag-id) and which of the two actions it is (data-action).
  for (const button of list.querySelectorAll('.flag-button')) {
    button.addEventListener('click', function () {
      const flag = findFlag(button.dataset.flagId);
      const decision = flag.actions[Number(button.dataset.action)];
      resolveFlag(flag.id, decision);
      showFlags();
      showNav();   // updates the flag count in the menu
      drawIcons();
    });
  }
}

function findFlag(id) {
  for (const flag of getFlags()) {
    if (flag.id === Number(id)) {
      return flag;
    }
  }
  return null;
}

// A flag that needs a decision: what happened, and two buttons.
// The title can quote a patient's review, so it goes through safeText().
function openFlagHtml(flag) {
  return `
    <div class="border border-amber-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center gap-3 md:gap-4">
      <span class="self-start md:self-center shrink-0 text-xs font-bold rounded-md px-2 py-1 bg-amber-50 text-amber-900">${safeText(flag.type)}</span>
      <div class="flex-1 min-w-0">
        <p class="font-bold">${safeText(flag.title)}</p>
        <p class="text-sm text-muted">${safeText(flag.detail)}</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button type="button" data-flag-id="${flag.id}" data-action="0" class="flag-button min-h-11 px-4 rounded-xl border border-gray-300 bg-white text-sm font-bold">${safeText(flag.actions[0])}</button>
        <button type="button" data-flag-id="${flag.id}" data-action="1" class="flag-button min-h-11 px-4 rounded-xl bg-ink text-white text-sm font-bold">${safeText(flag.actions[1])}</button>
      </div>
    </div>
  `;
}

// A flag the team already decided about.
function doneFlagHtml(flag) {
  return `
    <div class="border border-line rounded-2xl p-4 flex flex-col md:flex-row md:items-center gap-3 md:gap-4 bg-portal">
      <span class="self-start md:self-center shrink-0 text-xs font-bold rounded-md px-2 py-1 bg-gray-100 text-gray-700">${safeText(flag.type)}</span>
      <div class="flex-1 min-w-0">
        <p class="font-bold text-muted">${safeText(flag.title)}</p>
        <p class="text-sm font-semibold text-green-800 flex items-center gap-1">
          <i data-lucide="circle-check" class="w-4 h-4 shrink-0"></i> Done: ${safeText(flag.decision)}
        </p>
      </div>
    </div>
  `;
}
