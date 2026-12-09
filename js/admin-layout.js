// ============================================================
// Parts that are the same on every admin page:
// - computers: the dark sidebar on the left
// - phones:    a dark bar at the top with the admin links under it
//
// How to use on a page (see admin-verify.html):
//   <div id="admin-sidebar"></div>
//   <div id="admin-top" class="sticky top-0 z-20 md:hidden"></div>
//   <main class="md:ml-64 ...">  (md:ml-64 leaves room for the sidebar)
//   then in the page's script:   showAdminNav('verify', 'Licence verification');
//
// The first word ('verify', 'catalogue', 'analytics', 'moderation')
// says which link to highlight. The second is the title for the phone top bar.
// ============================================================


function showAdminNav(activePage, title) {
  const links = [
    { page: 'verify', text: 'Licence verification', icon: 'shield-check', href: 'admin-verify.html', count: waitingApplications().length },
    { page: 'catalogue', text: 'Medicine catalogue', icon: 'pill', href: 'admin-catalogue.html', count: getCatalogueRequests().length },
    { page: 'analytics', text: 'Analytics', icon: 'chart-column', href: 'admin-analytics.html', count: 0 },
    { page: 'moderation', text: 'Moderation & flags', icon: 'flag', href: 'admin-analytics.html#moderation', count: openFlagCount() }
  ];

  showAdminSidebar(activePage, links);
  showAdminTop(activePage, title, links);
  drawIcons();
}


// ---------- Computers: sidebar ----------

function showAdminSidebar(activePage, links) {
  let linksHtml = '';
  for (const link of links) {
    let style = 'text-white hover:bg-white/10';
    if (link.page === activePage) {
      style = 'bg-white text-ink';
    }
    let badge = '';
    if (link.count > 0) {
      badge = `<span class="ml-auto bg-orange-700 text-white text-xs font-bold w-6 h-6 shrink-0 rounded-full flex items-center justify-center">${link.count}</span>`;
    }
    linksHtml += `
      <a href="${link.href}" class="flex items-center gap-3 min-h-12 px-4 py-2 rounded-xl font-semibold ${style}">
        <i data-lucide="${link.icon}" class="w-5 h-5 shrink-0"></i> ${link.text}
        ${badge}
      </a>
    `;
  }

  // "hidden md:flex" = only show this on computers
  document.getElementById('admin-sidebar').innerHTML = `
    <aside class="hidden md:flex flex-col fixed top-0 bottom-0 left-0 w-64 bg-ink text-white p-4 gap-6 overflow-y-auto z-20">
      <a href="admin-verify.html" class="flex items-center gap-3">
        <span class="w-11 h-11 rounded-xl bg-white flex items-center justify-center"><img src="images/logo.png" alt="" class="w-8 h-8"></span>
        <span>
          <span class="block text-lg font-black leading-tight">MEDI<span class="text-teal-300">FIND</span></span>
          <span class="block text-xs text-white/70">Admin · Nigeria</span>
        </span>
      </a>

      <nav class="flex flex-col gap-1">
        ${linksHtml}
      </nav>

      <div class="mt-auto border-t border-white/20 pt-4 flex items-center gap-3">
        <span class="w-10 h-10 rounded-full bg-mint text-brand text-sm font-bold flex items-center justify-center">${adminUser.initials}</span>
        <span class="flex-1">
          <span class="block text-sm font-bold">${adminUser.name}</span>
          <span class="block text-xs text-white/70">${adminUser.team}</span>
        </span>
        <a href="index.html" class="p-2 rounded-lg hover:bg-white/10" aria-label="Log out" title="Log out">
          <i data-lucide="log-out" class="w-5 h-5"></i>
        </a>
      </div>
    </aside>
  `;
}


// ---------- Phones: top bar + a row of links ----------

function showAdminTop(activePage, title, links) {
  let linksHtml = '';
  for (const link of links) {
    let style = 'bg-white/10 text-white';
    if (link.page === activePage) {
      style = 'bg-white text-ink';
    }
    let count = '';
    if (link.count > 0) {
      count = ` (${link.count})`;
    }
    linksHtml += `<a href="${link.href}" class="shrink-0 h-11 px-4 rounded-full text-sm font-semibold flex items-center ${style}">${link.text}${count}</a>`;
  }

  document.getElementById('admin-top').innerHTML = `
    <header class="bg-ink text-white">
      <div class="h-16 px-4 flex items-center gap-3">
        <span class="w-10 h-10 shrink-0 rounded-xl bg-white flex items-center justify-center"><img src="images/logo.png" alt="" class="w-7 h-7"></span>
        <span class="flex-1 min-w-0">
          <span class="block font-bold leading-tight">${title}</span>
          <span class="block text-xs text-white/70">MediFind admin · Nigeria</span>
        </span>
        <a href="index.html" class="p-2" aria-label="Log out"><i data-lucide="log-out" class="w-5 h-5"></i></a>
      </div>
      <!-- Scroll sideways to see all the admin pages -->
      <nav class="flex gap-2 overflow-x-auto no-scrollbar px-4 pb-3">
        ${linksHtml}
      </nav>
    </header>
  `;
}
