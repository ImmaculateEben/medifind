// ============================================================
// Parts that are the same on every pharmacy portal page:
// - computers: the green sidebar on the left
// - phones:    the green bar at the top and the tab bar at the bottom
//
// How to use on a page (see portal-dashboard.html):
//   <div id="portal-sidebar"></div>
//   <div id="portal-top" class="sticky top-0 z-20 md:hidden"></div>
//   <main class="md:ml-64 ...">  (md:ml-64 leaves room for the sidebar)
//   <div id="portal-tab-bar"></div>
//   then in the page's script:   showPortalNav('dashboard', 'Dashboard');
//
// The first word ('dashboard', 'queue', 'stock', 'import', 'insights')
// says which link to highlight. The second is the title for the phone top bar.
// ============================================================


function showPortalNav(activePage, title) {
  const pharmacy = getPharmacy(portalUser.pharmacyId);
  const waiting = pharmacyReservations(pharmacy.id, 'pending').length;

  showPortalSidebar(activePage, pharmacy, waiting);
  showPortalTop(title, pharmacy, waiting);
  showPortalTabBar(activePage, waiting);
  drawIcons();
}


// The red number next to "Reservations" (only when something is waiting).
function makeCountBadge(count) {
  if (count === 0) {
    return '';
  }
  return `<span class="ml-auto bg-orange-700 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">${count}</span>`;
}


// ---------- Computers: sidebar ----------

function showPortalSidebar(activePage, pharmacy, waiting) {
  const links = [
    { page: 'dashboard', text: 'Dashboard', icon: 'layout-dashboard', href: 'portal-dashboard.html', count: 0 },
    { page: 'queue', text: 'Reservations', icon: 'calendar-check', href: 'portal-queue.html', count: waiting },
    { page: 'stock', text: 'Stock', icon: 'package', href: 'portal-stock.html', count: 0 },
    { page: 'import', text: 'Bulk CSV import', icon: 'upload', href: 'portal-import.html', count: 0 },
    { page: 'insights', text: 'Insights', icon: 'chart-column', href: 'portal-insights.html', count: 0 }
  ];

  let linksHtml = '';
  for (const link of links) {
    let style = 'text-white hover:bg-white/10';
    if (link.page === activePage) {
      style = 'bg-white text-brand';
    }
    linksHtml += `
      <a href="${link.href}" class="flex items-center gap-3 h-12 px-4 rounded-xl font-semibold ${style}">
        <i data-lucide="${link.icon}" class="w-5 h-5"></i> ${link.text}
        ${makeCountBadge(link.count)}
      </a>
    `;
  }

  // "hidden md:flex" = only show this on computers
  document.getElementById('portal-sidebar').innerHTML = `
    <aside class="hidden md:flex flex-col fixed top-0 bottom-0 left-0 w-64 bg-brand text-white p-4 gap-6 overflow-y-auto z-20">
      <a href="portal-dashboard.html" class="flex items-center gap-3">
        <span class="w-11 h-11 rounded-xl bg-white flex items-center justify-center"><img src="images/logo.png" alt="" class="w-8 h-8"></span>
        <span>
          <span class="block text-lg font-black leading-tight">MEDI<span class="text-teal-300">FIND</span></span>
          <span class="block text-xs text-white/80">Pharmacy portal</span>
        </span>
      </a>

      <div class="bg-white/10 rounded-xl p-3">
        <p class="font-bold text-sm">${pharmacy.name}</p>
        <p class="text-xs text-white/80 flex items-center gap-1 mt-1">
          <i data-lucide="badge-check" class="w-3.5 h-3.5"></i> PCN verified · ${pharmacy.area}
        </p>
      </div>

      <nav class="flex flex-col gap-1">
        ${linksHtml}
        <a href="pharmacy.html?id=${pharmacy.id}" target="_blank" class="flex items-center gap-3 h-12 px-4 rounded-xl font-semibold text-white hover:bg-white/10">
          <i data-lucide="store" class="w-5 h-5"></i> Public profile
        </a>
      </nav>

      <div class="mt-auto border-t border-white/20 pt-4 flex items-center gap-3">
        <span class="w-10 h-10 rounded-full bg-white text-brand text-sm font-bold flex items-center justify-center">${portalUser.initials}</span>
        <span class="flex-1">
          <span class="block text-sm font-bold">${portalUser.name}</span>
          <span class="block text-xs text-white/80">${portalUser.role}</span>
        </span>
        <a href="index.html" class="p-2 rounded-lg hover:bg-white/10" aria-label="Log out" title="Log out">
          <i data-lucide="log-out" class="w-5 h-5"></i>
        </a>
      </div>
    </aside>
  `;
}


