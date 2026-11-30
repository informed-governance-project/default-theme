document.querySelectorAll('.is-valid').forEach(function (element) {
  element.classList.remove('is-valid');
});

// Catch session expiration and redirect to login page 
$(document).ajaxError(function (event, xhr) {
  if (xhr.status === 401) {
    try {
      let response = JSON.parse(xhr.responseText);
      window.location.href = response.login_url || "/";
    } catch (e) {
      window.location.href = "/";
    }
    return;
  }
});

// Templates reverse per-row URLs with this UUID, which the script swaps for the row's own.
const URL_ID_PLACEHOLDER = '00000000-0000-0000-0000-000000000000';

var datatableTranslations = {
  info: gettext("Showing _START_ to _END_ of _TOTAL_ entries"),
  lengthMenu: gettext("_MENU_ entries per page"),
  aria: { orderable: gettext(": Activate to sort") },
};
// Default options for Summernote Editor
const summernoteMap = {
  en: "en-US",
  fr: "fr-FR",
  de: "de-DE",
  nl: "nl-NL",
};
const summernoteLang = summernoteMap[$('html').attr('lang')] || "en-US";
const summernoteScript = document.createElement("script");
summernoteScript.src =`/static/npm_components/summernote/dist/lang/summernote-${summernoteLang}.min.js`;
const summernoteDefaultOptions = {
  lang: summernoteLang,
  height: 300,
  codeviewFilter: true,
  codeviewIframeFilter: true,
  disableDragAndDrop: true,
  toolbar: [
    ['style', ['bold', 'italic', 'underline', 'clear']],
    ['fontstyle', ['fontsize', 'color']],
    ['para', ['ul', 'ol', 'paragraph', 'height']],
    ['insert', ['link', 'picture']],
    ['misc', ['fullscreen', 'undo', 'redo']]
  ],
  callbacks: {
    onInit: function () {
      $(this).removeClass('d-none');
    }
  }
};

const summernoteDisabledOptions = {
  codeviewFilter: true,
  codeviewIframeFilter: true,
  disableResizeEditor: true,
  disableDragAndDrop: true,
  shortcuts: false,
  toolbar: [],
  callbacks: {
    onInit: function () {
      $(this).summernote('disable');
      $(this).next('.note-editor').find('.note-statusbar').remove()
    }
  }
};



