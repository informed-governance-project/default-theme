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

  const link = event.target.closest("[data-sr-versions]");
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (link.getAttribute("aria-busy") === "true") return;

  const dialog = document.getElementById("sr-version-control");
  const url = new URL(link.href);
  url.searchParams.set("dialog", "1");
  link.setAttribute("aria-busy", "true");
  try {
    const response = await fetch(url);
    if (!response.ok || response.redirected) throw new Error("Cannot load procedure versions");
    const html = await response.text();
    if (link.closest("dialog").open) {
      dialog.querySelector("[data-sr-version-body]").innerHTML = html;
      dialog.showModal();
    }
  } catch {
    if (link.closest("dialog").open) window.location.assign(link.href);
  } finally {
    link.removeAttribute("aria-busy");
  }
});
