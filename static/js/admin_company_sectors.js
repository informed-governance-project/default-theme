// A regulator user only sees the operators in their sectors (#944). Saving an operator without any of
// them takes it out of their lists, so it waits for a confirmation.
document.addEventListener("DOMContentLoaded", function () {
  const removalMessage = document.getElementById("company-sector-removal-confirm");
  const dialog = document.getElementById("account-action-confirm");
  const sectors = document.getElementById("id_sectors");

  if (!removalMessage || !dialog || !sectors || typeof dialog.showModal !== "function") return;

  const form = sectors.form;
  const message = dialog.querySelector("[data-account-action-message]");
  const confirmButton = dialog.querySelector("[data-account-action-confirm]");
  const cancelButton = dialog.querySelector("[data-account-action-cancel]");
  let confirmed = false;
  let submitter = null;

  const selectedCount = function () {
    // The admin's two-list widget moves the chosen sectors to a "_to" list, and only selects them
    // when the form is submitted.
    const chosen = document.getElementById("id_sectors_to");
    return chosen ? chosen.options.length : sectors.selectedOptions.length;
  };

  form.addEventListener("submit", function (event) {
    if (confirmed || selectedCount() > 0) return;
    event.preventDefault();
    // The submit row has several buttons (save, save and continue): keep the one clicked.
    submitter = event.submitter;
    message.textContent = removalMessage.dataset.confirmMessage;
    dialog.showModal();
  });

  confirmButton.addEventListener("click", function () {
    dialog.close();
    confirmed = true;
    form.requestSubmit(submitter);
  });

  cancelButton.addEventListener("click", function () {
    dialog.close();
  });
});