// Default options for tempus dominus
const defaultTempusdOptions = {
  allowInputToggle: true,
  promptTimeOnDateChange: true,
  promptTimeOnDateChangeTransitionDelay: 50,
  localization: {
    hourCycle: 'h23',
    format: 'yyyy-MM-dd HH:mm',
  },
  display: {
    buttons: {
      today: false,
      clear: true,
      close: true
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


// initialize all tooltips
var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'))
var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
  return new bootstrap.Tooltip(tooltipTriggerEl, { delay: 200 })
})

// The browser focuses the first invalid field to show its validation message,
// which would also open the field's tooltip on top of it. Keep tooltips of
// invalid fields off until the user answers or leaves the field.
// "invalid" does not bubble, hence the capture listeners.
var suppressedTooltips = new Set();
document.addEventListener('invalid', function (event) {
  var tooltip = bootstrap.Tooltip.getInstance(event.target);
  if (tooltip) {
    tooltip.hide();
    tooltip.disable();
    suppressedTooltips.add(tooltip);
  }
}, true);
['change', 'focusout'].forEach(function (eventName) {
  document.addEventListener(eventName, function (event) {
    var tooltip = bootstrap.Tooltip.getInstance(event.target);
    if (tooltip && suppressedTooltips.has(tooltip)) {
      suppressedTooltips.forEach(function (t) { t.enable(); });
      suppressedTooltips.clear();
    }
  }, true);
});

const MULTISELECT_DEFAULTS = {
  maxHeight: 400,
  buttonWidth: '100%',
  widthSynchronizationMode: 'always',
  buttonTextAlignment: 'left',
  nonSelectedText: gettext('Nothing selected'),
  nSelectedText: gettext('items selected'),
  allSelectedText: gettext('All selected'),
  selectAllText: gettext('Select all'),
  numberDisplayed: 3,
  enableClickableOptGroups: true,
  enableCollapsibleOptGroups: true,
  collapseOptGroupsByDefault: true,
  includeSelectAllOption: true,
  disableIfEmpty: true,
  selectAllValue: 0,
  templates: {
    option: '<button class="multiselect-option dropdown-item text-wrap small"></button>',
    optionGroup: '<button type="button" class="multiselect-group dropdown-item d-flex fw-bolder text-wrap small"></button>',
  }
};

/**
 * Apply the multiselect plugin to every .multiselectcheckbox under `scope`
 * (the whole document when omitted), or to `scope` itself when it is one.
 *
 * An already-initialized select is destroyed and rebuilt, which is what lets this
 * refresh a dropdown whose options changed. It also means `scope` matters: pass the
 * modal or the form, never the document, or opening a modal re-renders every dropdown
 * on the page behind it with the modal's own options.
 *
 * `overrides.templates` replaces the default templates wholesale rather than merging
 * key by key, so a caller always gets exactly the set of templates it passes.
 */
window.initMultiselect = function (scope, overrides) {
  const $scope = scope ? $(scope) : $(document);
  const config = Object.assign({}, MULTISELECT_DEFAULTS, overrides || {});

  $scope.find('.multiselectcheckbox').addBack('.multiselectcheckbox').each(function () {
    const $select = $(this);
    if ($select.data('multiselect')) {
      $select.multiselect('destroy');
    }
    $select.multiselect(config);
    labelMultiselectButton($select);
  });
};

// The plugin hides the select behind a button of its own, which the select's label does not
// describe, so a screen reader would announce the button with no name. Two forms of a page
// can hold selects of the same name, hence the same id, such as a dashboard filter and an
// export pop-up: the label is looked up within the select's form, and the ids given to the
// label and the button are numbered rather than derived from the select's.
let multiselectLabelCount = 0;

function labelMultiselectButton($select) {
  const selectId = $select.attr('id');
  const plugin = $select.data('multiselect');
  if (!selectId || !plugin) return;

  const $scope = $select.closest('form').length ? $select.closest('form') : $(document);
  const $label = $scope.find(`label[for="${CSS.escape(selectId)}"]`).first();
  if (!$label.length) return;

  multiselectLabelCount += 1;
  if (!$label.attr('id')) {
    $label.attr('id', `multiselect-label-${multiselectLabelCount}`);
  }
  const buttonId = `multiselect-button-${multiselectLabelCount}`;
  plugin.$button.attr({ id: buttonId, 'aria-labelledby': `${$label.attr('id')} ${buttonId}` });
}

$(document).ready(function () {
  initMultiselect();
  $('.create_so_declaration').on("click", function () {
    var $popup = $("#create_so_declaration");
    var popup_url = '/securityobjectives/create';

    $(".modal-dialog", $popup).load(popup_url, function () {
      $popup.modal("show");
    });
  });

  $('.import_so_declaration').on("click", function () {
    const company_id = $(this).data("company-id");
    const year = $(this).data("year");
    const standard_id = $(this).data("standard-id");
    const $popup = $("#import_so_declaration");
    var popup_url = '/securityobjectives/import';

    if (company_id && year && standard_id) {
      const company_param = `company_id=${company_id}`;
      const year_param = `year=${year}`;
      const standard_param = `standard_id=${standard_id}`;
      popup_url = `${popup_url}?${company_param}&${year_param}&${standard_param}`;
    }

    $(".modal-dialog", $popup).load(popup_url, function () {
      $popup.modal("show");
    });
  });

  $('.export_security_objectives').on("click", function () {
    const $popup = $("#export_security_objectives");
    const popup_url = '/securityobjectives/export';

    $(".modal-dialog", $popup).load(popup_url, function (response, status, xhr) {
      if (xhr.status === 403) {
        window.location.reload();
      } else {
        $popup.modal("show");
      }
    });
  });

  $('.import_risk_analysis').on("click", function () {
    const company_id = $(this).data("company-id");
    const sector_id = $(this).data("sector-id");
    const year = $(this).data("year");
    const $popup = $("#import_risk_analysis");
    var popup_url = '/reporting/import_risk_analysis';

    if (company_id && sector_id && year) {
      const company_param = `company_id=${company_id}`;
      const sector_param = `sector_id=${sector_id}`;
      const year_param = `year=${year}`;
      popup_url = `${popup_url}?${company_param}&${sector_param}&${year_param}`;
    }

    $(".modal-dialog", $popup).load(popup_url, function () {
      $popup.modal("show");
    });
  });

  $('.create_report_project').on("click", function () {
    let $popup = $("#create_report_project");
    let popup_url = this.href;

    $(".modal-dialog", $popup).load(popup_url, function (response, status, xhr) {
      if (xhr.status === 403) {
        window.location.reload();
      } else {
        $popup.modal("show");
      }
    });
  });

  // Accesibility hack to be compliant with RGAA 11.2
  $('[data-bs-toggle="tooltip"]').filter('input, textarea, i').removeAttr('aria-label');

  $('input[placeholder]').each(function () {
    $(this).attr('title', $(this).attr('placeholder'));
  });

  // Accesibility hack to be compliant with RGAA 10.8
  $('label.visually-hidden').remove();

  $(document).on('click', '.spinner-trigger', function () {
    load_spinner();
  });

  // Search bar form
  toggleClearButton();
})

$(document).on("click","#openFilter", function () {
  $("#filterModal").modal("show");
});

window.getCsrftoken = function () {
  return $('meta[name="csrf-token"]').attr('content');
}

window.load_spinner = function () {
  $('#loading-spinner').removeClass('d-none').fadeIn();
}

window.stop_spinner = function () {
  $('#loading-spinner').fadeOut().addClass('d-none');
}

window.addEventListener("pageshow", function (event) {
  if (event.persisted) {
    stop_spinner();
  }
});

window.addEventListener("load", function () {
  stop_spinner();
});


// Dashboard columns sort management
var sort_field_from_context = null
var sort_direction_from_context = "desc"

function initSortableHeaders(options = {}) {
  function chevron(direction = 'down') {
    const path =
      direction === 'up'
      ? 'M1.5 10.5l6-6 6 6'
      : 'M1.5 5.5l6 6 6-6';

    return $(`
      <svg class="sort-icon unsorted"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 1 16 14"
          fill="none"
          stroke="currentColor"
          stroke-width="3">
        <path d="${path}"/>
      </svg>
    `);
  }
  const {
    sortField = null,
    sortDirection = "desc",
  } = options;

  const urlParams = new URLSearchParams(window.location.search);
  const currentSortField = urlParams.get("sort_field") || sortField;
  const currentSortDirection = urlParams.get("sort_direction") || sortDirection;

  $('.sortable').each(function () {
    const $th = $(this);
    const sortFieldAttr = $th.data('sort-field').trim();
    const label = $(document.createTextNode($th.text().trim()));
    const $label = $('<span>', {
      class: $th.hasClass('text-center') ? 'mx-auto' : ''
    });
    $label.append(label)

    $th.empty();

    const $container = $('<div>', {
      class: 'd-flex align-items-center justify-content-between'
    });

    if (label === "") {
      $container.removeClassClass("justify-content-between")
      $container.addClass("justify-content-end")
    }

    const $icons = $('<span>', {
      class: 'd-flex flex-column ms-2'
    });

    const $up = chevron("up")
    const $down = chevron("down")

    // Default sort
    if (currentSortField === null && sortFieldAttr === $th.closest('table').data('default-sort-field')) {
      $down.removeClass('unsorted')
    }

    // Active sort
    if (sortFieldAttr === currentSortField) {
      if (currentSortDirection === 'asc') {
        $up.removeClass('unsorted')
      } else {
        $down.removeClass('unsorted')
      }
    }

    $icons.append($up, $down);
    $container.append($label, $icons);
    $th.append($container);
  });
}

$(document).on('click', '.sortable', function () {
  load_spinner();
  const sortField = $(this).data('sort-field') ? $(this).data('sort-field').trim() : null;
  const params = new URLSearchParams(window.location.search);
  const currentField = params.get('sort_field') ? params.get('sort_field').trim() : sort_field_from_context;
  const currentDirection = params.get('sort_direction') ? params.get('sort_direction').trim() : sort_direction_from_context;
  const isDefaultField = sortField === $(this).closest('table').data('default-sort-field')

  let nextDirection = 'asc';
  if (currentField === sortField) {
    if (currentDirection === 'asc') {
      nextDirection = 'desc';
    } else if (currentDirection === 'desc' && isDefaultField) {
      nextDirection = 'asc'
    } else {
      params.delete('sort_field');
      params.delete('sort_direction');
      params.set('reset_sort', 'true');
      const query = params.toString();
      window.location.href = query
        ? `${window.location.pathname}?${query}`
        : window.location.pathname;
      return;
    }
  }

    // Apply sorting
  params.set('sort_field', sortField);
  params.set('sort_direction', nextDirection);

  window.location.search = params.toString();
});

// Column choices and legend state are stored per user on the server (#673)
function saveListPreference(url, value) {
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCsrftoken() },
    body: JSON.stringify({ value: value }),
  }).then(function (response) {
    if (!response.ok) {
      console.error('Saving the list preference failed:', response.status);
    }
  }).catch(function (error) {
    console.error('Saving the list preference failed:', error);
  });
}

