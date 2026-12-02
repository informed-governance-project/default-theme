document.addEventListener("DOMContentLoaded", () => {
    // Unfold moves the action menu outside the widget, so Django cannot update these links as siblings of the select.
  function updatePageActions(page) {
    const menu = document.getElementById(`related-widget-wrapper-${page.name}`);
    menu?.querySelectorAll("a[data-href-template]").forEach(action => {
      action.hidden = !page.value;
      if (page.value) {
        action.href = action.dataset.hrefTemplate.replace("__fk__", encodeURIComponent(page.value));
      } else {
        action.removeAttribute("href");
      }
    });
  }

  django.jQuery(document).on("change", "select[data-sr-page]", event => updatePageActions(event.currentTarget));
  document.addEventListener("click", event => {
    const widget = event.target.closest?.(".related-widget-wrapper");
    const page = widget?.querySelector("select[data-sr-page]");
    if (page) updatePageActions(page);
  }, {capture: true});
});
