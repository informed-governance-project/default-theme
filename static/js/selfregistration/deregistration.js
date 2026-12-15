{
  const dialog = document.getElementById("sr-deregistration");
  const body = dialog?.querySelector("[data-sr-deregistration-body]");

  const startDatePickers = () => {
    body.querySelectorAll('.input-group[data-td-target-input="nearest"]').forEach((group) => {
      const minDate = group.querySelector(".datetimepicker-input")?.dataset.minDate;
      new tempusDominus.TempusDominus(group, {
        ...defaultTempusdOptions,
        promptTimeOnDateChange: false,
        // The modal keeps focus inside itself, so a picker attached to the body could not be used from the keyboard.
        container: dialog,
        localization: { ...defaultTempusdOptions.localization, format: "yyyy-MM-dd" },
        display: {
          ...defaultTempusdOptions.display,
          components: { clock: false, hours: false, minutes: false, seconds: false },
        },
        restrictions: { minDate: minDate ? new Date(`${minDate}T00:00`) : undefined },
      });
    });
  };

  document.addEventListener("click", async (event) => {
    const trigger = event.target.closest("[data-sr-deregistration]");
    if (!trigger || !dialog || trigger.getAttribute("aria-busy") === "true") return;
    trigger.setAttribute("aria-busy", "true");
    try {
      const response = await fetch(trigger.dataset.srDeregistration);
      if (!response.ok || response.redirected) throw new Error("Cannot load the deregistration form");
      body.innerHTML = await response.text();
      startDatePickers();
    } catch {
      body.textContent = body.dataset.loadError;
    } finally {
      trigger.removeAttribute("aria-busy");
    }
    bootstrap.Modal.getOrCreateInstance(dialog).show();
  });

  document.addEventListener("submit", async (event) => {
    const form = event.target.closest("[data-sr-deregistration-form]");
    if (!form) return;
    event.preventDefault();
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    try {
      // Following the redirect here would consume the confirmation message before the page reloads.
      const response = await fetch(form.action, { method: "POST", body: new FormData(form), redirect: "manual" });
      if (response.type === "opaqueredirect") {
        window.location.assign(form.dataset.returnUrl);
        return;
      }
      if (response.status !== 400) throw new Error("Cannot send the deregistration");
      body.innerHTML = await response.text();
      startDatePickers();
      body.querySelector('[aria-invalid="true"]')?.focus();
    } catch {
      body.textContent = body.dataset.submitError;
    } finally {
      submit.disabled = false;
    }
  });
}
