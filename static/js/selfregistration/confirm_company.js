document.addEventListener("DOMContentLoaded", () => {
  // Opened on load when the operator reached the module without confirming the company.
  const modal = document.querySelector("#sr-confirm-company[data-sr-open]");
  if (modal) {
    bootstrap.Modal.getOrCreateInstance(modal).show();
  }
});
