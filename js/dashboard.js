(function () {
  var sidebar = document.getElementById("sidebar");
  var menuBtn = document.getElementById("menu-btn");
  var backdrop = document.getElementById("nav-backdrop");
  var toggle = document.getElementById("accepting-toggle");
  var toggleLabel = document.getElementById("accepting-label");
  var notifyBtn = document.getElementById("notify-btn");
  var logoutBtn = document.getElementById("logout-btn");
  var logoutModal = document.getElementById("logout-modal");
  var logoutCancel = document.getElementById("logout-cancel");
  var toast = document.getElementById("toast");
  var toastTimer = null;
  var accepting = true;

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 4200);
  }

  function setMenu(open) {
    sidebar.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    backdrop.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
  }

  menuBtn.addEventListener("click", function () {
    setMenu(!sidebar.classList.contains("is-open"));
  });

  backdrop.addEventListener("click", function () {
    setMenu(false);
  });

  sidebar.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      if (window.matchMedia("(max-width: 860px)").matches) setMenu(false);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (!logoutModal.hidden) {
      closeLogout();
      return;
    }
    if (sidebar.classList.contains("is-open")) setMenu(false);
  });

  toggle.addEventListener("click", function () {
    accepting = !accepting;
    toggle.setAttribute("aria-checked", accepting ? "true" : "false");
    toggleLabel.textContent = accepting ? "Accepting reservations" : "Reservations paused";
    showToast(
      accepting
        ? "GreenCare Pharmacy is accepting reservations again. This stays on this device."
        : "Reservations are paused on this device. Patients are not updated until MediFind is connected."
    );
  });

  notifyBtn.addEventListener("click", function () {
    notifyBtn.disabled = true;
    document.getElementById("notify-label").textContent = "Noted on this device";
    showToast("9 waiting patients are marked to notify. SMS is not sent until MediFind is connected.");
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
})();