$(document).on('change', '.column-toggle', function () {
  $('table [data-column="' + $(this).data('column') + '"]').toggleClass('d-none', !this.checked);

  const $columnChoice = $(this).closest('[data-preference-url]');
  const columns = {};
  $columnChoice.find('.column-toggle').each(function () {
    columns[$(this).data('column')] = this.checked;
  });
  saveListPreference($columnChoice.data('preference-url'), columns);
});

// Native listeners: jQuery would read the dots in Bootstrap's event names as namespaces.
['shown.bs.collapse', 'hidden.bs.collapse'].forEach(function (eventName) {
  document.addEventListener(eventName, function (event) {
    const legend = event.target;
    if (legend.id === 'collapseLegend' && legend.dataset.preferenceUrl) {
      saveListPreference(legend.dataset.preferenceUrl, eventName === 'shown.bs.collapse');
    }
  });
});

// Search input global functions
const $search_bar_form = $("#search_bar_form")
const $search_bar_input = $("#id_search")
const $clearSearchBtn = $("#clearSearch")

function toggleClearButton() {
  if ($search_bar_input.val() !== "") {
    $clearSearchBtn.removeClass("d-none");
  } else {
    $clearSearchBtn.addClass("d-none");
  }
}

$(document).on("input", "#id_search", toggleClearButton)

$(document).on("click", "#clearSearch", function () {
  $search_bar_input.val("");
  toggleClearButton();
  $search_bar_form.trigger("submit");
});

$(document).on("submit", "#search_bar_form", function () {
  load_spinner()
});


// Click-handler for the CAPTCHA refresh-link
$(document).on("click", '.captcha-refresh', function () {
  $.getJSON("/captcha/refresh/", function (result) {
    $('.captcha').attr('src', result['image_url']);
    $('#id_captcha_0').val(result['key'])
  });
});

$(document).on("submit", "#create_so_declaration form", function () {
  load_spinner();
});




