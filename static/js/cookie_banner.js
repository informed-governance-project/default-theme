// Shows the cookie notice until it is accepted for the current version, which a platform
// administrator renews to ask everyone again. The notice is a Bootstrap modal on the public site
// and a native <dialog> in the admin console, which loads neither Bootstrap nor jQuery.
document.addEventListener("DOMContentLoaded", function () {
  const banner = document.getElementById("cookiebannerModal");
  const versionData = document.getElementById("cookiebanner_version");
  if (!banner || !versionData) return;
  const version = JSON.parse(versionData.textContent);

  if (isAccepted(version)) return;

  if (banner instanceof HTMLDialogElement) {
    banner.addEventListener("cancel", function (event) {
      event.preventDefault();
    });
    banner.showModal();
  } else {
    new bootstrap.Modal(banner).show();
  }

  banner.querySelectorAll(".cookiebannerSubmit").forEach(function (button) {
    button.addEventListener("click", function () {
      const cookiegroups = JSON.parse(document.getElementById("cookiegroups-data").textContent);
      const cookieData = {
        accepted: true,
        groups: cookiegroups.map((group) => group.id),
        version: version ? version : 0,
      };
      const value = encodeURIComponent(JSON.stringify(cookieData));
      const maxAge = 365 * 24 * 60 * 60;
      const secure = window.location.hostname === "localhost" ? "" : "secure";
      document.cookie = `cookiebanner=${value}; path=/; max-age=${maxAge}; ${secure}`;
      location.reload();
    });
  });
});

function isAccepted(version) {
  const match = document.cookie.match("(^|;) ?cookiebanner=([^;]*)(;|$)");
  if (!match) return false;
  if (!version) return true;
  try {
    return JSON.parse(decodeURIComponent(match[2])).version == version;
  } catch (e) {
    return false;
  }
}
