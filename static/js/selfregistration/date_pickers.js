function initProcedureDatePickers(scope) {
  scope.querySelectorAll('.input-group[data-td-target-input="nearest"]').forEach((group) => {
    const minDate = group.querySelector(".datetimepicker-input")?.dataset.minDate;
    new tempusDominus.TempusDominus(group, {
      ...defaultTempusdOptions,
      promptTimeOnDateChange: false,
      // The modal keeps focus inside itself, so a picker attached to the body could not be used from the keyboard.
      container: group.closest(".modal") ?? document.body,
      localization: { ...defaultTempusdOptions.localization, format: "yyyy-MM-dd" },
      display: {
        ...defaultTempusdOptions.display,
        components: { clock: false, hours: false, minutes: false, seconds: false },
      },
      restrictions: { minDate: minDate ? new Date(`${minDate}T00:00`) : undefined },
    });
  });
}
