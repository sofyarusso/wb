/* Только для демо-версий в интернете: ссылки на телефон и мессенджеры никуда не ведут,
   форма показывает, как работает, но ничего не отправляет. В архивы для покупателей не входит. */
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

  // Ссылки на звонок, WhatsApp, Telegram и почту в демо не срабатывают
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"], a[href^="https://wa.me/"], a[href^="https://t.me/"], a[href^="mailto:"]');
    if (!a) return;
    e.preventDefault();
    say("Это демо-версия. На вашем сайте эта кнопка откроет ваш телефон или мессенджер.");
  }, true);

  // Форма: вместо открытия мессенджера показываем пояснение
  window.open = function () { return null; };
  var form = document.querySelector(".kit-dialog form");
  if (form) form.addEventListener("submit", function () {
    setTimeout(function () {
      var t = document.querySelector(".kit-done-text");
      if (t) t.textContent = "Это демо-версия. На вашем сайте заявка придёт вам в WhatsApp или Telegram с уже заполненным текстом.";
    }, 0);
  });

  // Метка «Демо» в углу
  var badge = document.createElement("div");
  badge.textContent = "Демо-шаблон";
  badge.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:100;background:rgba(31,35,40,.85);color:#fff;font:600 12px/1 system-ui,sans-serif;padding:8px 10px;border-radius:8px;pointer-events:none";
  document.body.appendChild(badge);
})();
