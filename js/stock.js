(function () {
  var LOW_BELOW = 5;
  var LISTED_BASE = 142;

  var medicines = [
    { id: "amlodipine-5", name: "Amlodipine 5mg", detail: "Norvasc, generics", rx: true, form: "Tablet", pack: "28", price: 2300, qty: 3 },
    { id: "amlodipine-10", name: "Amlodipine 10mg", detail: "Norvasc, generics", rx: true, form: "Tablet", pack: "28", price: 3100, qty: 14 },
    { id: "coartem", name: "Artemether/Lumefantrine 80/480mg", detail: "Coartem", rx: false, form: "Tablet", pack: "6", price: 5800, qty: 22 },
    { id: "augmentin", name: "Co-amoxiclav 625mg", detail: "Augmentin", rx: true, form: "Tablet", pack: "14", price: 9500, qty: 9 },
    { id: "lantus", name: "Insulin glargine 100 IU/ml", detail: "Lantus", rx: true, form: "Pen", pack: "3ml", price: 14000, qty: 0 },
    { id: "ventolin", name: "Salbutamol inhaler 100mcg", detail: "Ventolin", rx: false, form: "Inhaler", pack: "", price: 4500, qty: 2 },
    { id: "paracetamol", name: "Paracetamol 500mg", detail: "Panadol, Emzor", rx: false, form: "Tablet", pack: "16", price: 600, qty: 60 },
    { id: "cetirizine", name: "Cetirizine 10mg", detail: "Zyrtec", rx: false, form: "Tablet", pack: "10", price: 900, qty: 18 }
  ];

  var catalogue = [
    { id: "lisinopril-10", label: "Lisinopril 10mg · Tablet", name: "Lisinopril 10mg", generic: "lisinopril", brand: "Zestril", category: "Blood pressure", rx: true, form: "Tablet", pack: "28" },
    { id: "metformin-500", label: "Metformin 500mg · Tablet", name: "Metformin 500mg", generic: "metformin", brand: "Glucophage", category: "Diabetes", rx: true, form: "Tablet", pack: "28" },
    { id: "atorvastatin-20", label: "Atorvastatin 20mg · Tablet", name: "Atorvastatin 20mg", generic: "atorvastatin", brand: "Lipitor", category: "Cholesterol", rx: true, form: "Tablet", pack: "30" },
    { id: "omeprazole-20", label: "Omeprazole 20mg · Capsule", name: "Omeprazole 20mg", generic: "omeprazole", brand: "Losec", category: "Stomach", rx: true, form: "Capsule", pack: "14" },
    { id: "vitamin-c", label: "Vitamin C 1000mg · Tablet", name: "Vitamin C 1000mg", generic: "ascorbic acid", brand: "Emzor", category: "Vitamins", rx: false, form: "Tablet", pack: "20" },
    { id: "losartan-50", label: "Losartan 50mg · Tablet", name: "Losartan 50mg", generic: "losartan", brand: "Cozaar", category: "Blood pressure", rx: true, form: "Tablet", pack: "28" }
  ];

  var baseCount = medicines.length;
  var savedSnapshot = snapshot();
  var filter = "all";
  var selected = catalogue[0];
  var editingId = null;

  var body = document.getElementById("stock-body");
  var empty = document.getElementById("stock-empty");
  var meta = document.getElementById("stock-meta");
  var search = document.getElementById("stock-search");
  var filterButtons = document.querySelectorAll("[data-filter]");
  var lowButton = document.getElementById("filter-low");
  var outButton = document.getElementById("filter-out");
  var changesBtn = document.getElementById("changes-btn");
  var catalogueInput = document.getElementById("catalogue-input");
  var suggest = document.getElementById("suggest");
  var catalogueMeta = document.getElementById("catalogue-meta");
  var addForm = document.getElementById("add-form");
  var addPrice = document.getElementById("add-price");
  var addPacks = document.getElementById("add-packs");
  var addError = document.getElementById("add-error");
  var toast = document.getElementById("toast");
  var toastTimer = null;

  var sidebar = document.getElementById("sidebar");
  var backdrop = document.getElementById("nav-backdrop");
  var menuBtn = document.getElementById("menu-btn");
  var logoutModal = document.getElementById("logout-modal");
  var editModal = document.getElementById("edit-modal");
  var requestModal = document.getElementById("request-modal");

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatPrice(value) {
    return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function parseWhole(value) {
    var raw = String(value).replace(/,/g, "").trim();
    if (!/^\d+$/.test(raw)) return null;
    var number = Number(raw);
    if (number > 9999999) return null;
    return number;
  }

  function statusOf(qty) {
    if (qty <= 0) return "out";
    if (qty < LOW_BELOW) return "low";
    return "in";
  }

  function statusText(kind) {
    if (kind === "low") return "Low stock";
    if (kind === "out") return "Out of stock";
    return "In stock";
  }

  function findMedicine(id) {
    for (var i = 0; i < medicines.length; i += 1) {
      if (medicines[i].id === id) return medicines[i];
    }
    return null;
  }

  function snapshot() {
    return JSON.stringify(medicines.map(function (med) {
      return { id: med.id, price: med.price, qty: med.qty };
    }));
  }

  function changeCount() {
    var before = JSON.parse(savedSnapshot);
    var map = {};
    before.forEach(function (row) { map[row.id] = row; });
    var count = 0;
    medicines.forEach(function (med) {
      var prev = map[med.id];
      if (!prev || prev.price !== med.price || prev.qty !== med.qty) count += 1;
    });
    return count;
  }

  function countStatus(kind) {
    return medicines.filter(function (med) { return statusOf(med.qty) === kind; }).length;
  }

  function visibleMedicines() {
    var query = search.value.trim().toLowerCase();
    return medicines.filter(function (med) {
      var kind = statusOf(med.qty);
      if (filter === "low" && kind !== "low") return false;
      if (filter === "out" && kind !== "out") return false;
      if (!query) return true;
      var hay = (med.name + " " + med.detail + " " + med.form).toLowerCase();
      return hay.indexOf(query) !== -1;
    });
  }

  function formLabel(med) {
    if (!med.pack) return esc(med.form);
    return esc(med.form) + " · " + esc(med.pack);
  }

  function renderTable() {
    var rows = visibleMedicines();
    if (!rows.length) {
      body.innerHTML = "";
      empty.hidden = false;
      empty.textContent = search.value.trim()
        ? "No medicines match this search."
        : "No medicines in this filter.";
      return;
    }
    empty.hidden = true;
    body.innerHTML = rows.map(function (med) {
      var kind = statusOf(med.qty);
      var sub = esc(med.detail) + (med.rx ? ' <span class="rx">Rx</span>' : "");
      return (
        "<tr>" +
          '<td class="medicine" data-label="Medicine">' +
            '<button class="med-name" type="button" data-edit="' + esc(med.id) + '">' + esc(med.name) + "</button>" +
            '<div class="med-sub">' + sub + "</div>" +
          "</td>" +
          '<td data-label="Form"><span class="form-cell">' + formLabel(med) + "</span></td>" +
          '<td data-label="Price (N)">' +
            '<input class="price-input" type="text" inputmode="numeric" aria-label="Price for ' + esc(med.name) + '" data-price="' + esc(med.id) + '" value="' + formatPrice(med.price) + '">' +
          "</td>" +
          '<td data-label="Quantity">' +
            '<div class="stepper">' +
              '<button type="button" data-step="-1" data-id="' + esc(med.id) + '" aria-label="Decrease ' + esc(med.name) + '"' + (med.qty === 0 ? " disabled" : "") + ">−</button>" +
              '<span class="qty-value">' + med.qty + "</span>" +
              '<button type="button" data-step="1" data-id="' + esc(med.id) + '" aria-label="Increase ' + esc(med.name) + '">+</button>' +
            "</div>" +
          "</td>" +
          '<td data-label="Status"><span class="pill pill-' + kind + '">' + statusText(kind) + "</span></td>" +
        "</tr>"
      );
    }).join("");
  }

  function refreshChrome() {
    var changes = changeCount();
    lowButton.textContent = "Low stock (" + countStatus("low") + ")";
    outButton.textContent = "Out of stock (" + countStatus("out") + ")";
    meta.textContent = (LISTED_BASE + (medicines.length - baseCount)) + " medicines listed · last full update today at 8:05 AM";
    changesBtn.disabled = changes === 0;
    changesBtn.classList.toggle("is-dirty", changes > 0);
    changesBtn.textContent = changes === 0 ? "No changes" : (changes === 1 ? "1 change" : changes + " changes");
    filterButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-filter") === filter ? "true" : "false");
    });
  }

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 3200);
  }

  function showError(node, message) {
    node.textContent = message;
    node.hidden = false;
  }

  function clearError(node) {
    node.textContent = "";
    node.hidden = true;
  }

  function renderMeta() {
    if (!selected) {
      catalogueMeta.hidden = true;
      return;
    }
    catalogueMeta.hidden = false;
    var rx = selected.rx
      ? '<strong class="need-rx">Prescription needed</strong>'
      : "No prescription";
    catalogueMeta.innerHTML =
      "Generic: " + esc(selected.generic) + " · Brand: " + esc(selected.brand) +
      "<br>Category: " + esc(selected.category) + " · " + rx;
  }

  function renderSuggestions() {
    var value = catalogueInput.value.trim().toLowerCase();
    if (!value || (selected && selected.label.toLowerCase() === value)) {
      suggest.hidden = true;
      suggest.innerHTML = "";
      return;
    }
    var matches = catalogue.filter(function (item) {
      var hay = (item.label + " " + item.generic + " " + item.brand + " " + item.category).toLowerCase();
      return hay.indexOf(value) !== -1;
    });
    if (!matches.length) {
      suggest.innerHTML = '<li class="miss">No catalogue match</li>';
    } else {
      suggest.innerHTML = matches.map(function (item) {
        return '<li><button type="button" data-pick="' + esc(item.id) + '">' + esc(item.label) + "</button></li>";
      }).join("");
    }
    suggest.hidden = false;
  }

  function chooseCatalogue(item) {
    selected = item;
    catalogueInput.value = item.label;
    suggest.hidden = true;
    renderMeta();
    clearError(addError);
  }

  function openModal(modal) {
    modal.hidden = false;
  }

  function closeModal(modal) {
    modal.hidden = true;
  }

  function openEdit(id) {
    var med = findMedicine(id);
    if (!med) return;
    editingId = id;
    document.getElementById("edit-summary").textContent = med.name + " · " + med.detail;
    document.getElementById("edit-price").value = formatPrice(med.price);
    document.getElementById("edit-qty").value = String(med.qty);
    clearError(document.getElementById("edit-error"));
    openModal(editModal);
    document.getElementById("edit-price").focus();
  }

  function saveEdit() {
    var med = findMedicine(editingId);
    var error = document.getElementById("edit-error");
    if (!med) return;
    var price = parseWhole(document.getElementById("edit-price").value);
    var qty = parseWhole(document.getElementById("edit-qty").value);
    if (price === null) {
      showError(error, "Enter a price as a whole number.");
      return;
    }
    if (qty === null) {
      showError(error, "Enter a quantity as a whole number.");
      return;
    }
    med.price = price;
    med.qty = qty;
    closeModal(editModal);
    editingId = null;
    renderTable();
    refreshChrome();
    showToast(med.name + " updated on this device. Nothing was sent to a server.");
  }

  function openRequest() {
    var typed = catalogueInput.value.trim();
    var known = selected && selected.label.toLowerCase() === typed.toLowerCase();
    document.getElementById("request-name").value = known ? "" : typed;
    clearError(document.getElementById("request-error"));
    openModal(requestModal);
    document.getElementById("request-name").focus();
  }

  function keepRequest() {
    var input = document.getElementById("request-name");
    var error = document.getElementById("request-error");
    var name = input.value.trim();
    if (!name) {
      showError(error, "Enter the medicine name.");
      input.focus();
      return;
    }
    clearError(error);
    closeModal(requestModal);
    showToast("Request for " + name + " kept on this device. It was not sent to MediFind.");
  }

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

  body.addEventListener("click", function (event) {
    var stepBtn = event.target.closest("[data-step]");
    if (stepBtn) {
      var med = findMedicine(stepBtn.getAttribute("data-id"));
      if (!med) return;
      var next = med.qty + Number(stepBtn.getAttribute("data-step"));
      if (next < 0 || next > 9999) return;
      med.qty = next;
      renderTable();
      refreshChrome();
      return;
    }
    var editBtn = event.target.closest("[data-edit]");
    if (editBtn) openEdit(editBtn.getAttribute("data-edit"));
  });

  body.addEventListener("input", function (event) {
    var input = event.target.closest("[data-price]");
    if (!input) return;
    var med = findMedicine(input.getAttribute("data-price"));
    if (!med) return;
    var price = parseWhole(input.value);
    if (price === null) {
      input.setAttribute("aria-invalid", "true");
      return;
    }
    input.removeAttribute("aria-invalid");
    med.price = price;
    refreshChrome();
  });

  body.addEventListener("focusout", function (event) {
    var input = event.target.closest("[data-price]");
    if (!input) return;
    var med = findMedicine(input.getAttribute("data-price"));
    if (!med) return;
    var price = parseWhole(input.value);
    if (price === null) {
      input.value = formatPrice(med.price);
      input.removeAttribute("aria-invalid");
      showToast("Enter a price as a whole number.");
      return;
    }
    med.price = price;
    input.value = formatPrice(price);
    refreshChrome();
  });

  search.addEventListener("input", function () {
    renderTable();
  });

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      filter = button.getAttribute("data-filter");
      refreshChrome();
      renderTable();
    });
  });

  changesBtn.addEventListener("click", function () {
    if (changesBtn.disabled) return;
    savedSnapshot = snapshot();
    refreshChrome();
    showToast("Changes kept on this device. Nothing was sent to a server.");
  });

  catalogueInput.addEventListener("input", function () {
    var value = catalogueInput.value.trim().toLowerCase();
    selected = null;
    for (var i = 0; i < catalogue.length; i += 1) {
      if (catalogue[i].label.toLowerCase() === value) {
        selected = catalogue[i];
        break;
      }
    }
    renderMeta();
    renderSuggestions();
  });

  catalogueInput.addEventListener("focus", renderSuggestions);

  catalogueInput.addEventListener("blur", function () {
    window.setTimeout(function () { suggest.hidden = true; }, 150);
  });

  suggest.addEventListener("mousedown", function (event) {
    var pick = event.target.closest("[data-pick]");
    if (!pick) return;
    event.preventDefault();
    for (var i = 0; i < catalogue.length; i += 1) {
      if (catalogue[i].id === pick.getAttribute("data-pick")) {
        chooseCatalogue(catalogue[i]);
        break;
      }
    }
  });

  addForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var price = parseWhole(addPrice.value);
    var packs = parseWhole(addPacks.value);
    if (!selected) {
      showError(addError, "Choose a medicine from the MediFind catalogue.");
      catalogueInput.focus();
      return;
    }
    if (price === null) {
      showError(addError, "Enter a price as a whole number.");
      addPrice.focus();
      return;
    }
    if (packs === null) {
      showError(addError, "Enter packs as a whole number.");
      addPacks.focus();
      return;
    }
    if (findMedicine(selected.id)) {
      showError(addError, selected.name + " is already in your stock. Update its quantity in the list.");
      return;
    }
    medicines.push({
      id: selected.id,
      name: selected.name,
      detail: selected.brand,
      rx: selected.rx,
      form: selected.form,
      pack: selected.pack,
      price: price,
      qty: packs
    });
    clearError(addError);
    addPrice.value = "0";
    addPacks.value = "0";
    filter = "all";
    search.value = "";
    renderTable();
    refreshChrome();
    showToast(selected.name + " added on this device. Nothing was sent to a server.");
  });

  document.getElementById("catalogue-request").addEventListener("click", openRequest);
  document.getElementById("edit-cancel").addEventListener("click", function () {
    closeModal(editModal);
    editingId = null;
  });
  document.getElementById("edit-save").addEventListener("click", saveEdit);
  document.getElementById("request-cancel").addEventListener("click", function () {
    closeModal(requestModal);
  });
  document.getElementById("request-keep").addEventListener("click", keepRequest);

  editModal.addEventListener("click", function (event) {
    if (event.target === editModal) closeModal(editModal);
  });
  requestModal.addEventListener("click", function (event) {
    if (event.target === requestModal) closeModal(requestModal);
  });
  logoutModal.addEventListener("click", function (event) {
    if (event.target === logoutModal) closeModal(logoutModal);
  });

  document.getElementById("logout-btn").addEventListener("click", function () {
    openModal(logoutModal);
    document.getElementById("logout-cancel").focus();
  });
  document.getElementById("logout-cancel").addEventListener("click", function () {
    closeModal(logoutModal);
  });

  menuBtn.addEventListener("click", function () {
    if (sidebar.classList.contains("is-open")) closeMenu();
    else openMenu();
  });
  backdrop.addEventListener("click", closeMenu);

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (!editModal.hidden) closeModal(editModal);
    else if (!requestModal.hidden) closeModal(requestModal);
    else if (!logoutModal.hidden) closeModal(logoutModal);
    else if (sidebar.classList.contains("is-open")) closeMenu();
  });

  renderMeta();
  renderTable();
  refreshChrome();
})();
