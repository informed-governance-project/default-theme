$(document).ready(function () {
  const status = document.getElementById("sr-review-status");
  if (!status) {
    return;
  }
  const deadlineField = document.getElementById("sr-revision-deadline-field");
  const deadline = document.getElementById("sr-revision-deadline");
  const updateDeadline = () => {
    const revisionRequired = status.value === "REVISION_REQUIRED";
    deadlineField.hidden = !revisionRequired;
    deadline.disabled = !revisionRequired;
    deadline.required = revisionRequired;
  };
  status.addEventListener("change", updateDeadline);
  window.addEventListener("pageshow", updateDeadline);
  updateDeadline();

  const $reviewComment = $("#sr-review-comment");
  summernoteScript.onload = () => {
    $reviewComment.summernote(summernoteDefaultOptions);
  };
  document.body.appendChild(summernoteScript);
});
