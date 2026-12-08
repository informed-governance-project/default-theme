$(document).ready(function () {
  // The click handler in base.js reads these globals to pick the next direction.
  sort_field_from_context = JSON.parse($('#sort_field_sr_table').text());
  sort_direction_from_context = JSON.parse($('#sort_direction_sr_table').text());

  initSortableHeaders({
    sortField: sort_field_from_context,
    sortDirection: sort_direction_from_context,
  });
});
