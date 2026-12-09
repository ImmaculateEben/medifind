(function () {
  var DAYS = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday"
  ];

  var form = document.getElementById("registration-form");
  var successPanel = document.getElementById("success-panel");
  var formAlert = document.getElementById("form-alert");
  var streetInput = document.getElementById("street-address");
  var areaInput = document.getElementById("area");
  var lgaInput = document.getElementById("lga");
  var phoneInput = document.getElementById("pharmacy-phone");
  var fileInput = document.getElementById("licence-file");
  var fileName = document.getElementById("file-name");
  var uploadButton = document.getElementById("upload-photo");
  var open24 = document.getElementById("open-24");
  var pinSummary = document.getElementById("pin-summary");
  var adjustButton = document.getElementById("adjust-pin");
  var modal = document.getElementById("pin-modal");
  var pinMap = document.getElementById("pin-map");
  var mapPin = document.getElementById("map-pin");
  var mapLabel = document.getElementById("map-label");
  var pinPreview = document.getElementById("pin-preview");
  var pinCancel = document.getElementById("pin-cancel");
  var pinSave = document.getElementById("pin-save");

  var savedPin = { x: 50, y: 46 };
  var draftPin = { x: 50, y: 46 };
  var pinIsCustom = false;
  var dragging = false;
  var lastFocus = null;

  var LGA_BY_AREA = {
    "High Level": "Makurdi, Benue State",
    "Wurukum": "Makurdi, Benue State",
    "Wadata": "Makurdi, Benue State",
    "North Bank": "Makurdi, Benue State",
    "Old GRA": "Makurdi, Benue State",
    "New GRA": "Makurdi, Benue State",
    "Ankpa": "Makurdi, Benue State",
    "Modern Market": "Makurdi, Benue State",
    "Hudco Quarters": "Makurdi, Benue State",
    "Federal Housing": "Makurdi, Benue State"
  };

  function placeName() {
    var street = streetInput.value.trim().replace(/^\d+[a-zA-Z]?\s*/, "");
    return street || "the street address";
  }

  function pinPhrase(pin) {
    var dx = pin.x - 50;
    var dy = pin.y - 46;
    var place = placeName();
    if (Math.abs(dx) < 7 && Math.abs(dy) < 7) {
      return "near " + place;
    }
    var parts = [];
    if (dy < -7) parts.push("north");
    else if (dy > 7) parts.push("south");
    if (dx < -7) parts.push("west");
    else if (dx > 7) parts.push("east");
    return "just " + parts.join("-") + " of " + place;
  }

  function bannerText(pin) {
    return "Map pin set " + pinPhrase(pin) + ". Patients use it for distance and directions.";
  }

  function refreshBanner() {
    pinSummary.textContent = bannerText(savedPin);
  }

  function setError(input, errorId, message) {
    var error = document.getElementById(errorId);
    if (message) {
      input.classList.add("is-invalid");
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", errorId);
      error.hidden = false;
      error.textContent = message;
      return false;
    }
    input.classList.remove("is-invalid");
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");
    error.hidden = true;
    error.textContent = "";
    return true;
  }

  function showTextError(errorId, message) {
    var error = document.getElementById(errorId);
    error.hidden = !message;
    error.textContent = message || "";
    return !message;
  }

  function isValidPhone(value) {
    var compact = value.replace(/[\s()-]/g, "");
    return /^0\d{10}$/.test(compact) || /^\+234\d{10}$/.test(compact);
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function acceptedFile(file) {
    var name = file.name.toLowerCase();
    var extensionOk = /\.(jpe?g|png|pdf)$/.test(name);
    if (!file.type) return extensionOk;
    var typeOk = file.type === "image/jpeg" || file.type === "image/png" || file.type === "application/pdf";
    return extensionOk && typeOk;
  }

  function setDayClosed(day, closed) {
    var row = document.querySelector('.day-row[data-day="' + day + '"]');
    var open = document.getElementById(day + "-open");
    var close = document.getElementById(day + "-close");
    var locked = open24.checked || closed;
    open.disabled = locked;
    close.disabled = locked;
    row.classList.toggle("is-closed", closed && !open24.checked);
  }

  function applyOpen24(enabled) {
    DAYS.forEach(function (day) {
      var closedInput = document.getElementById(day + "-closed");
      var row = document.querySelector('.day-row[data-day="' + day + '"]');
      closedInput.disabled = enabled;
      row.classList.toggle("is-muted", enabled);
      if (enabled) {
        document.getElementById(day + "-open").disabled = true;
        document.getElementById(day + "-close").disabled = true;
        row.classList.remove("is-closed");
      } else {
        setDayClosed(day, closedInput.checked);
      }
    });
  }

  function clearFieldError(input, errorId) {
    if (input.classList.contains("is-invalid")) {
      setError(input, errorId, "");
    }
  }

  function validate() {
    var valid = true;
    var firstInvalid = null;

    function check(input, errorId, message) {
      var ok = setError(input, errorId, message);
      if (!ok) {
        valid = false;
        if (!firstInvalid) firstInvalid = input;
      }
    }

    var name = document.getElementById("pharmacy-name").value.trim();
    check(
      document.getElementById("pharmacy-name"),
      "pharmacy-name-error",
      name.length >= 2 ? "" : "Enter the pharmacy name."
    );

    var street = streetInput.value.trim();
    check(
      streetInput,
      "street-address-error",
      street.length >= 5 ? "" : "Enter the street address."
    );

    check(areaInput, "area-error", areaInput.value ? "" : "Select an area.");

    var lga = lgaInput.value.trim();
    check(lgaInput, "lga-error", lga.length >= 3 ? "" : "Enter the LGA.");

    var phone = phoneInput.value.trim();
    check(
      phoneInput,
      "pharmacy-phone-error",
      isValidPhone(phone) ? "" : "Enter a valid phone number, such as 0803 000 0000."
    );

    var email = document.getElementById("email").value.trim();
    check(
      document.getElementById("email"),
      "email-error",
      email && !isValidEmail(email) ? "Enter a valid email address, or leave this blank." : ""
    );

    var licence = document.getElementById("licence-number").value.trim();
    check(
      document.getElementById("licence-number"),
      "licence-number-error",
      licence.length >= 3 ? "" : "Enter the PCN premises licence number as printed on the certificate."
    );

    var superintendent = document.getElementById("superintendent").value.trim();
    check(
      document.getElementById("superintendent"),
      "superintendent-error",
      superintendent.length >= 3 ? "" : "Enter the superintendent pharmacist."
    );

    var file = fileInput.files && fileInput.files[0];
    var fileMessage = "";
    if (!file) {
      fileMessage = "Upload a JPG, PNG, or PDF of the current licence certificate.";
    } else if (!acceptedFile(file)) {
      fileMessage = "That file type is not accepted. Use JPG, PNG, or PDF.";
    } else if (file.size > 8 * 1024 * 1024) {
      fileMessage = "That file is larger than 8 MB. Choose a smaller photo or PDF.";
    }
    var fileOk = showTextError("licence-file-error", fileMessage);
    document.querySelector(".upload-zone").classList.toggle("is-invalid", !fileOk);
    if (!fileOk) {
      valid = false;
      if (!firstInvalid) firstInvalid = uploadButton;
    }

    var hoursMessage = "";
    if (!open24.checked) {
      var anyOpen = false;
      DAYS.forEach(function (day) {
        if (hoursMessage) return;
        var closed = document.getElementById(day + "-closed").checked;
        if (closed) return;
        anyOpen = true;
        var openValue = document.getElementById(day + "-open").value;
        var closeValue = document.getElementById(day + "-close").value;
        var label = day.charAt(0).toUpperCase() + day.slice(1);
        if (!openValue || !closeValue) {
          hoursMessage = "Enter opening and closing times for " + label + ", or mark the day closed.";
        } else if (closeValue <= openValue) {
          hoursMessage = label + " closing time must be later than the opening time.";
        }
      });
      if (!hoursMessage && !anyOpen) {
        hoursMessage = "Mark the pharmacy as open on at least one day, or choose Open 24 hours.";
      }
    }
    var hoursOk = showTextError("hours-error", hoursMessage);
    if (!hoursOk) {
      valid = false;
      if (!firstInvalid) firstInvalid = open24;
    }

    if (!valid) {
      formAlert.hidden = false;
      formAlert.textContent = "Check the highlighted fields before submitting.";
      if (firstInvalid && firstInvalid.focus) {
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
        firstInvalid.focus();
      }
    } else {
      formAlert.hidden = true;
      formAlert.textContent = "";
    }

    return valid;
  }

  function hoursSummary() {
    if (open24.checked) return "Open 24 hours";
    return DAYS.map(function (day) {
      var label = day.charAt(0).toUpperCase() + day.slice(1);
      if (document.getElementById(day + "-closed").checked) return label + " closed";
      var openValue = document.getElementById(day + "-open").value;
      var closeValue = document.getElementById(day + "-close").value;
      return label + " " + openValue + "–" + closeValue;
    }).join(", ");
  }

  function showSuccess() {
    var name = document.getElementById("pharmacy-name").value.trim();
    var area = areaInput.value;
    var lga = lgaInput.value.trim();
    var phone = phoneInput.value.trim();
    var licence = document.getElementById("licence-number").value.trim();
    var file = fileInput.files[0];

    document.getElementById("success-lead").textContent =
      name + " is pending a licence check. Patients will not see this pharmacy until a MediFind admin confirms the PCN licence.";

    var summary = document.getElementById("success-summary");
    var rows = [
      ["Pharmacy", name],
      ["Location", streetInput.value.trim() + ", " + area + ", " + lga],
      ["Phone", phone],
      ["PCN licence", licence],
      ["Certificate", file ? file.name : ""],
      ["Opening hours", hoursSummary()]
    ];
    summary.innerHTML = "";
    rows.forEach(function (row) {
      var term = document.createElement("dt");
      term.textContent = row[0];
      var detail = document.createElement("dd");
      detail.textContent = row[1];
      summary.appendChild(term);
      summary.appendChild(detail);
    });

    form.hidden = true;
    successPanel.hidden = false;
    successPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function positionPin(pin) {
    mapPin.style.left = pin.x + "%";
    mapPin.style.top = pin.y + "%";
  }

  function updateDraftCopy() {
    var phrase = pinPhrase(draftPin);
    mapLabel.textContent = placeName();
    pinPreview.textContent = "Map pin set " + phrase + ".";
  }

  function moveDraft(clientX, clientY) {
    var rect = pinMap.getBoundingClientRect();
    var x = ((clientX - rect.left) / rect.width) * 100;
    var y = ((clientY - rect.top) / rect.height) * 100;
    draftPin.x = Math.min(92, Math.max(8, x));
    draftPin.y = Math.min(90, Math.max(14, y));
    positionPin(draftPin);
    updateDraftCopy();
  }

  function openModal() {
    draftPin.x = savedPin.x;
    draftPin.y = savedPin.y;
    positionPin(draftPin);
    updateDraftCopy();
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    mapPin.focus();
  }

  function closeModal() {
    modal.hidden = true;
    dragging = false;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  areaInput.addEventListener("change", function () {
    var next = LGA_BY_AREA[areaInput.value];
    if (next) lgaInput.value = next;
    clearFieldError(areaInput, "area-error");
  });

  streetInput.addEventListener("input", function () {
    clearFieldError(streetInput, "street-address-error");
    if (!pinIsCustom) refreshBanner();
  });

  ["pharmacy-name", "lga", "pharmacy-phone", "email", "licence-number", "superintendent"].forEach(function (id) {
    var input = document.getElementById(id);
    input.addEventListener("input", function () {
      clearFieldError(input, id + "-error");
    });
  });

  phoneInput.addEventListener("blur", function () {
    var compact = phoneInput.value.replace(/[\s()-]/g, "");
    if (/^0\d{10}$/.test(compact)) {
      phoneInput.value = compact.slice(0, 4) + " " + compact.slice(4, 7) + " " + compact.slice(7);
    }
  });

  uploadButton.addEventListener("click", function () {
    fileInput.click();
  });

  fileInput.addEventListener("change", function () {
    var file = fileInput.files && fileInput.files[0];
    if (!file) {
      fileName.hidden = true;
      fileName.textContent = "";
      return;
    }
    if (!acceptedFile(file)) {
      fileInput.value = "";
      fileName.hidden = true;
      fileName.textContent = "";
      showTextError("licence-file-error", "That file type is not accepted. Use JPG, PNG, or PDF.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      fileInput.value = "";
      fileName.hidden = true;
      fileName.textContent = "";
      showTextError("licence-file-error", "That file is larger than 8 MB. Choose a smaller photo or PDF.");
      return;
    }
    fileName.hidden = false;
    fileName.textContent = file.name;
    showTextError("licence-file-error", "");
    document.querySelector(".upload-zone").classList.remove("is-invalid");
  });

  open24.addEventListener("change", function () {
    applyOpen24(open24.checked);
    showTextError("hours-error", "");
  });

  DAYS.forEach(function (day) {
    document.getElementById(day + "-closed").addEventListener("change", function (event) {
      if (open24.checked) return;
      setDayClosed(day, event.target.checked);
      showTextError("hours-error", "");
    });
  });

  adjustButton.addEventListener("click", openModal);
  pinCancel.addEventListener("click", closeModal);
  pinSave.addEventListener("click", function () {
    savedPin.x = draftPin.x;
    savedPin.y = draftPin.y;
    pinIsCustom = Math.abs(savedPin.x - 50) >= 7 || Math.abs(savedPin.y - 46) >= 7;
    refreshBanner();
    closeModal();
  });

  modal.addEventListener("click", function (event) {
    if (event.target === modal) closeModal();
  });

  document.addEventListener("keydown", function (event) {
    if (modal.hidden || event.key !== "Escape") return;
    closeModal();
  });

  pinMap.addEventListener("pointerdown", function (event) {
    if (event.target === mapPin || mapPin.contains(event.target)) return;
    moveDraft(event.clientX, event.clientY);
  });

  mapPin.addEventListener("pointerdown", function (event) {
    dragging = true;
    mapPin.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  mapPin.addEventListener("pointermove", function (event) {
    if (!dragging) return;
    moveDraft(event.clientX, event.clientY);
  });

  mapPin.addEventListener("pointerup", function () {
    dragging = false;
  });

  mapPin.addEventListener("pointercancel", function () {
    dragging = false;
  });

  mapPin.addEventListener("keydown", function (event) {
    var step = event.shiftKey ? 8 : 3;
    var moved = true;
    if (event.key === "ArrowLeft") draftPin.x -= step;
    else if (event.key === "ArrowRight") draftPin.x += step;
    else if (event.key === "ArrowUp") draftPin.y -= step;
    else if (event.key === "ArrowDown") draftPin.y += step;
    else moved = false;
    if (!moved) return;
    event.preventDefault();
    draftPin.x = Math.min(92, Math.max(8, draftPin.x));
    draftPin.y = Math.min(90, Math.max(14, draftPin.y));
    positionPin(draftPin);
    updateDraftCopy();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!validate()) return;
    showSuccess();
  });

  applyOpen24(false);
  refreshBanner();
})();
