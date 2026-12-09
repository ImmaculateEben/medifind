(function () {
  var FORM_ALIASES = {
    tab: "tablet", tabs: "tablet", tablet: "tablet", tablets: "tablet",
    cap: "capsule", caps: "capsule", capsule: "capsule", capsules: "capsule",
    inhaler: "inhaler", pen: "pen", cream: "cream", syrup: "syrup",
    sachet: "sachet", injection: "injection", inj: "injection", infusion: "infusion"
  };

  var baseCatalogue = [
    { name: "Amlodipine", strength: "5mg", form: "Tablet" },
    { name: "Co-amoxiclav", strength: "625mg", form: "Tablet" },
    { name: "Paracetamol", strength: "500mg", form: "Tablet" },
    { name: "Metformin", strength: "500mg", form: "Tablet" }
  ];

  var extraRows = [
    ["Ibuprofen", "Brufen", "400mg", "Tablet", "500", "30"],
    ["Losartan", "Cozaar", "50mg", "Tablet", "900", "20"],
    ["Atorvastatin", "Lipitor", "20mg", "Tablet", "2500", "15"],
    ["Omeprazole", "Losec", "20mg", "Capsule", "800", "24"],
    ["Lisinopril", "Zestril", "10mg", "Tablet", "1200", "18"],
    ["Cetirizine", "Zyrtec", "10mg", "Tablet", "900", "18"],
    ["Amoxicillin", "Amoxil", "500mg", "Capsule", "1500", "21"],
    ["Artemether/Lumefantrine", "Coartem", "80/480mg", "Tablet", "5800", "22"],
    ["Salbutamol", "Ventolin", "100mcg", "Inhaler", "4500", "8"],
    ["Amlodipine", "Norvasc", "10mg", "Tablet", "3100", "14"],
    ["Ciprofloxacin", "Cipro", "500mg", "Tablet", "1200", "16"],
    ["Azithromycin", "Zithromax", "500mg", "Tablet", "2800", "6"],
    ["Metronidazole", "Flagyl", "400mg", "Tablet", "400", "40"],
    ["Diclofenac", "Voltaren", "50mg", "Tablet", "350", "30"],
    ["Loratadine", "Claritin", "10mg", "Tablet", "700", "20"],
    ["Hydrochlorothiazide", "Esidrex", "25mg", "Tablet", "450", "28"],
    ["Glibenclamide", "Daonil", "5mg", "Tablet", "600", "20"],
    ["Folic acid", "Emzor", "5mg", "Tablet", "200", "50"],
    ["Ferrous sulfate", "Feroglobin", "200mg", "Tablet", "550", "25"],
    ["Zinc", "Emzor", "20mg", "Tablet", "300", "30"],
    ["Chlorpheniramine", "Piriton", "4mg", "Tablet", "200", "50"],
    ["Prednisolone", "Deltacortril", "5mg", "Tablet", "400", "30"],
    ["Atenolol", "Tenormin", "50mg", "Tablet", "800", "20"],
    ["Nifedipine", "Adalat", "20mg", "Tablet", "900", "16"],
    ["Enalapril", "Renitec", "10mg", "Tablet", "1100", "18"],
    ["Aspirin", "Disprin", "75mg", "Tablet", "300", "40"],
    ["Clopidogrel", "Plavix", "75mg", "Tablet", "3500", "10"],
    ["Simvastatin", "Zocor", "20mg", "Tablet", "1600", "12"],
    ["Fluconazole", "Diflucan", "150mg", "Capsule", "900", "8"],
    ["Doxycycline", "Vibramycin", "100mg", "Capsule", "1100", "14"],
    ["Albendazole", "Zentel", "400mg", "Tablet", "500", "10"],
    ["Bisoprolol", "Concor", "5mg", "Tablet", "1300", "14"],
    ["Spironolactone", "Aldactone", "25mg", "Tablet", "600", "16"],
    ["Furosemide", "Lasix", "40mg", "Tablet", "350", "24"],
    ["Montelukast", "Singulair", "10mg", "Tablet", "2800", "8"],
    ["Ondansetron", "Zofran", "4mg", "Tablet", "1500", "10"],
    ["Amoxicillin", "Amoxil", "250mg", "Capsule", "900", "20"],
    ["Metformin", "Glucophage", "850mg", "Tablet", "700", "12"],
    ["Paracetamol", "Emzor", "1000mg", "Tablet", "400", "20"],
    ["Insulin glargine", "Lantus", "100IU/ml", "Pen", "14000", "4"],
    ["Clotrimazole", "Canesten", "1%", "Cream", "1800", "8"],
    ["ORS", "UNICEF", "20.5g", "Sachet", "150", "36"]
  ];

  var featured = [
    ["Amlodipine", "Norvasc", "5mg", "Tablet", "2300", "12"],
    ["Co-amoxiclav", "Augmentin", "625mg", "Tablet", "9500", "10"],
    ["Amlodipin", "", "5 mg", "Tab", "2300", "4"],
    ["Paracetamol", "Emzor", "500mg", "Tablet", "", "60"],
    ["Vitamin C", "", "1000mg", "Effervescent", "1500", "20"],
    ["Metformin", "Glucophage", "500mg", "Tablet", "1800", "-2"]
  ];

  var catalogue = baseCatalogue.concat(extraRows.map(function (row) {
    return { name: row[0], strength: row[2], form: row[3] };
  }));

  var RESULT = {
    ready: ["Ready", "result-ready"],
    spelling: ["Spelling matched", "result-spell"],
    "price-missing": ["Price missing", "result-price"],
    "price-invalid": ["Price invalid", "result-price"],
    "qty-negative": ["Quantity below 0", "result-qty"],
    "qty-invalid": ["Quantity invalid", "result-bad"],
    unmatched: ["Not in catalogue", "result-miss"],
    duplicate: ["Duplicate", "result-bad"],
    "name-missing": ["Name missing", "result-bad"]
  };

  var fileName = "";
  var rows = [];
  var imported = false;
  var step = "review";
  var lastSummary = null;

  var uploadPanel = document.getElementById("panel-upload");
  var reviewPanel = document.getElementById("panel-review");
  var donePanel = document.getElementById("panel-done");
  var previewBody = document.getElementById("preview-body");
  var fileError = document.getElementById("file-error");
  var fileInput = document.getElementById("file-input");
  var dropzone = document.getElementById("dropzone");

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normName(value) {
    return String(value).toLowerCase().replace(/[\s-]+/g, "");
  }

  function normStrength(value) {
    return String(value).toLowerCase().replace(/\s+/g, "");
  }

  function normForm(value) {
    var key = String(value).toLowerCase().trim();
    return FORM_ALIASES[key] || key;
  }

  function distance(a, b) {
    var prev = [];
    var i, j;
    for (j = 0; j <= b.length; j += 1) prev[j] = j;
    for (i = 1; i <= a.length; i += 1) {
      var curr = [i];
      for (j = 1; j <= b.length; j += 1) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
      }
      prev = curr;
    }
    return prev[b.length];
  }

  function catalogueLabel(item) {
    return item.name + " " + item.strength + " " + item.form;
  }

  function findMatch(name, strength, form) {
    var n = normName(name);
    var s = normStrength(strength);
    var f = normForm(form);
    var exact = null;
    var spelling = null;
    var best = 3;
    catalogue.forEach(function (item) {
      if (normStrength(item.strength) !== s || normForm(item.form) !== f) return;
      var gap = distance(n, normName(item.name));
      if (gap === 0) exact = item;
      else if (gap < best && gap <= 2 && n.length > 3) {
        best = gap;
        spelling = item;
      }
    });
    if (exact) return { item: exact, spelling: false };
    if (spelling) return { item: spelling, spelling: true };
    return null;
  }

  function classify(parsed) {
    var seen = {};
    return parsed.map(function (row) {
      var key = normName(row.name) + "|" + normStrength(row.strength) + "|" + normForm(row.form);
      var next = {
        line: row.line,
        raw: row.raw,
        name: row.name,
        brand: row.brand,
        strength: row.strength,
        form: row.form,
        priceText: row.price,
        qtyText: row.qty,
        match: "Not in catalogue",
        status: "unmatched"
      };
      if (!row.name.trim()) {
        next.status = "name-missing";
        next.match = "—";
        return next;
      }
      if (seen[key]) {
        next.status = "duplicate";
        next.match = "Same medicine as an earlier row";
        return next;
      }
      seen[key] = true;
      var found = findMatch(row.name, row.strength, row.form);
      if (!found) return next;
      next.match = catalogueLabel(found.item);
      var price = String(row.price).trim().replace(/,/g, "");
      var qty = String(row.qty).trim();
      if (price === "") next.status = "price-missing";
      else if (!/^\d+$/.test(price)) next.status = "price-invalid";
      else if (!/^-?\d+$/.test(qty)) next.status = "qty-invalid";
      else if (Number(qty) < 0) next.status = "qty-negative";
      else if (found.spelling) {
        next.status = "spelling";
        next.match += " · check";
      } else next.status = "ready";
      return next;
    });
  }

  function parseCsv(text) {
    var source = String(text).replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    var lines = source.split("\n").filter(function (line) { return line.trim() !== ""; });
    if (!lines.length) return { error: "That CSV has no rows." };
    var start = 0;
    var first = lines[0].toLowerCase();
    if (first.indexOf("name") === 0 || first.indexOf("medicine") === 0) start = 1;
    if (start >= lines.length) return { error: "Add at least one medicine under the header row." };
    var parsed = [];
    for (var i = start; i < lines.length; i += 1) {
      var fields = splitCsvLine(lines[i]);
      while (fields.length < 6) fields.push("");
      parsed.push({
        line: i + 1,
        raw: displayRaw(fields.slice(0, 6)),
        name: fields[0].trim(),
        brand: fields[1].trim(),
        strength: fields[2].trim(),
        form: fields[3].trim(),
        price: fields[4].trim(),
        qty: fields[5].trim()
      });
    }
    return { rows: classify(parsed) };
  }

  function splitCsvLine(line) {
    var fields = [];
    var cell = "";
    var quoted = false;
    for (var i = 0; i < line.length; i += 1) {
      var ch = line.charAt(i);
      if (quoted) {
        if (ch === '"' && line.charAt(i + 1) === '"') { cell += '"'; i += 1; }
        else if (ch === '"') quoted = false;
        else cell += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ",") { fields.push(cell); cell = ""; }
      else cell += ch;
    }
    fields.push(cell);
    return fields;
  }

  function displayRaw(fields) {
    return fields.map(function (field) { return field.trim(); }).join(",");
  }

  function formatPrice(row) {
    if (row.status === "price-missing") return "—";
    var cleaned = String(row.priceText).replace(/,/g, "").trim();
    if (!/^\d+$/.test(cleaned)) return row.priceText || "—";
    return cleaned.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function counts() {
    var ready = 0;
    var spelling = 0;
    var fix = 0;
    rows.forEach(function (row) {
      if (row.status === "ready") ready += 1;
      else if (row.status === "spelling") spelling += 1;
      else fix += 1;
    });
    return { ready: ready, spelling: spelling, fix: fix, importable: ready + spelling };
  }

  function importLabel() {
    var tally = counts();
    if (!tally.importable) return "No rows to import";
    var label = "Import " + tally.importable + (tally.importable === 1 ? " row" : " rows");
    if (tally.fix) label += ", skip " + tally.fix;
    return label;
  }

  function renderBadges() {
    var tally = counts();
    var html = '<span class="badge badge-ready">' + tally.ready + " ready</span>";
    if (tally.fix) html += '<span class="badge badge-fix">' + tally.fix + " need a fix</span>";
    if (tally.spelling) html += '<span class="badge badge-spell">' + tally.spelling + " spelling matched</span>";
    document.getElementById("badges").innerHTML = html;
    document.getElementById("file-name").textContent = fileName;
    document.getElementById("file-count").textContent = rows.length + (rows.length === 1 ? " row read" : " rows read");
    var button = document.getElementById("import-btn");
    button.textContent = importLabel();
    button.disabled = tally.importable === 0;
  }

  function renderTable() {
    previewBody.innerHTML = rows.map(function (row) {
      var result = RESULT[row.status];
      var match = esc(row.match);
      if (row.status === "spelling") {
        match = esc(row.match.replace(" · check", "")) + ' <span class="check">· check</span>';
      }
      return "<tr>" +
        '<td data-label="Row">' + row.line + "</td>" +
        '<td data-label="In your file"><span class="raw">' + esc(row.raw) + "</span></td>" +
        '<td data-label="Catalogue match"><span class="match">' + match + "</span></td>" +
        '<td class="price" data-label="Price (N)">' + esc(formatPrice(row)) + "</td>" +
        '<td class="qty" data-label="Qty">' + esc(row.qtyText || "—") + "</td>" +
        '<td data-label="Result"><span class="result ' + result[1] + '">' + result[0] + "</span></td>" +
      "</tr>";
    }).join("");
    renderBadges();
  }

  function showError(message) {
    fileError.textContent = message;
    fileError.hidden = !message;
  }

  function setStep(next) {
    if (next === "review" && !rows.length) next = "upload";
    if (next === "done" && !imported) return;
    step = next;
    uploadPanel.hidden = step !== "upload";
    reviewPanel.hidden = step !== "review";
    donePanel.hidden = step !== "done";
    document.getElementById("upload-back").hidden = !(step === "upload" && rows.length);
    var uploadBtn = document.getElementById("step-upload");
    var reviewBtn = document.getElementById("step-review");
    var doneBtn = document.getElementById("step-done");
    uploadBtn.className = "step" + (step === "upload" ? " is-current" : " is-complete");
    uploadBtn.setAttribute("aria-selected", step === "upload" ? "true" : "false");
    reviewBtn.disabled = !rows.length;
    reviewBtn.className = "step" + (step === "review" ? " is-current" : (imported ? " is-complete" : ""));
    reviewBtn.setAttribute("aria-selected", step === "review" ? "true" : "false");
    doneBtn.disabled = !imported;
    doneBtn.className = "step" + (step === "done" ? " is-current" : "");
    doneBtn.setAttribute("aria-selected", step === "done" ? "true" : "false");
  }

  function loadText(name, text) {
    if (text.length > 2000000) {
      showError("That file is too large. Use a CSV under 2 MB.");
      setStep("upload");
      return;
    }
    var parsed = parseCsv(text);
    if (parsed.error) {
      showError(parsed.error);
      setStep("upload");
      return;
    }
    fileName = name;
    rows = parsed.rows;
    imported = false;
    lastSummary = null;
    showError("");
    renderTable();
    setStep("review");
  }

  function readFile(file) {
    var name = file.name || "stock.csv";
    if (!/\.csv$/i.test(name) && file.type && file.type !== "text/csv" && file.type !== "application/vnd.ms-excel") {
      showError("Only CSV files can be imported.");
      setStep("upload");
      return;
    }
    if (!/\.csv$/i.test(name)) {
      showError("Only CSV files can be imported.");
      setStep("upload");
      return;
    }
    var reader = new FileReader();
    reader.onload = function () { loadText(name, String(reader.result || "")); };
    reader.onerror = function () {
      showError("That file could not be read on this device.");
      setStep("upload");
    };
    reader.readAsText(file);
  }

  function sampleCsv() {
    var lines = ["name,brand,strength,form,price,quantity"];
    featured.concat(extraRows).forEach(function (row) { lines.push(row.join(",")); });
    return lines.join("\n");
  }

  function mode() {
    var selected = document.querySelector('input[name="import-mode"]:checked');
    return selected ? selected.value : "replace";
  }

  function runImport() {
    var tally = counts();
    if (!tally.importable) return;
    var skipped = rows.filter(function (row) { return row.status !== "ready" && row.status !== "spelling"; });
    imported = true;
    lastSummary = { mode: mode(), imported: tally.importable, skipped: skipped };
    var verb = lastSummary.mode === "add"
      ? "Quantities in the accepted rows would be added to what is already on MediFind."
      : "Prices and quantities in the accepted rows would replace what is on MediFind now.";
    document.getElementById("done-title").textContent = tally.importable + (tally.importable === 1 ? " row kept on this device" : " rows kept on this device");
    document.getElementById("done-lead").textContent = verb + " " + skipped.length + (skipped.length === 1 ? " row was skipped." : " rows were skipped.");
    var detail = document.getElementById("done-detail");
    if (!skipped.length) {
      detail.innerHTML = "<p class=\"done-note\">Every row in " + esc(fileName) + " was accepted.</p>";
    } else {
      detail.innerHTML = "<ul class=\"skip-list\">" + skipped.map(function (row) {
        return "<li><strong>Row " + row.line + ".</strong> " + esc(row.name || "Blank name") + " · " + RESULT[row.status][0] + "</li>";
      }).join("") + "</ul>";
    }
    setStep("done");
  }

  function resetToUpload() {
    rows = [];
    fileName = "";
    imported = false;
    lastSummary = null;
    fileInput.value = "";
    showError("");
    setStep("upload");
  }

  function downloadTemplate() {
    var csv = "name,brand,strength,form,price,quantity\nAmlodipine,Norvasc,5mg,Tablet,2300,12\n";
    var blob = new Blob([csv], { type: "text/csv" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "medifind-stock-template.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  document.getElementById("browse-btn").addEventListener("click", function () { fileInput.click(); });
  fileInput.addEventListener("change", function () {
    if (fileInput.files && fileInput.files[0]) readFile(fileInput.files[0]);
  });
  dropzone.addEventListener("dragover", function (event) {
    event.preventDefault();
    dropzone.classList.add("is-over");
  });
  dropzone.addEventListener("dragleave", function () { dropzone.classList.remove("is-over"); });
  dropzone.addEventListener("drop", function (event) {
    event.preventDefault();
    dropzone.classList.remove("is-over");
    var file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
    if (!file) return;
    readFile(file);
  });
  document.getElementById("template-btn").addEventListener("click", downloadTemplate);
  document.getElementById("different-file").addEventListener("click", resetToUpload);
  document.getElementById("another-file").addEventListener("click", resetToUpload);
  document.getElementById("back-review").addEventListener("click", function () { setStep("review"); });
  document.getElementById("import-btn").addEventListener("click", runImport);
  document.getElementById("step-upload").addEventListener("click", function () { setStep("upload"); });
  document.getElementById("step-review").addEventListener("click", function () { setStep("review"); });
  document.getElementById("step-done").addEventListener("click", function () { setStep("done"); });

  var sidebar = document.getElementById("sidebar");
  var backdrop = document.getElementById("nav-backdrop");
  var logoutModal = document.getElementById("logout-modal");

  function openMenu() {
    sidebar.classList.add("is-open");
    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeMenu() {
    sidebar.classList.remove("is-open");
    backdrop.hidden = true;
    document.body.style.overflow = "";
  }
  document.getElementById("menu-btn").addEventListener("click", function () {
    if (sidebar.classList.contains("is-open")) closeMenu();
    else openMenu();
  });
  backdrop.addEventListener("click", closeMenu);
  document.getElementById("logout-btn").addEventListener("click", function () {
    logoutModal.hidden = false;
    document.getElementById("logout-cancel").focus();
  });
  document.getElementById("logout-cancel").addEventListener("click", function () { logoutModal.hidden = true; });
  logoutModal.addEventListener("click", function (event) {
    if (event.target === logoutModal) logoutModal.hidden = true;
  });
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (!logoutModal.hidden) logoutModal.hidden = true;
    else if (sidebar.classList.contains("is-open")) closeMenu();
  });

  loadText("greencare-stock-dec.csv", sampleCsv());
})();
