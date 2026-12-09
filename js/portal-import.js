// ============================================================
// Import stock from a CSV file (portal-import.html)
//
// Step 1: the pharmacy chooses a .csv file.
// Step 2: we read it and show every row, with any problems in red.
// Step 3: "Import" saves the good rows with setStock() (from data.js).
//
// Each line of the file looks like:  Augmentin 625mg,9500,12
//                                    (medicine name, price, packs)
// ============================================================


const pharmacyId = portalUser.pharmacyId;

// The rows read from the file (filled in when a file is chosen).
let fileRows = [];

expireOldReservations();
showPortalNav('import', 'Import stock');
showStep(1);


// ---------- The step bar and which step is showing ----------
function showStep(number) {
  // Show only the section for this step.
  document.getElementById('upload-step').classList.toggle('hidden', number !== 1);
  document.getElementById('review-step').classList.toggle('hidden', number !== 2);
  document.getElementById('done-step').classList.toggle('hidden', number !== 3);

  // Draw the step bar: done steps get a tick, the current step is dark green.
  const names = ['Upload', 'Review', 'Done'];
  let html = '';
  for (let i = 0; i < names.length; i++) {
    const stepNumber = i + 1;

    let circle = `<span class="w-8 h-8 rounded-full bg-white border border-line text-muted flex items-center justify-center text-sm font-bold">${stepNumber}</span>`;
    let nameClass = 'text-muted';
    if (stepNumber === number) {
      circle = `<span class="w-8 h-8 rounded-full bg-brand text-white flex items-center justify-center text-sm font-bold">${stepNumber}</span>`;
      nameClass = 'font-bold';
    }
    if (stepNumber < number) {
      circle = `<span class="w-8 h-8 rounded-full bg-mint text-brand flex items-center justify-center"><i data-lucide="check" class="w-4 h-4"></i></span>`;
      nameClass = 'font-semibold text-brand';
    }

    // A short line between the steps (not after the last one).
    let line = '';
    if (stepNumber < names.length) {
      line = '<li aria-hidden="true" class="flex-1 max-w-16 h-px bg-line"></li>';
    }

    html += `<li class="flex items-center gap-2 text-sm">${circle}<span class="${nameClass}">${names[i]}</span></li>${line}`;
  }
  document.getElementById('step-bar').innerHTML = html;

  window.scrollTo(0, 0);
  drawIcons();
}


// ---------- Step 1: choose a file ----------
const fileInput = document.getElementById('file-input');

function showUploadError(message) {
  const errorBox = document.getElementById('upload-error');
  errorBox.textContent = message;
  errorBox.classList.remove('hidden');
  // Clear the file box, so choosing the same file again (after fixing it) still works.
  fileInput.value = '';
}

fileInput.addEventListener('change', function () {
  const file = fileInput.files[0];
  if (!file) {
    return;
  }

  if (!file.name.toLowerCase().endsWith('.csv')) {
    showUploadError('Please choose a .csv file. In Excel: File → Save As → CSV.');
    return;
  }

  // FileReader reads the file on this computer. Nothing is uploaded.
  const reader = new FileReader();

  // This runs when the browser has finished reading the file.
  reader.addEventListener('load', function () {
    fileRows = readCsv(reader.result);

    if (fileRows.length === 0) {
      showUploadError('We could not find any rows in this file.');
      return;
    }

    document.getElementById('upload-error').classList.add('hidden');
    showReview(file.name);
    showStep(2);
  });

  reader.readAsText(file);
});

// "Choose a different file" and "Import another file" go back to step 1.
for (const button of document.querySelectorAll('.choose-again')) {
  button.addEventListener('click', function () {
    // Clear the file box, so choosing the same file again still works.
    fileInput.value = '';
    showStep(1);
  });
}


// ---------- Reading the file ----------

// Turn the text of the file into a list of rows.
// Each row looks like: { lineNumber, name, price, packs, medicine, problem }
// problem is '' when the row is fine.
function readCsv(text) {
  const rows = [];
  const medicineIdsSeen = [];   // the medicines already in a good row
  const lines = text.split('\n');

  for (let i = 0; i < lines.length; i++) {
    // trim() also removes the hidden "\r" that Windows puts at the end of each line.
    const line = lines[i].trim();

    // Skip empty lines.
    if (line === '') {
      continue;
    }

    const parts = line.split(',');
    const name = parts[0].trim();

    // Skip the line with the column names ("medicine name,price,packs").
    if (name.toLowerCase() === 'medicine name') {
      continue;
    }

    // If a value is missing, use '' so the checks below can spot it.
    let priceText = '';
    if (parts.length > 1) {
      priceText = parts[1].trim();
    }
    let packsText = '';
    if (parts.length > 2) {
      packsText = parts[2].trim();
    }

    const row = checkRow(i + 1, name, priceText, packsText, parts.length);

    // The same medicine twice in one file: only the first good row counts.
    if (row.problem === '' && medicineIdsSeen.includes(row.medicine.id)) {
      row.problem = 'Listed twice in this file';
    }
    if (row.problem === '') {
      medicineIdsSeen.push(row.medicine.id);
    }

    rows.push(row);
  }

  return rows;
}

