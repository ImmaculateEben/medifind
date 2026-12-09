(function () {
  var reservations = [
    {
      id: "MF1024",
      queue: "new",
      medicine: "Amlodipine 5mg",
      quantity: 1,
      patient: "Mama Doose",
      phone: "0803 ··· 4417",
      price: "₦2,300",
      received: "12:38 PM",
      minutesLeft: 12,
      prescription: true,
      flag: "Prescription to check",
      checks: [
        { id: "name", label: "Patient name matches", checked: true },
        { id: "strength", label: "Amlodipine 5mg, exact strength", checked: true },
        { id: "signed", label: "Signed and dated by a prescriber", checked: false }
      ]
    },
    {
      id: "MF1027",
      queue: "new",
      medicine: "Coartem 80/480mg",
      quantity: 2,
      patient: "Terna A.",
      phone: "0816 ··· 2204",
      price: "₦1,450",
      received: "12:24 PM",
      minutesLeft: 26,
      prescription: false,
      flag: "No prescription needed"
    },
    {
      id: "MF1018",
      queue: "ready",
      medicine: "Losartan 50mg",
      quantity: 1,
      patient: "Ngutor P.",
      phone: "0806 ··· 7741",
      price: "₦900",
      received: "10:12 AM",
      holdUntil: "2:30 PM",
      prescription: false,
      flag: "Held for pickup"
    },
    {
      id: "MF1015",
      queue: "ready",
      medicine: "Cetirizine 10mg",
      quantity: 2,
      patient: "Mwuese L.",
      phone: "0902 ··· 3310",
      price: "₦600",
      received: "9:40 AM",
      holdUntil: "3:40 PM",
      prescription: false,
      flag: "Held for pickup"
    },
    {
      id: "MF1009",
      queue: "ready",
      medicine: "ORS",
      quantity: 3,
      patient: "Terkimbi J.",
      phone: "0814 ··· 9088",
      price: "₦450",
      received: "9:05 AM",
      holdUntil: "4:50 PM",
      prescription: false,
      flag: "Held for pickup"
    },
    {
      id: "MF0991",
      queue: "done",
      medicine: "Paracetamol 500mg",
      quantity: 2,
      patient: "Sewuese A.",
      phone: "0701 ··· 5520",
      price: "₦400",
      received: "8:50 AM",
      collectedAt: "10:15 AM",
      prescription: false,
      flag: "Collected"
    },
    {
      id: "MF0988",
      queue: "done",
      medicine: "Vitamin C 1000mg",
      quantity: 1,
      patient: "Doowuese I.",
      phone: "0805 ··· 6633",
      price: "₦750",
      received: "9:18 AM",
      collectedAt: "11:40 AM",
      prescription: false,
      flag: "Collected"
    },
    {
      id: "MF0982",
      queue: "done",
      medicine: "Ibuprofen 400mg",
      quantity: 1,
      patient: "Terlumun S.",
      phone: "0812 ··· 4471",
      price: "₦500",
      received: "11:02 AM",
      collectedAt: "1:05 PM",
      prescription: false,
      flag: "Collected"
    }
  ];

  var queueName = "new";
  var selectedId = "MF1024";
  var pendingAction = null;

  var queueEl = document.getElementById("queue");
  var detailEl = document.getElementById("detail");
  var toast = document.getElementById("toast");
  var toastTimer = null;
  var sidebar = document.getElementById("sidebar");
  var menuBtn = document.getElementById("menu-btn");
  var backdrop = document.getElementById("nav-backdrop");
  var confirmModal = document.getElementById("confirm-modal");
  var confirmTitle = document.getElementById("confirm-title");
  var confirmBody = document.getElementById("confirm-body");
  var confirmOk = document.getElementById("confirm-ok");
  var confirmCancel = document.getElementById("confirm-cancel");
  var zoomModal = document.getElementById("zoom-modal");
  var logoutModal = document.getElementById("logout-modal");
  var logoutBtn = document.getElementById("logout-btn");
  var logoutCancel = document.getElementById("logout-cancel");

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 4600);
  }

  function count(name) {
    return reservations.filter(function (item) { return item.queue === name; }).length;
  }

  function titleFor(item) {
    return item.medicine + " × " + item.quantity;
  }

  function findSelected() {
    return reservations.filter(function (item) { return item.id === selectedId; })[0] || null;
  }

  function inView() {
    return reservations.filter(function (item) { return item.queue === queueName; });
  }

  function renderTabs() {
    document.getElementById("tab-new").textContent = "New (" + count("new") + ")";
    document.getElementById("tab-ready").textContent = "Ready for pickup (" + count("ready") + ")";
    document.getElementById("tab-done").textContent = "Done today";
    ["new", "ready", "done"].forEach(function (name) {
      document.getElementById("tab-" + name).setAttribute("aria-selected", name === queueName ? "true" : "false");
    });
  }

  function renderQueue() {
    var items = inView();
    queueEl.innerHTML = "";
    if (!items.length) {
      var empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = queueName === "new"
        ? "Nothing is waiting for a reply."
        : "No reservations in this queue.";
      queueEl.appendChild(empty);
      return;
    }
    items.forEach(function (item) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "queue-card" + (item.id === selectedId ? " is-selected" : "");
      button.setAttribute("data-select", item.id);
      button.setAttribute("aria-pressed", item.id === selectedId ? "true" : "false");

      var copy = document.createElement("span");
      var name = document.createElement("strong");
      name.textContent = titleFor(item);
      var who = document.createElement("span");
      who.className = "who";
      who.textContent = item.patient + " · #" + item.id;
      var flag = document.createElement("span");
      flag.className = "flag" + (item.prescription ? "" : " plain");
      flag.textContent = item.flag;
      copy.appendChild(name);
      copy.appendChild(who);
      copy.appendChild(flag);

      var aside = document.createElement("span");
      if (item.queue === "new") {
        aside.className = "mins";
        aside.textContent = item.minutesLeft + " min left";
      } else if (item.queue === "ready") {
        aside.className = "hold-label";
        aside.textContent = "Until " + item.holdUntil;
      } else {
        aside.className = "done-label";
        aside.textContent = item.collectedAt;
      }

      button.appendChild(copy);
      button.appendChild(aside);
      queueEl.appendChild(button);
    });
  }

  function addCheck(list, item, check) {
    var label = document.createElement("label");
    label.className = "check";
    var input = document.createElement("input");
    input.type = "checkbox";
    input.checked = check.checked;
    input.setAttribute("data-check", item.id + ":" + check.id);
    var text = document.createElement("span");
    text.textContent = check.label;
    label.appendChild(input);
    label.appendChild(text);
    list.appendChild(label);
  }

  function renderDetail() {
    var item = findSelected();
    detailEl.innerHTML = "";
    if (!item || item.queue !== queueName) {
      var empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = "Select a reservation to review it.";
      detailEl.appendChild(empty);
      return;
    }

    var back = document.createElement("button");
    back.type = "button";
    back.className = "detail-back";
    back.id = "detail-back";
    back.textContent = "Back to queue";
    detailEl.appendChild(back);

    var top = document.createElement("div");
    top.className = "detail-top";
    var kicker = document.createElement("p");
    kicker.className = "detail-kicker";
    kicker.textContent = "Reservation #" + item.id + " · received " + item.received;
    var pill = document.createElement("span");
    if (item.queue === "new") {
      pill.className = "time-pill";
      pill.textContent = item.minutesLeft + " min left";
    } else if (item.queue === "ready") {
      pill.className = "status-pill";
      pill.textContent = "Until " + item.holdUntil;
    } else {
      pill.className = "status-pill";
      pill.textContent = "Collected " + item.collectedAt;
    }
    top.appendChild(kicker);
    top.appendChild(pill);

    var heading = document.createElement("h2");
    heading.textContent = titleFor(item);
    var meta = document.createElement("p");
    meta.className = "detail-meta";
    meta.textContent = item.patient + " · " + item.phone + " · " + item.price + " to pay at counter";

    detailEl.appendChild(top);
    detailEl.appendChild(heading);
    detailEl.appendChild(meta);

    if (item.prescription) {
      var review = document.createElement("div");
      review.className = "review";
      var photo = document.createElement("button");
      photo.type = "button";
      photo.className = "photo";
      photo.id = "zoom-photo";
      photo.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M7 3.5h7l5 5V20a1.5 1.5 0 0 1-1.5 1.5h-10.5A1.5 1.5 0 0 1 5.5 20V5A1.5 1.5 0 0 1 7 3.5Z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M14 3.5V9h5.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
      var caption = document.createElement("span");
      caption.textContent = "Prescription photo · tap to zoom";
      photo.appendChild(caption);

      var checks = document.createElement("div");
      checks.className = "checks";
      var checkTitle = document.createElement("h3");
      checkTitle.textContent = "Check before approving";
      checks.appendChild(checkTitle);
      item.checks.forEach(function (check) { addCheck(checks, item, check); });
      var fine = document.createElement("p");
      fine.className = "fine";
      fine.textContent = "Photo is private and deleted after 30 days.";
      checks.appendChild(fine);

      review.appendChild(photo);
      review.appendChild(checks);
      detailEl.appendChild(review);
    } else if (item.queue === "new") {
      var note = document.createElement("p");
      note.className = "note";
      note.textContent = "No prescription needed for this medicine.";
      detailEl.appendChild(note);
    }

    if (item.queue === "new") {
      var actions = document.createElement("div");
      actions.className = "detail-actions";
      var approve = document.createElement("button");
      approve.type = "button";
      approve.className = "btn btn-primary";
      approve.id = "approve-btn";
      approve.textContent = "Approve and hold for 3 hours";
      var decline = document.createElement("button");
      decline.type = "button";
      decline.className = "btn btn-danger";
      decline.id = "decline-btn";
      decline.textContent = "Decline";
      actions.appendChild(approve);
      actions.appendChild(decline);
      detailEl.appendChild(actions);
    } else if (item.queue === "ready") {
      var held = document.createElement("p");
      held.className = "note";
      held.textContent = "Approved and held for pickup until " + item.holdUntil + ". The patient is not notified until MediFind is connected.";
      detailEl.appendChild(held);
    } else {
      var done = document.createElement("p");
      done.className = "note";
      done.textContent = "Collected at the counter at " + item.collectedAt + ".";
      detailEl.appendChild(done);
    }
  }

  function render() {
    var visible = inView();
    if (!visible.some(function (item) { return item.id === selectedId; })) {
      selectedId = visible.length ? visible[0].id : null;
    }
    renderTabs();
    renderQueue();
    renderDetail();
  }

  function holdTime() {
    var when = new Date(Date.now() + 3 * 60 * 60 * 1000);
    return when.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }

  function openConfirm(action) {
    var item = findSelected();
    if (!item) return;
    pendingAction = action;
    confirmOk.className = "btn " + (action === "decline" ? "btn-danger" : "btn-primary");
    if (action === "decline") {
      confirmTitle.textContent = "Decline this reservation?";
      confirmBody.textContent = item.patient + " will not have " + titleFor(item) + " held. This decline stays on this device.";
      confirmOk.textContent = "Decline";
    } else {
      var unsigned = item.prescription && item.checks.some(function (check) {
        return check.id === "signed" && !check.checked;
      });
      confirmTitle.textContent = unsigned ? "Prescription check is incomplete" : "Hold this reservation for 3 hours?";
      confirmBody.textContent = unsigned
        ? "Signed and dated by a prescriber is still unchecked. Approve and hold " + titleFor(item) + " anyway? This stays on this device."
        : titleFor(item) + " for " + item.patient + " will move to Ready for pickup. The patient is not told until MediFind is connected.";
      confirmOk.textContent = "Approve and hold";
    }
    confirmModal.hidden = false;
    confirmCancel.focus();
  }

  function closeConfirm() {
    confirmModal.hidden = true;
    pendingAction = null;
  }

  function applyAction() {
    var item = findSelected();
    var action = pendingAction;
    closeConfirm();
    if (!item || !action) return;
    if (action === "approve") {
      item.queue = "ready";
      item.holdUntil = holdTime();
      item.flag = "Held for pickup";
      item.minutesLeft = null;
      queueName = "new";
      showToast(titleFor(item) + " is held until " + item.holdUntil + ". Saved on this device only.");
    } else {
      item.queue = "declined";
      showToast(item.id + " was declined on this device. The patient is not notified yet.");
    }
    detailEl.classList.remove("is-open");
    render();
  }

  document.querySelectorAll(".filters button").forEach(function (button) {
    button.addEventListener("click", function () {
      queueName = button.getAttribute("data-queue");
      selectedId = null;
      detailEl.classList.remove("is-open");
      render();
    });
  });

  queueEl.addEventListener("click", function (event) {
    var card = event.target.closest("[data-select]");
    if (!card) return;
    selectedId = card.getAttribute("data-select");
    render();
    if (window.matchMedia("(max-width: 980px)").matches) {
      detailEl.classList.add("is-open");
      detailEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  detailEl.addEventListener("click", function (event) {
    if (event.target.id === "detail-back") {
      detailEl.classList.remove("is-open");
      return;
    }
    if (event.target.id === "approve-btn") openConfirm("approve");
    if (event.target.id === "decline-btn") openConfirm("decline");
    if (event.target.id === "zoom-photo" || event.target.closest("#zoom-photo")) {
      var item = findSelected();
      if (!item) return;
      document.getElementById("zoom-caption").textContent = item.patient + " · " + titleFor(item) + " · #" + item.id;
      zoomModal.hidden = false;
      document.getElementById("zoom-close").focus();
    }
  });

  detailEl.addEventListener("change", function (event) {
    var input = event.target;
    if (!input.getAttribute("data-check")) return;
    var parts = input.getAttribute("data-check").split(":");
    var item = reservations.filter(function (entry) { return entry.id === parts[0]; })[0];
    if (!item || !item.checks) return;
    item.checks.forEach(function (check) {
      if (check.id === parts[1]) check.checked = input.checked;
    });
  });

  confirmOk.addEventListener("click", applyAction);
  confirmCancel.addEventListener("click", closeConfirm);
  confirmModal.addEventListener("click", function (event) {
    if (event.target === confirmModal) closeConfirm();
  });

  document.getElementById("zoom-close").addEventListener("click", function () {
    zoomModal.hidden = true;
  });
  zoomModal.addEventListener("click", function (event) {
    if (event.target === zoomModal) zoomModal.hidden = true;
  });

  function setMenu(open) {
    sidebar.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    backdrop.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
  }

  menuBtn.addEventListener("click", function () {
    setMenu(!sidebar.classList.contains("is-open"));
  });
  backdrop.addEventListener("click", function () { setMenu(false); });
  sidebar.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      if (window.matchMedia("(max-width: 860px)").matches) setMenu(false);
    });
  });

  function openLogout() {
    logoutModal.hidden = false;
    logoutCancel.focus();
  }
  function closeLogout() {
    logoutModal.hidden = true;
    logoutBtn.focus();
  }
  logoutBtn.addEventListener("click", openLogout);
  logoutCancel.addEventListener("click", closeLogout);
  logoutModal.addEventListener("click", function (event) {
    if (event.target === logoutModal) closeLogout();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (!confirmModal.hidden) closeConfirm();
    else if (!zoomModal.hidden) zoomModal.hidden = true;
    else if (!logoutModal.hidden) closeLogout();
    else if (sidebar.classList.contains("is-open")) setMenu(false);
  });

  render();
})();
