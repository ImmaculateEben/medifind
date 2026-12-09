// ============================================================
// Insights (portal-insights.html)
//
// What patients near the pharmacy searched for this week.
// The numbers come from `demand` in data.js. Each item looks like:
//   { medicineId: 4, searches: 31, notFound: 12, waiting: 9 }
// The bars are plain divs: their width is a percentage of the biggest number.
// ============================================================


const pharmacyId = portalUser.pharmacyId;

expireOldReservations();
showPortalNav('insights', 'Insights');

document.getElementById('intro').textContent =
  'What patients near ' + getPharmacy(pharmacyId).name + ' searched for this week.';

showTiles();
showUnmetDemand();
showMostSearched();
showWaitingPatients();
drawIcons();


// ---------- The four number tiles ----------
function showTiles() {
  // Add up the numbers for every medicine.
  let totalSearches = 0;
  let totalNotFound = 0;
  let totalWaiting = 0;
  for (const item of demand) {
    totalSearches = totalSearches + item.searches;
    totalNotFound = totalNotFound + item.notFound;
    totalWaiting = totalWaiting + item.waiting;
  }

  document.getElementById('total-searches').textContent = totalSearches;
  document.getElementById('total-not-found').textContent = totalNotFound;
  document.getElementById('total-waiting').textContent = totalWaiting;

  // Pickup rate: how many confirmed reservations were collected.
  const rate = portalStats.pickupRate;
  const goal = portalStats.pickupGoal;
  document.getElementById('pickup-rate').textContent = rate + '%';
  document.getElementById('pickup-bar').style.width = rate + '%';
  document.getElementById('goal-line').style.left = goal + '%';

  const note = document.getElementById('pickup-note');
  if (rate >= goal) {
    note.innerHTML = `<span class="font-semibold text-green-800">On track</span> <span class="text-muted">· goal ${goal}%</span>`;
  } else {
    note.innerHTML = `<span class="font-semibold text-orange-800">Below goal</span> <span class="text-muted">· goal ${goal}%</span>`;
  }
}


// ---------- Small pieces used by the lists ----------

// A thin bar. 'value' out of 'biggest' sets how wide it is.
function barHtml(value, biggest) {
  // Dividing by 0 does not work, so an empty week gets empty bars.
  let percent = 0;
  if (biggest > 0) {
    percent = Math.round(value / biggest * 100);
  }
  return `
    <div class="mt-2 h-2.5 bg-portal rounded">
      <div class="h-2.5 bg-brand-light rounded" style="width: ${percent}%"></div>
    </div>
  `;
}

// What this pharmacy has of a medicine, as a small label.
function stockBadgeHtml(medicineId) {
  const item = getStock(pharmacyId, medicineId);
  if (item === null) {
    return '<span class="text-xs font-bold rounded-full px-2.5 py-1 bg-gray-100 text-gray-700">Not on your list</span>';
  }
  if (item.packs === 0) {
    return '<span class="text-xs font-bold rounded-full px-2.5 py-1 bg-red-50 text-red-700">Out of stock</span>';
  }
  if (item.packs < LOW_STOCK) {
    return `<span class="text-xs font-bold rounded-full px-2.5 py-1 bg-orange-50 text-orange-800">Low · ${item.packs} left</span>`;
  }
  return `<span class="text-xs font-bold rounded-full px-2.5 py-1 bg-green-50 text-green-800">In stock · ${item.packs}</span>`;
}

// "1 search", "12 searches"
function searchesText(count) {
  if (count === 1) {
    return '1 search';
  }
  return count + ' searches';
}


// ---------- Unmet demand ----------
function showUnmetDemand() {
  // Only medicines where some searches found nothing.
  const list = [];
  for (const item of demand) {
    if (item.notFound > 0) {
      list.push(item);
    }
  }

  if (list.length === 0) {
    document.getElementById('unmet-list').innerHTML = '<p class="py-4 text-muted">Every search near you found stock this week.</p>';
    return;
  }

  // Biggest first.
  list.sort(function (a, b) {
    return b.notFound - a.notFound;
  });
  const biggest = list[0].notFound;

  let html = '';
  for (const item of list) {
    const medicine = getMedicine(item.medicineId);
    html += `
      <div class="py-3 border-b border-line last:border-b-0">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="font-bold">${medicine.name}</p>
            <p class="text-sm text-muted">${searchesText(item.notFound)} found no stock</p>
          </div>
          <a href="portal-stock.html?medicine=${medicine.id}" class="shrink-0 h-11 px-4 rounded-xl border border-line text-brand font-bold flex items-center hover:border-brand-light">Restock</a>
        </div>
        ${barHtml(item.notFound, biggest)}
        <p class="mt-2">${stockBadgeHtml(item.medicineId)}</p>
      </div>
    `;
  }
  document.getElementById('unmet-list').innerHTML = html;
}


// ---------- Most searched (top 5) ----------
function showMostSearched() {
  // slice() makes a copy, so sorting does not change the order in data.js.
  const sorted = demand.slice();
  sorted.sort(function (a, b) {
    return b.searches - a.searches;
  });
  const top = sorted.slice(0, 5);

  if (top.length === 0) {
    document.getElementById('top-list').innerHTML = '<p class="py-4 text-muted">No searches near you yet this week.</p>';
    return;
  }
  const biggest = top[0].searches;

  let html = '';
  for (const item of top) {
    const medicine = getMedicine(item.medicineId);
    html += `
      <div class="py-3 border-b border-line last:border-b-0">
        <div class="flex items-baseline justify-between gap-3">
          <p class="font-bold">${medicine.name}</p>
          <p class="text-sm font-semibold shrink-0">${searchesText(item.searches)}</p>
        </div>
        ${barHtml(item.searches, biggest)}
      </div>
    `;
  }
  document.getElementById('top-list').innerHTML = html;
}


// ---------- Patients waiting ----------
function showWaitingPatients() {
  let html = '';
  for (const item of demand) {
    if (item.waiting > 0) {
      const medicine = getMedicine(item.medicineId);

      let people = item.waiting + ' patients are';
      if (item.waiting === 1) {
        people = '1 patient is';
      }

      html += `
        <div class="py-3 border-b border-line last:border-b-0 flex flex-col gap-2 md:flex-row md:items-center">
          <p class="flex-1"><strong>${people}</strong> waiting for ${medicine.name}</p>
          <div class="flex items-center justify-between gap-3">
            ${stockBadgeHtml(item.medicineId)}
            <a href="portal-stock.html?medicine=${medicine.id}" class="h-11 px-4 rounded-xl border border-line text-brand font-bold flex items-center hover:border-brand-light">Restock</a>
          </div>
        </div>
      `;
    }
  }

  if (html === '') {
    html = '<p class="py-4 text-muted">No one is waiting right now.</p>';
  }
  document.getElementById('waiting-list').innerHTML = html;
}