// Check one row and say what is wrong with it (if anything).
function checkRow(lineNumber, name, priceText, packsText, columnCount) {
  const row = {
    lineNumber: lineNumber,
    name: name,
    price: Number(priceText),
    packs: Number(packsText),
    medicine: findMedicineByName(name),
    problem: ''
  };

  if (columnCount > 3) {
    row.problem = 'Too many commas. Write prices without commas (9500, not 9,500).';
  } else if (row.medicine === null) {
    row.problem = 'Not in the MediFind catalogue';
  } else if (priceText === '') {
    row.problem = 'Price is missing';
  } else if (isNaN(row.price) || row.price <= 0) {
    row.problem = 'Price must be a number above 0';
  } else if (packsText === '' || !Number.isInteger(row.packs) || row.packs < 0) {
    row.problem = 'Packs must be a whole number (0 or more)';
  }

  return row;
}

// Find a catalogue medicine by its full name, ignoring capital letters.
// Returns null if there is no medicine with that name.
function findMedicineByName(name) {
  for (const medicine of medicines) {
    if (medicine.name.toLowerCase() === name.toLowerCase()) {
      return medicine;
    }
  }
  return null;
}


// ---------- Step 2: check the rows ----------
function showReview(fileName) {
  let goodCount = 0;
  let html = '';

  for (const row of fileRows) {
    if (row.problem === '') {
      goodCount = goodCount + 1;
    }
    html += reviewRowHtml(row);
  }

  // "7 rows in sample-stock.csv · 6 ready to import · 1 with a problem"
  const problemCount = fileRows.length - goodCount;
  let rowsText = fileRows.length + ' rows';
  if (fileRows.length === 1) {
    rowsText = '1 row';
  }
  let summary = `${rowsText} in ${safeText(fileName)} · <strong class="text-green-800">${goodCount} ready to import</strong>`;
  if (problemCount > 0) {
    summary += ` · <strong class="text-red-700">${problemCount} with a problem</strong>`;
  }
  document.getElementById('review-summary').innerHTML = summary;
  document.getElementById('review-rows').innerHTML = html;

  // The import button says how many rows it will save.
  const importButton = document.getElementById('import-button');
  importButton.disabled = goodCount === 0;
  if (goodCount === 1) {
    importButton.textContent = 'Import 1 row';
  } else {
    importButton.textContent = 'Import ' + goodCount + ' rows';
  }
}

// One row of the table. The text comes from the user's file,
// so it goes through safeText() before it is put into the page.
// "md:hidden" lines only show on phones, "hidden md:table-cell" cells only on computers.
function reviewRowHtml(row) {
  // A row with a problem: red, and we show what is wrong.
  if (row.problem !== '') {
    return `
      <tr class="border-b border-line bg-red-50">
        <td class="hidden md:table-cell py-3 pr-3 text-muted">${row.lineNumber}</td>
        <td class="py-3 pr-3">
          <p class="font-semibold">${safeText(row.name)}</p>
          <p class="md:hidden text-sm text-muted">Line ${row.lineNumber}</p>
        </td>
        <td class="hidden md:table-cell py-3 pr-3"></td>
        <td class="hidden md:table-cell py-3 pr-3"></td>
        <td class="py-3 text-sm font-semibold text-red-700">${row.problem}</td>
      </tr>
    `;
  }

  return `
    <tr class="border-b border-line">
      <td class="hidden md:table-cell py-3 pr-3 text-muted">${row.lineNumber}</td>
      <td class="py-3 pr-3">
        <p class="font-semibold">${row.medicine.name}</p>
        <p class="md:hidden text-sm text-muted">${formatNaira(row.price)} · ${row.packs} packs</p>
      </td>
      <td class="hidden md:table-cell py-3 pr-3">${formatNaira(row.price)}</td>
      <td class="hidden md:table-cell py-3 pr-3">${row.packs}</td>
      <td class="py-3 text-sm">${whatWillHappen(row)}</td>
    </tr>
  `;
}

// Compare the row with what the pharmacy lists now.
function whatWillHappen(row) {
  const current = getStock(pharmacyId, row.medicine.id);

  if (current === null) {
    return '<span class="font-semibold text-brand">New on your list</span>';
  }
  if (current.packs === 0 && row.packs > 0) {
    return '<span class="font-semibold text-green-800">Back in stock</span>';
  }
  if (current.price === row.price && current.packs === row.packs) {
    return '<span class="text-muted">No change</span>';
  }

  // Say what changes: the packs, the price, or both.
  const changes = [];
  if (current.packs !== row.packs) {
    changes.push(`packs ${current.packs} → ${row.packs}`);
  }
  if (current.price !== row.price) {
    changes.push(`price ${formatNaira(current.price)} → ${formatNaira(row.price)}`);
  }
  return 'Update: ' + changes.join(', ');
}


// ---------- Step 3: save the good rows ----------
document.getElementById('import-button').addEventListener('click', function () {
  let savedCount = 0;
  // Medicines that had 0 packs (or were not listed) and now have some.
  const backInStock = [];

  for (const row of fileRows) {
    if (row.problem === '') {
      const current = getStock(pharmacyId, row.medicine.id);
      if (row.packs > 0 && (current === null || current.packs === 0)) {
        backInStock.push(row.medicine.id);
      }

      setStock(pharmacyId, row.medicine.id, row.price, row.packs);
      savedCount = savedCount + 1;
    }
  }

  if (savedCount === 1) {
    document.getElementById('done-title').textContent = 'Imported 1 medicine';
  } else {
    document.getElementById('done-title').textContent = 'Imported ' + savedCount + ' medicines';
  }

  // Tell the pharmacy if patients are waiting for any of them (js/portal-waiting.js).
  showWaitingNotices(backInStock);
  showStep(3);
});
