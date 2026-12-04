document.addEventListener("click", async (event) => {
  const opener = event.target.closest("[data-sr-actions]");
  if (opener) {
    document.getElementById(opener.dataset.srActions).showModal();
    return;
  }

  const closer = event.target.closest("[data-sr-close]");
  if (closer) {
    closer.closest("dialog").close();
    return;
  }

  const versions = event.target.closest("[data-sr-versions]");
  if (!versions || versions.getAttribute("aria-busy") === "true") return;

  const dialog = document.getElementById("sr-version-control");
  const body = dialog.querySelector("[data-sr-version-body]");
  const actions = versions.closest("dialog");
  versions.setAttribute("aria-busy", "true");
  try {
    const response = await fetch(versions.dataset.srVersions);
    if (!response.ok || response.redirected) throw new Error("Cannot load procedure versions");
    const html = await response.text();
    if (actions.open) body.innerHTML = html;
  } catch {
    if (actions.open) body.textContent = body.dataset.loadError;
  } finally {
    versions.removeAttribute("aria-busy");
  }
  if (actions.open && !dialog.open) dialog.showModal();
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
