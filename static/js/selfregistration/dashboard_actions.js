document.addEventListener("click", async (event) => {
  const versions = event.target.closest("[data-sr-versions]");
  if (!versions || versions.getAttribute("aria-busy") === "true") return;

  const dialog = document.getElementById("sr-version-control");
  const body = dialog.querySelector("[data-sr-version-body]");
  versions.setAttribute("aria-busy", "true");
  try {
    const response = await fetch(versions.dataset.srVersions);
    if (!response.ok || response.redirected) throw new Error("Cannot load procedure versions");
    body.innerHTML = await response.text();
  } catch {
    body.textContent = body.dataset.loadError;
  } finally {
    versions.removeAttribute("aria-busy");
  }
  bootstrap.Modal.getOrCreateInstance(dialog).show();
});

const deleteProcedureModal = document.getElementById("sr-delete-procedure");
deleteProcedureModal?.addEventListener("show.bs.modal", (event) => {
  const url = event.relatedTarget?.dataset.deleteUrl;
  if (!url) {
    event.preventDefault();
    return;
  }
  document.getElementById("sr-delete-procedure-form").action = url;
});

$(document).on("click", "[data-sr-log]", function () {
  const dialog = document.getElementById("sr-access-log");
  if (dialog.hasAttribute("aria-busy")) return;

  dialog.setAttribute("aria-busy", "true");
  $(dialog).find(".modal-dialog").load(this.dataset.srLog, function (_, status) {
    dialog.removeAttribute("aria-busy");
    if (status === "error" || !dialog.querySelector("#access_log_label")) {
      window.location.reload();
      return;
    }
    bootstrap.Modal.getOrCreateInstance(dialog).show();
  });
});
