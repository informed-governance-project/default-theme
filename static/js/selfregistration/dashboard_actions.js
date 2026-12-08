document.addEventListener("click", async (event) => {
  const closer = event.target.closest("[data-sr-close]");
  if (closer) {
    closer.closest("dialog").close();
    return;
  }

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
  if (!dialog.open) dialog.showModal();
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
