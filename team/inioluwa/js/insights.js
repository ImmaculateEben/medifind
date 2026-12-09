(function () {
  var stock = [
    { medicine: "Augmentin 625mg", place: "High Level, Wurukum", state: "Restocked today", tone: "ok", action: "Notify waiting", kind: "notify" },
    { medicine: "Insulin glargine 100 IU/ml", place: "High Level, Old GRA", state: "Out of stock", tone: "out", action: "Update stock", kind: "stock" },
    { medicine: "Ventolin inhaler 100mcg", place: "High Level", state: "2 left", tone: "low", action: "Update stock", kind: "stock" },
    { medicine: "Nifedipine 20mg", place: "Modern Market", state: "Not listed", tone: "none", action: "Add medicine", kind: "add" }
  ];

  var periods = {
    "7": {
      appeared: "412",
      appearedNote: "Patients within 5 km",
      reservations: "58",
      reservationsNote: "14% of searches that showed you",
      pickup: "84%",
      pickupNote: "Goal 80% · 49 of 58 collected",
      declined: "1",
      declinedNote: "Of 3 allowed before review",
      unanswered: "29 searches went unanswered",
      example: "Example: 12 people searched for Augmentin 625mg near High Level this week and found no stock.",
      unmet: [12, 8, 5, 4],
      searched: [
        ["Amlodipine 5mg", 64],
        ["Coartem 80/480mg", 51],
        ["Paracetamol 500mg", 38],
        ["Augmentin 625mg", 29],
        ["Metformin 500mg", 22]
      ]
    },
    "30": {
      appeared: "1,580",
      appearedNote: "Patients within 5 km",
      reservations: "221",
      reservationsNote: "14% of searches that showed you",
      pickup: "81%",
      pickupNote: "Goal 80% · 179 of 221 collected",
      declined: "3",
      declinedNote: "Of 6 allowed before review",
      unanswered: "102 searches went unanswered",
      example: "Example: 41 people searched for Augmentin 625mg near High Level this month and found no stock.",
      unmet: [41, 27, 18, 12],
      searched: [
        ["Amlodipine 5mg", 198],
        ["Coartem 80/480mg", 162],
        ["Paracetamol 500mg", 118],
        ["Augmentin 625mg", 91],
        ["Metformin 500mg", 68]
      ]
    },
    "90": {
      appeared: "4,510",
      appearedNote: "Patients within 5 km",
      reservations: "586",
      reservationsNote: "13% of searches that showed you",
      pickup: "79%",
      pickupNote: "Goal 80% · 463 of 586 collected",
      declined: "7",
      declinedNote: "Of 9 allowed before review",
      unanswered: "286 searches went unanswered",
      example: "Example: 118 people searched for Augmentin 625mg near High Level in the last 90 days and found no stock.",
      unmet: [118, 74, 51, 39],
      searched: [
        ["Amlodipine 5mg", 540],
        ["Coartem 80/480mg", 448],
        ["Paracetamol 500mg", 332],
        ["Augmentin 625mg", 251],
        ["Metformin 500mg", 190]
      ]
    }
  };

  var weeks = [
    ["W1", 9, true],
    ["W2", 16, false],
    ["W3", 15, false],
    ["W4", 22, false],
    ["W5", 26, false],
    ["W6", 29, false],
    ["W7", 34, false],
    ["W8", 41, true]
  ];

  var current = "7";
  var toast = document.getElementById("toast");
  var toastTimer = null;

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.hidden = true; }, 3200);
  }

  function metric(label, value, note) {
    return "<article class=\"metric\"><p>" + esc(label) + "</p><strong>" + esc(value) + "</strong><span>" + esc(note) + "</span></article>";
  }

  function render() {
    var data = periods[current];
    document.getElementById("metrics").innerHTML =
      metric("Times you appeared in search", data.appeared, data.appearedNote) +
      metric("Reservations received", data.reservations, data.reservationsNote) +
      metric("Pickup rate", data.pickup, data.pickupNote) +
      metric("Declined for no stock", data.declined, data.declinedNote);

    var maxUnmet = Math.max.apply(null, data.unmet);
    var rows = stock.map(function (item, index) {
      var count = data.unmet[index];
      var width = Math.round((count / maxUnmet) * 100);
      var control = item.kind === "notify"
        ? "<button class=\"action\" type=\"button\" data-notify=\"" + esc(item.medicine) + "\">" + esc(item.action) + "</button>"
        : "<a class=\"action\" href=\"stock.html\">" + esc(item.action) + "</a>";
      return "<tr>" +
        "<td data-label=\"Medicine\">" + esc(item.medicine) + "</td>" +
        "<td class=\"place\" data-label=\"Where patients searched\">" + esc(item.place) + "</td>" +
        "<td data-label=\"Searches with no stock\"><div class=\"bar-line\">" +
          "<button class=\"bar-btn\" type=\"button\" style=\"--w:" + width + "%\" data-tip=\"" + esc(count + " searches for " + item.medicine + " found no stock") + "\" aria-label=\"" + esc(count + " searches with no stock") + "\"></button>" +
          "<b>" + count + "</b></div></td>" +
        "<td class=\"stock stock-" + item.tone + "\" data-label=\"Your stock\">" + esc(item.state) + "</td>" +
        "<td data-label=\"Action\">" + control + "</td>" +
      "</tr>";
    }).join("");

    document.getElementById("unmet").innerHTML =
      "<div class=\"unmet-head\"><div><h2 id=\"unmet-title\">Unmet demand near you</h2>" +
      "<p>Searches within 5 km where no verified pharmacy had stock. Stock these to win new patients.</p></div>" +
      "<span class=\"unanswered\">" + esc(data.unanswered) + "</span></div>" +
      "<table class=\"demand\"><thead><tr>" +
      "<th>Medicine</th><th>Where patients searched</th><th>Searches with no stock</th><th>Your stock</th><th></th>" +
      "</tr></thead><tbody>" + rows + "</tbody></table>" +
      "<p class=\"example\">" + esc(data.example) + "</p>";

    var maxSearch = data.searched[0][1];
    document.getElementById("searched").innerHTML =
      "<h2 id=\"searched-title\">Most searched at GreenCare</h2><div class=\"ranks\">" +
      data.searched.map(function (item) {
        var width = Math.max(8, Math.round((item[1] / maxSearch) * 100));
        return "<div class=\"rank\"><span class=\"rank-name\">" + esc(item[0]) + "</span>" +
          "<button class=\"rank-btn\" type=\"button\" style=\"--w:" + width + "%\" data-tip=\"" + esc(item[0] + " · " + item[1] + " searches") + "\" aria-label=\"" + esc(item[0] + ", " + item[1] + " searches") + "\"></button>" +
          "<b>" + item[1] + "</b></div>";
      }).join("") + "</div>";

    var maxWeek = 41;
    document.getElementById("weeks").innerHTML =
      "<div class=\"chart-head\"><h2 id=\"weeks-title\">Reservations collected per week</h2><span>Last 8 weeks</span></div>" +
      "<div class=\"weeks\">" + weeks.map(function (week) {
        return "<button class=\"week\" type=\"button\" data-tip=\"" + esc(week[0] + " · " + week[1] + " collected") + "\" aria-label=\"" + esc(week[0] + ", " + week[1] + " collected") + "\">" +
          "<span class=\"week-track\">" +
            "<span class=\"week-spacer\" style=\"--space:" + (maxWeek - week[1]) + "\"></span>" +
            "<span class=\"week-num\">" + (week[2] ? week[1] : "") + "</span>" +
            "<span class=\"week-bar\" style=\"--grow:" + week[1] + "\"></span>" +
          "</span>" +
          "<span class=\"week-label\">" + esc(week[0]) + "</span></button>";
      }).join("") + "</div>";

    document.querySelectorAll("[data-period]").forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-period") === current ? "true" : "false");
    });
  }

  document.querySelectorAll("[data-period]").forEach(function (button) {
    button.addEventListener("click", function () {
      current = button.getAttribute("data-period");
      render();
    });
  });

  document.getElementById("unmet").addEventListener("click", function (event) {
    var button = event.target.closest("[data-notify]");
    if (!button) return;
    showToast("Waiting patients for " + button.getAttribute("data-notify") + " were not notified. Nothing was sent.");
  });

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

  render();
})();
