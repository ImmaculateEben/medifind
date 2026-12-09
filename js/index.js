// ============================================================
// Landing page (index.html)
//
// Fills in the sample search result in the hero, using the real
// sample data from data.js, so it matches what results.html shows.
// ============================================================


// Coartem (medicine id 3) is the example medicine.
const exampleMedicine = getMedicine(3);
const exampleStock = findStock(exampleMedicine.id);


// Count the pharmacies that are 3 km away or closer.
let nearbyCount = 0;
for (const item of exampleStock) {
  if (item.pharmacy.distanceKm <= 3) {
    nearbyCount = nearbyCount + 1;
  }
}


// Make one row for each of the 3 nearest pharmacies.
// slice(0, 3) takes the first 3 items of the list.
let rowsHtml = '';
for (const item of exampleStock.slice(0, 3)) {
  rowsHtml += `
    <a href="pharmacy.html?id=${item.pharmacy.id}&medicine=${exampleMedicine.id}" class="flex items-center gap-3 p-3 border border-line rounded-xl hover:border-brand-light">
      <span class="w-10 h-10 rounded-xl bg-mint text-brand text-sm font-extrabold flex items-center justify-center shrink-0">${item.pharmacy.initials}</span>
      <span class="flex-1 min-w-0">
        <span class="block font-bold text-sm">${item.pharmacy.name}</span>
        <span class="flex items-center gap-2 mt-1">
          <span class="text-xs font-bold text-brand bg-mint rounded-full px-2 py-0.5">Verified</span>
          <span class="text-sm font-semibold text-green-700">In stock</span>
        </span>
        <span class="block text-sm text-muted mt-1">${item.pharmacy.distanceKm} km · ${item.pharmacy.area}</span>
      </span>
      <span class="font-extrabold">${formatNaira(item.price)}</span>
    </a>
  `;
}


// Put the title line and the rows into the card.
document.getElementById('sample-results').innerHTML = `
  <div class="flex flex-col gap-1 md:flex-row md:justify-between">
    <strong>${exampleMedicine.name} · ${exampleMedicine.form}</strong>
    <span class="text-sm text-muted">${nearbyCount} pharmacies within 3 km</span>
  </div>
  ${rowsHtml}
`;


// Turn every <i data-lucide="..."> on the page into an icon.
drawIcons();
