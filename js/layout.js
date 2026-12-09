// ============================================================
// Parts that are the same on every patient page:
// the header at the top and the tab bar at the bottom (phones only).
//
// How to use on a page:
//   <div id="header"></div>      at the top of <body>
//   <div id="tab-bar"></div>     at the bottom of <body>
//   then in the page's script:   showHeader('home'); showTabBar('home');
//
// The word you pass ('home', 'search', 'reservations' or 'alerts')
// tells the function which link to highlight.
// ============================================================


// Turns <i data-lucide="..."></i> tags into icons.
// Call it again every time you add new HTML with icons in it.
function drawIcons() {
  lucide.createIcons();
}


function showHeader(activePage) {
  const user = getUser();
  const initials = safeText(user.firstName[0] + user.lastName[0]);
  const alertCount = countBackInStock();

  const links = [
    { page: 'home', text: 'Home', href: 'home.html' },
    { page: 'search', text: 'Find medicine', href: 'results.html' },
    { page: 'reservations', text: 'My reservations', href: 'my-reservations.html' }
  ];

  let linksHtml = '';
  for (const link of links) {
    let style = 'text-muted hover:text-ink';
    if (link.page === activePage) {
      style = 'text-brand font-semibold';
    }
    linksHtml += `<a href="${link.href}" class="${style}">${link.text}</a>`;
  }

  let badge = '';
  if (alertCount > 0) {
    badge = `<span class="absolute -top-1 -right-1 bg-orange-700 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">${alertCount}</span>`;
  }

  const box = document.getElementById('header');
  // The box itself is "sticky", so the header stays at the top while the page scrolls.
  box.className = 'sticky top-0 z-20';
  box.innerHTML = `
    <header class="bg-white border-b border-line">
      <div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <a href="home.html" class="flex items-center gap-2">
          <img src="images/logo.png" alt="" class="w-8 h-8">
          <span class="text-xl font-black text-ink">MEDI<span class="text-brand">FIND</span></span>
        </a>
        <nav class="hidden md:flex items-center gap-8 text-sm">
          ${linksHtml}
        </nav>
        <div class="flex items-center gap-3">
          <a href="my-reservations.html#alerts" class="relative p-2 text-brand" aria-label="Stock alerts">
            <i data-lucide="bell" class="w-5 h-5"></i>
            ${badge}
          </a>
          <a href="my-reservations.html" class="w-9 h-9 rounded-full bg-brand text-white text-sm font-bold flex items-center justify-center" aria-label="My account">
            ${initials}
          </a>
        </div>
      </div>
    </header>
  `;
  drawIcons();
}


function showTabBar(activePage) {
  const tabs = [
    { page: 'home', text: 'Home', icon: 'house', href: 'home.html', count: 0 },
    { page: 'search', text: 'Search', icon: 'search', href: 'results.html', count: 0 },
    { page: 'reservations', text: 'Reservations', icon: 'calendar-check', href: 'my-reservations.html', count: activeReservations().length },
    { page: 'alerts', text: 'Alerts', icon: 'bell', href: 'my-reservations.html#alerts', count: countBackInStock() }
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

  // md:hidden = only show this on phones
  document.getElementById('tab-bar').innerHTML = `
    <nav class="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-line flex z-20">
      ${tabsHtml}
    </nav>
  `;
  drawIcons();
}


// How many watched medicines are back in stock (for the red badge).
function countBackInStock() {
  let count = 0;
  for (const alert of getAlerts()) {
    if (alert.status === 'back') {
      count = count + 1;
    }
  }
  return count;
}
