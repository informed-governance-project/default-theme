$(document).ready(function () {
  const POLL_INTERVAL_MS = 2000;
  // Backstop for a worker that dies mid-task without ever setting a final status.
  const MAX_POLL_ATTEMPTS = 300;

  const $form = $('#exportIncidentsForm');
  const $regulation = $('#id_regulation');
  // DropdownCheckboxSelectMultiple names the select after the field, not id_<field>.
  const $sectorregulations = $('#sectorregulations');
  const $reports = $('#workflows');
  const $reportsField = $('#incident_export_reports');

  function readJson(id) {
    const $script = $(`#${id}`);
    return $script.length ? JSON.parse($script.text()) : {};
  }

  const sectorregulationsByRegulation = readJson('incident_export_sectorregulations_by_regulation');
  const reportsBySectorregulation = readJson('incident_export_reports_by_sectorregulation');

  function readOptions($select) {
    return $select.find('option').map(function () {
      return { value: Number($(this).val()), text: $(this).text().trim() };
    }).get();
  }

  const allSectorregulations = readOptions($sectorregulations);
  const allReports = readOptions($reports);

  // Rebuild a dropdown with the options allowed, keeping those still ticked.
  function restrictOptions($select, allOptions, allowed) {
    const selected = ($select.val() || []).map(Number);

    // Destroy before the options change: the plugin restores the original select on
    // destroy, so tearing it down afterwards would bring the old options back.
    if ($select.data('multiselect')) {
      $select.multiselect('destroy');
    }

    $select.empty();
    allOptions
      .filter(option => allowed.includes(option.value))
      .forEach(option => {
        const element = new Option(option.text, option.value);
        element.selected = selected.includes(option.value);
        $select.append(element);
      });

    initMultiselect($select);
  }

  // An empty choice stands for every option the choice above leads to.
  function applyRegulationFilter() {
    const regulation = $regulation.val();
    const allowed = regulation
      ? (sectorregulationsByRegulation[regulation] || [])
      : allSectorregulations.map(option => option.value);
    restrictOptions($sectorregulations, allSectorregulations, allowed);
    applySectorregulationFilter();
  }

  function applySectorregulationFilter() {
    const chosen = ($sectorregulations.val() || []).map(String);
    const sectorregulations = chosen.length
      ? chosen
      : $sectorregulations.find('option').map(function () { return $(this).val(); }).get();
    const allowed = [...new Set(sectorregulations.flatMap(id => reportsBySectorregulation[id] || []))];
    restrictOptions($reports, allReports, allowed);
  }

  // A summary has one row per incident whatever its reports, so it takes no report filter.
  function applyMode() {
    const isDetailed = $form.find('input[name="mode"]:checked').val() === 'detailed';
    $reportsField.toggleClass('d-none', !isDetailed);
  }

  initMultiselect($form);
  applyRegulationFilter();
  applyMode();

  $regulation.on('change', applyRegulationFilter);
  $sectorregulations.on('change', applySectorregulationFilter);
  $form.find('input[name="mode"]').on('change', applyMode);

  const datePickers = [];
  document.querySelectorAll('.input-group[data-td-target-input="nearest"]').forEach(function (groupEl) {
    const inputEl = groupEl.querySelector('.datetimepicker-input:not([disabled])');
    const defaultTempusdOptions = {
      allowInputToggle: true,
      promptTimeOnDateChange: false,
      localization: {
        hourCycle: 'h23',
        format: 'yyyy-MM-dd',
      },
      display: {
        buttons: {
          today: false,
          clear: true,
          close: true
        },
        components: {
          calendar: true,
          date: true,
          month: true,
          year: true,
          decades: true,
          clock: false,
          hours: false,
          minutes: false,
          seconds: false,
          useTwentyfourHour: undefined
        },
        icons: {
          time: 'bi bi-clock',
          date: 'bi bi-calendar',
          up: 'bi bi-chevron-up',
          down: 'bi bi-chevron-down',
          previous: 'bi bi-chevron-left',
          next: 'bi bi-chevron-right',
          today: 'bi bi-calendar-check',
          clear: 'bi bi-trash',
          close: 'bi bi-x-lg'
        },
        keyboardNavigation: true,
      }
    };

    const maxDateAttr = inputEl?.getAttribute('data-max-date');
    const minDateAttr = inputEl?.getAttribute('data-min-date');
    const maxDate = maxDateAttr ? new Date(maxDateAttr) : undefined;
    const minDate = minDateAttr ? new Date(minDateAttr) : undefined;
    const options = {
      ...defaultTempusdOptions,
      restrictions: {
        maxDate: maxDate,
        minDate: minDate
      }
    };
    datePickers.push(new tempusDominus.TempusDominus(groupEl, options));
  });

  const fromDateInputId = "id_from_date";
  const toDateInputId = "id_to_date";
  const fromPicker = datePickers.find(p => p.optionsStore.input.id === fromDateInputId);
  const toPicker = datePickers.find(p => p.optionsStore.input.id === toDateInputId);
  let isUpdating = false;

  if (toPicker && fromPicker) {
    $(`#${fromDateInputId}`).on("change", function (e) {
      if (isUpdating) return;
      isUpdating = true;
      const selectedFrom = e.detail.date;
      const currentTo = toPicker.dates.picked[0];

      toPicker.updateOptions({
        restrictions: { minDate: selectedFrom }
      });
      if (currentTo && currentTo < selectedFrom) {
        toPicker.dates.clear();
      }
      isUpdating = false;
    });

  }

  $(`#${toDateInputId}`).on("change", function (e) {
    if (isUpdating) return;
    isUpdating = true;
    const selectedTo = e.detail.date;
    const currentFrom = fromPicker.dates.picked[0];

    fromPicker.updateOptions({
      restrictions: { maxDate: selectedTo }
    });
    if (currentFrom && currentFrom > selectedTo) {
      fromPicker.dates.clear();
    }
    isUpdating = false;
  });

  // Mirrors the markup django-bootstrap5 renders, so the alert is dismissible like the
  // messages the server sends back.
  function buildAlert(message) {
    return (
      `<div class="alert alert-danger alert-dismissible fade show" role="alert">${message}` +
      `<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="${gettext('Close')}"></button></div>`
    );
  }

  function showMessages(html) {
    const messagesContainer = $('#messages-container');
    if (messagesContainer.length && html) {
      messagesContainer.html(html);
    }
  }

  function closeModal() {
    const modalEl = $form.closest('.modal');
    if (!modalEl.length) return;

    const modal = bootstrap.Modal.getInstance(modalEl[0]);
    modalEl[0].addEventListener('hidden.bs.modal', () => {
      document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
      document.body.classList.remove('modal-open');
      document.body.style.removeProperty('overflow');
      document.body.style.removeProperty('padding-right');
    }, { once: true });
    modal.hide();
  }

  function pollExportStatus(exportUuid, attempt = 1) {
    fetch(`/incidents/export_incidents/${exportUuid}/status`, {
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
    })
      .then(response => response.json())
      .then(data => {
        if (data.status === 'RUNNING') {
          if (attempt >= MAX_POLL_ATTEMPTS) {
            stop_spinner();
            closeModal();
            showMessages(buildAlert(gettext('The export is taking longer than expected. Please try again later.')));
            return;
          }
          setTimeout(() => pollExportStatus(exportUuid, attempt + 1), POLL_INTERVAL_MS);
          return;
        }

        stop_spinner();
        closeModal();

        if (data.status === 'DONE' && data.download_uuid) {
          window.location = `/incidents/export_incidents/${data.download_uuid}/download`;
          return;
        }

        showMessages(data.messages);
      })
      .catch(error => {
        console.error('Error:', error);
        stop_spinner();
      });
  }

  $form.on('submit', function (e) {
    e.preventDefault();

    load_spinner();

    fetch($form.attr('action'), {
      method: 'POST',
      headers: { 'X-CSRFToken': getCsrftoken() },
      body: new FormData(this),
    })
      .then(response => response.json().then(data => ({ ok: response.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) {
          stop_spinner();
          closeModal();
          showMessages(data.messages);
          return;
        }

        pollExportStatus(data.export_uuid);
      })
      .catch(error => {
        console.error('Error:', error);
        stop_spinner();
      });
  });
});
