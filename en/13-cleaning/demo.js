/* Online demo only: phone, WhatsApp and email links go nowhere, and the form shows
   how it works without sending anything. Not included in the files for buyers. */
(function () {
  var toast = document.createElement("div");
  toast.setAttribute("role", "status");
  toast.style.cssText = "position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:100;max-width:min(420px,calc(100% - 32px));background:#1F2328;color:#fff;font:500 15px/1.45 system-ui,sans-serif;padding:14px 18px;border-radius:14px;box-shadow:0 12px 30px rgba(0,0,0,.3);opacity:0;pointer-events:none;transition:opacity .25s";
  document.body.appendChild(toast);
  var timer;
  function say(text) {
    toast.textContent = text;
    toast.style.opacity = "1";
    clearTimeout(timer);
    timer = setTimeout(function () { toast.style.opacity = "0"; }, 3500);
  }

  // Call, WhatsApp, Telegram and email links do nothing in the demo
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"], a[href^="https://wa.me/"], a[href^="https://t.me/"], a[href^="mailto:"]');
    if (!a) return;
    e.preventDefault();
    say("This is a demo. On your site, this button opens your phone, WhatsApp or email.");
  }, true);

  // Form: show an explanation instead of opening WhatsApp or the email app
  window.open = function () { return null; };
  var form = document.querySelector(".kit-dialog form");
  if (form) {
    // the email button would open the visitor's mail app: route it through the no-op path
    document.addEventListener("submit", function (e) {
      var b = e.submitter;
      if (e.target === form && b && b.value === "mail") { b.value = "wa"; setTimeout(function () { b.value = "mail"; }, 0); }
    }, true);
    form.addEventListener("submit", function () {
      setTimeout(function () {
        var t = document.querySelector(".kit-done-text");
        if (t) t.textContent = "This is a demo. On your site, the enquiry arrives in your WhatsApp or inbox, already filled in.";
      }, 0);
    });
  }

  var badge = document.createElement("div");
  badge.textContent = "Demo template";
  badge.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:100;background:rgba(31,35,40,.85);color:#fff;font:600 12px/1 system-ui,sans-serif;padding:8px 10px;border-radius:8px;pointer-events:none";
  document.body.appendChild(badge);
})();
