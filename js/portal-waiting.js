// ============================================================
// "Patients are waiting" notices
// Used by portal-stock.html and portal-import.html.
//
// When a medicine comes back in stock, show how many patients asked
// to be told, with a button that sends them the SMS.
//
// How to use on a page:
//   <div id="waiting-notices"></div>
//   then:  showWaitingNotices([4, 7]);   (a list of medicine ids)
// ============================================================


// "1 patient", "9 patients"
function patientsText(count) {
  if (count === 1) {
    return '1 patient';
  }
  return count + ' patients';
}


// New notices are added below the ones already showing, so a notice
// stays on the page until its button is pressed.
function showWaitingNotices(medicineIds) {
  const box = document.getElementById('waiting-notices');

  for (const medicineId of medicineIds) {
    const item = getDemand(medicineId);
    const alreadyShown = document.getElementById('notice-' + medicineId) !== null;

    // Only medicines that someone is waiting for, and only one notice each.
    if (item !== null && item.waiting > 0 && !alreadyShown) {
      const medicine = getMedicine(medicineId);

      // insertAdjacentHTML('beforeend', ...) adds to the end of the box
      // and keeps what is already in it.
      box.insertAdjacentHTML('beforeend', `
        <div id="notice-${medicine.id}" class="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col gap-3 md:flex-row md:items-center">
          <p class="flex-1 text-amber-900">
            <strong>${patientsText(item.waiting)} waiting for ${medicine.name}.</strong>
            It is back in stock, so you can tell them now.
          </p>
          <button type="button" class="notify-button h-12 px-5 rounded-xl bg-brand text-white font-bold">Notify waiting patients</button>
        </div>
      `);

      // The button inside the notice we just added.
      const notice = document.getElementById('notice-' + medicine.id);
      const button = notice.querySelector('.notify-button');
      button.addEventListener('click', function () {
        const count = notifyWaitingPatients(portalUser.pharmacyId, medicine.id);
        // Replace what is inside the notice with a "sent" message.
        notice.innerHTML = `<p class="font-semibold text-green-800">SMS sent to ${patientsText(count)}.</p>`;
      });
    }
  }
}
