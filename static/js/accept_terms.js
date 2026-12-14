document.addEventListener('DOMContentLoaded', function() {
  const terms = document.getElementById('termsModal');
  if (!terms) return;
  const checkbox = terms.querySelector('.accept-tos-input');
  if (terms instanceof HTMLDialogElement) {
    // The console stays unusable until the terms are accepted: Escape must not leave an empty page.
    terms.addEventListener('cancel', function(event) {
      event.preventDefault();
    });
    terms.addEventListener('close', function() {
      terms.showModal();
    });
    terms.showModal();
  } else {
    new bootstrap.Modal(terms).show();
  }
  if (checkbox) {
    checkbox.focus();
  }
});