// ---------- Phones: top bar ----------

function showPortalTop(title, pharmacy, waiting) {
  let badge = '';
  if (waiting > 0) {
    badge = `<span class="absolute -top-1 -right-1 bg-orange-700 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">${waiting}</span>`;
  }

  document.getElementById('portal-top').innerHTML = `
    <header class="bg-brand text-white h-16 px-4 flex items-center gap-3">
      <span class="w-10 h-10 shrink-0 rounded-xl bg-white flex items-center justify-center"><img src="images/logo.png" alt="" class="w-7 h-7"></span>
      <span class="flex-1 min-w-0">
        <span class="block font-bold leading-tight">${title}</span>
        <span class="block text-xs text-white/80 truncate">${pharmacy.name} · Verified</span>
      </span>
      <a href="portal-queue.html" class="relative p-2" aria-label="Reservation requests">
        <i data-lucide="bell" class="w-5 h-5"></i>
        ${badge}
      </a>
      <span class="w-9 h-9 rounded-full bg-white text-brand text-sm font-bold flex items-center justify-center">${portalUser.initials}</span>
    </header>
  `;
}


// ---------- Phones: tab bar with a "More" menu ----------

function showPortalTabBar(activePage, waiting) {
  const tabs = [
    { page: 'dashboard', text: 'Dashboard', icon: 'layout-dashboard', href: 'portal-dashboard.html', count: 0 },
    { page: 'queue', text: 'Queue', icon: 'calendar-check', href: 'portal-queue.html', count: waiting },
    { page: 'stock', text: 'Stock', icon: 'package', href: 'portal-stock.html', count: 0 }
  ];

  let tabsHtml = '';
  for (const tab of tabs) {
    let iconStyle = 'text-muted';
    let textStyle = 'text-muted';
    if (tab.page === activePage) {
      iconStyle = 'bg-mint text-brand';
      textStyle = 'text-brand font-semibold';
    }
    let badge = '';
    if (tab.count > 0) {
      badge = `<span class="absolute -top-1 right-2 bg-orange-700 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">${tab.count}</span>`;
    }
    tabsHtml += `
      <a href="${tab.href}" class="flex-1 flex flex-col items-center gap-1 py-2">
        <span class="relative px-4 py-1 rounded-full ${iconStyle}">
          <i data-lucide="${tab.icon}" class="w-5 h-5"></i>
          ${badge}
        </span>
        <span class="text-[11px] ${textStyle}">${tab.text}</span>
      </a>
    `;
  }

  // "More" is highlighted when you are on one of the pages inside its menu.
  let moreIcon = 'text-muted';
  let moreText = 'text-muted';
  if (activePage === 'import' || activePage === 'insights') {
    moreIcon = 'bg-mint text-brand';
    moreText = 'text-brand font-semibold';
  }

  document.getElementById('portal-tab-bar').innerHTML = `
    <div class="md:hidden fixed bottom-0 left-0 right-0 z-20">
      <!-- The "More" menu. Hidden until the More tab is tapped. -->
      <div id="more-menu" class="hidden bg-white border-t border-line shadow-lg px-4 py-2 flex flex-col">
        <a href="portal-import.html" class="h-12 flex items-center gap-3 font-semibold"><i data-lucide="upload" class="w-5 h-5 text-brand"></i> Bulk CSV import</a>
        <a href="portal-insights.html" class="h-12 flex items-center gap-3 font-semibold"><i data-lucide="chart-column" class="w-5 h-5 text-brand"></i> Insights</a>
        <a href="pharmacy.html?id=${portalUser.pharmacyId}" class="h-12 flex items-center gap-3 font-semibold"><i data-lucide="store" class="w-5 h-5 text-brand"></i> Public profile</a>
        <a href="index.html" class="h-12 flex items-center gap-3 font-semibold"><i data-lucide="log-out" class="w-5 h-5 text-brand"></i> Log out</a>
      </div>
      <nav class="bg-white border-t border-line flex">
        ${tabsHtml}
        <button id="more-button" type="button" class="flex-1 flex flex-col items-center gap-1 py-2">
          <span class="px-4 py-1 rounded-full ${moreIcon}"><i data-lucide="ellipsis" class="w-5 h-5"></i></span>
          <span class="text-[11px] ${moreText}">More</span>
        </button>
      </nav>
    </div>
  `;

  // Tapping "More" shows the menu; tapping it again hides it.
  document.getElementById('more-button').addEventListener('click', function () {
    document.getElementById('more-menu').classList.toggle('hidden');
  });
}
