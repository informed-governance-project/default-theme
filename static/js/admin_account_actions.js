document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("account-action-form");
  const dialog = document.getElementById("account-action-confirm");

  if (!form || !dialog || typeof dialog.showModal !== "function") return;

  const message = dialog.querySelector("[data-account-action-message]");
  const confirmButton = dialog.querySelector("[data-account-action-confirm]");
  const cancelButton = dialog.querySelector("[data-account-action-cancel]");
  let requestedButton = null;
  let requestedUrl = null;
  let requestedSave = null;

  document.querySelectorAll("[data-confirm-message]").forEach(function (button) {
    button.addEventListener("click", function (event) {
      // Hold the submission back until the operator has read what the action implies.
      event.preventDefault();
      requestedButton = button;
      message.textContent = button.dataset.confirmMessage;
      dialog.showModal();
    });
  });

  // Django's delete link is a GET to its own confirmation page. Confirming here instead means
  // posting straight to that view, which deletes on any POST. Unfold's link has no deletelink
  // class: it is the submit row's link to the delete view.
  const deleteLink = document.querySelector('#submit-row a[href*="/delete/"]');
  const deleteMessage = document.getElementById("account-delete-confirm");

  if (deleteLink && deleteMessage) {
    deleteLink.addEventListener("click", function (event) {
      event.preventDefault();
      requestedUrl = deleteLink.href;
      message.textContent = deleteMessage.dataset.confirmMessage;
      dialog.showModal();
    });
  }

  // A changed email address resets the account's password and 2FA, so saving it waits for a
  // confirmation. A change of case only is the same address and saves straight away.
  const emailTemplate = document.getElementById("account-email-change-confirm");
  const emailInput = document.getElementById("id_email");

  if (emailTemplate && emailInput) {
    const userForm = emailInput.form;
    const initialEmail = emailInput.defaultValue.trim().toLowerCase();
    const domainOf = function (email) {
      return email.slice(email.lastIndexOf("@") + 1);
    };
    let emailChangeConfirmed = false;

    userForm.addEventListener("submit", function (event) {
      const newEmail = emailInput.value.trim().toLowerCase();
      if (emailChangeConfirmed || newEmail === initialEmail) return;
      event.preventDefault();
      // The submit row has several buttons (save, save and continue): keep the one clicked.
      requestedSave = function () {
        emailChangeConfirmed = true;
        userForm.requestSubmit(event.submitter);
      };
      const content = emailTemplate.content.cloneNode(true);
      // Shown with the address typed, so a typo is caught before the reset link goes to a stranger.
      content.querySelector("[data-new-email]").textContent = newEmail;
      // Moving an account to another domain, e.g. a free webmail, is the usual sign of a takeover attempt.
      const oldDomain = domainOf(initialEmail);
      const newDomain = domainOf(newEmail);
      if (newDomain !== oldDomain) {
        content.querySelector("[data-old-domain]").textContent = oldDomain;
        content.querySelector("[data-new-domain]").textContent = newDomain;
        content.querySelector("[data-domain-warning]").hidden = false;
      }
      message.replaceChildren(content);
      dialog.showModal();
    });
  }

  confirmButton.addEventListener("click", function () {
    // Read before close(), whose handler clears them.
    const button = requestedButton;
    const url = requestedUrl;
    const save = requestedSave;
    dialog.close();

    if (save) {
      save();
    } else if (button) {
      // Submitting through the button keeps its formaction, so the row the operator confirmed
      // is the row that gets acted on.
      form.requestSubmit(button);
    } else if (url) {
      // delete_view only acts on a non-empty POST body, and this is the field its own
      // confirmation page submits.
      const confirmField = document.createElement("input");
      confirmField.type = "hidden";
      confirmField.name = "post";
      confirmField.value = "yes";
      form.appendChild(confirmField);
      form.action = url;
      form.requestSubmit();
    }
  });

  cancelButton.addEventListener("click", function () {
    dialog.close();
  });

  dialog.addEventListener("close", function () {
    requestedButton = null;
    requestedUrl = null;
    requestedSave = null;
  });
});
