document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("sr-export");
  const trigger = document.querySelector("[data-sr-export]");
  if (!modal || !trigger) {
    return;
  }

  // The register export lists each register's versions; offer only those of the chosen register.
  function filterVersions() {
    const register = modal.querySelector("#id_register");
    const version = modal.querySelector("#id_version");
    const data = modal.querySelector("#sr-register-versions");
    if (!register || !version || !data) {
      return;
    }
    const versions = Object.fromEntries(JSON.parse(data.textContent).map(([key, _label, items]) => [key, items]));
    register.addEventListener("change", () => {
      version.replaceChildren(...versions[register.value].map(([reference, label]) => new Option(label, reference)));
    });
  }

  trigger.addEventListener("click", async (event) => {
    event.preventDefault();
    const response = await fetch(trigger.href, { headers: { "X-Requested-With": "XMLHttpRequest" } });
    if (!response.ok) {
      window.location.reload();
      return;
    }
    modal.querySelector(".modal-dialog").innerHTML = await response.text();
    filterVersions();
    initMultiselect($(modal.querySelector("form")));
    // The file downloads in place, so the page stays and the modal has done its job.
    modal.querySelector("form").addEventListener("submit", () => {
      bootstrap.Modal.getInstance(modal).hide();
    });
    bootstrap.Modal.getOrCreateInstance(modal).show();
  });
});
