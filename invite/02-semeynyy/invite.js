/* Общий скрипт приглашения. Менять здесь ничего не нужно:
   все тексты, дата и контакты задаются в блоке window.INVITE в index.html. */
(function () {
  var I = window.INVITE || {};
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var plural = function (n, one, few, many) {
    var a = n % 10, b = n % 100;
    return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
  };
  var params = new URLSearchParams(location.search);
  var guest = (params.get("to") || "").trim().slice(0, 60);

  /* 1. Тексты из настроек и личное обращение (?to=Имя в ссылке) */
  $$("[data-i]").forEach(function (el) {
    var v = I[el.getAttribute("data-i")];
    if (v) el.textContent = v; else if (v === "") el.hidden = true;
  });
  $$("[data-greet]").forEach(function (el) {
    el.textContent = guest ? String(I.greet || "{name}, приглашаем вас!").replace("{name}", guest) : (I.greetAll || "");
  });
  $$("[data-guest]").forEach(function (el) { el.textContent = guest || el.getAttribute("data-guest"); });

  /* 2. Дата и время. Дата считается в часовом поясе праздника (tz), а не гостя */
  var d = String(I.date || "").split("-").map(Number);
  var t = String(I.time || "00:00").split(":").map(Number);
  var tz = I.tz || "+03:00";
  var tzMin = (tz[0] === "-" ? -1 : 1) * (Number(tz.slice(1, 3)) * 60 + Number(tz.slice(4, 6)));
  var startMs = Date.UTC(d[0], d[1] - 1, d[2], t[0], t[1]) - tzMin * 60000;
  var durMs = (I.hours || 4) * 3600000;
  var day = new Date(Date.UTC(d[0], d[1] - 1, d[2]));
  var fmt = function (o) { return day.toLocaleDateString("ru-RU", Object.assign({ timeZone: "UTC" }, o)); };
  $$("[data-date]").forEach(function (el) {
    var k = el.getAttribute("data-date");
    el.textContent = k === "day" ? d[2] : k === "month" ? fmt({ month: "long" })
      : k === "weekday" ? fmt({ weekday: "long" }) : k === "short" ? fmt({ day: "numeric", month: "short" }).replace(".", "")
      : fmt({ day: "numeric", month: "long" });
  });
  $$("[data-time]").forEach(function (el) { el.textContent = I.time; });

  /* 3. Обратный отсчёт */
  var cd = document.getElementById("countdown");
  if (cd) {
    var tick = function () {
      var left = startMs - Date.now();
      if (left <= 0) { cd.innerHTML = "<p class=\"cd-now\">" + esc(left > -durMs ? I.nowText || "Праздник уже идёт!" : I.pastText || "Спасибо, что были с нами!") + "</p>"; return; }
      var m = Math.floor(left / 60000), parts = [[Math.floor(m / 1440), "день", "дня", "дней"], [Math.floor(m / 60) % 24, "час", "часа", "часов"], [m % 60, "минута", "минуты", "минут"]];
      cd.innerHTML = parts.map(function (p) { return "<div><b>" + p[0] + "</b><span>" + plural(p[0], p[1], p[2], p[3]) + "</span></div>"; }).join("");
      setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
    };
    tick();
  }

  /* 4. Программа вечера */
  var prog = document.getElementById("program");
  if (prog && I.program) prog.innerHTML = I.program.map(function (p) { return "<li><time>" + esc(p[0]) + "</time><span>" + esc(p[1]) + "</span></li>"; }).join("");

  /* Списки вариантов из настроек: <select data-options="potluck"> */
  $$("select[data-options]").forEach(function (s) {
    var list = I[s.getAttribute("data-options")] || [];
    s.insertAdjacentHTML("beforeend", list.map(function (v) { return "<option>" + esc(v) + "</option>"; }).join(""));
    s.selectedIndex = 0;
  });
  $$("ul[data-list]").forEach(function (ul) {
    ul.innerHTML = (I[ul.getAttribute("data-list")] || []).map(function (v) { return "<li>" + esc(v) + "</li>"; }).join("");
  });

  /* 5. Карта и календарь */
  $$("a[data-map]").forEach(function (a) {
    a.href = I.mapUrl || "https://yandex.ru/maps/?text=" + encodeURIComponent(I.address || "");
    a.target = "_blank"; a.rel = "noopener";
  });
  var stamp = function (ms) { return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""); };
  var where = [I.place, I.address].filter(Boolean).join(", ");
  $$("a[data-gcal]").forEach(function (a) {
    a.href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(I.title || "")
      + "&dates=" + stamp(startMs) + "/" + stamp(startMs + durMs) + "&location=" + encodeURIComponent(where)
      + "&details=" + encodeURIComponent(location.href.split("?")[0]);
    a.target = "_blank"; a.rel = "noopener";
  });
  $$("a[data-ics]").forEach(function (a) {
    var e = function (s) { return String(s || "").replace(/[\\;,]/g, "\\$&"); };
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//invite//RU", "BEGIN:VEVENT", "UID:" + startMs + "@invite",
      "DTSTAMP:" + stamp(Date.now()), "DTSTART:" + stamp(startMs), "DTEND:" + stamp(startMs + durMs),
      "SUMMARY:" + e(I.title), "LOCATION:" + e(where), "BEGIN:VALARM", "TRIGGER:-PT3H", "ACTION:DISPLAY", "DESCRIPTION:" + e(I.title), "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    a.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);
    a.download = "prazdnik.ics";
  });

  /* 6. Ответ гостя: сообщение уходит организатору в WhatsApp или Telegram */
  var form = document.getElementById("rsvp");
  if (form) {
    var status = document.getElementById("rsvp-status");
    var wa = String(I.whatsapp || "").replace(/\D/g, "");
    var tg = String(I.telegram || "").replace(/^@/, "").replace(/^https?:\/\/t\.me\//, "");
    if (!wa) $$("[data-send=wa]").forEach(function (b) { b.hidden = true; });
    if (!tg) $$("[data-send=tg]").forEach(function (b) { b.hidden = true; });
    if (form.elements.name && guest) form.elements.name.value = guest;
    var say = function (text) { status.textContent = text; status.hidden = false; };
    var message = function () {
      var lines = [I.title || "Приглашение"];
      Array.prototype.forEach.call(form.querySelectorAll("[data-label]"), function (el) {
        var v = el.type === "radio" ? (el.checked ? el.value : "") : el.value.trim();
        if (v && !(el.type === "radio" && !el.checked)) lines.push(el.getAttribute("data-label") + ": " + v);
      });
      return lines.join("\n");
    };
    form.addEventListener("submit", function (ev) { ev.preventDefault(); });
    $$("[data-send]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (!form.reportValidity()) return;
        var text = message();
        if (b.getAttribute("data-send") === "wa") {
          window.open("https://wa.me/" + wa + "?text=" + encodeURIComponent(text), "_blank", "noopener");
          say("WhatsApp открылся в новой вкладке. Проверьте текст и нажмите «Отправить».");
        } else {
          var go = function (ok) {
            window.open("https://t.me/" + tg, "_blank", "noopener");
            say(ok ? "Ответ скопирован. Вставьте его в чат Telegram и отправьте." : "Скопируйте ответ и отправьте его в Telegram:\n\n" + text);
          };
          if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { go(true); }, function () { go(false); });
          else go(false);
        }
      });
    });
  }

  /* 7. Личные ссылки для гостей: откройте приглашение с ?links в конце адреса */
  if (params.has("links")) {
    var base = location.href.split("?")[0].split("#")[0];
    var box = document.createElement("div");
    box.setAttribute("style", "position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.6);display:grid;place-items:center;padding:16px;font:16px/1.5 system-ui,sans-serif");
    box.innerHTML = '<div style="background:#fff;color:#111;border-radius:14px;padding:22px;max-width:640px;width:100%;max-height:90vh;overflow:auto">'
      + '<h2 style="margin:0 0 6px;font:700 22px/1.2 system-ui,sans-serif;color:#111;letter-spacing:0">Личные ссылки для гостей</h2>'
      + '<p style="margin:0 0 12px;color:#555">Впишите имена, по одному в строке — так, как к гостю обращаться: «Анна», «Дорогие Ивановы». Каждый увидит своё имя в приглашении.</p>'
      + '<textarea id="lk-in" rows="6" style="width:100%;box-sizing:border-box;font:inherit;padding:10px;border:1px solid #bbb;border-radius:8px">Анна\nСергей Петрович</textarea>'
      + '<div id="lk-out" style="margin-top:14px"></div>'
      + '<p style="margin:14px 0 0"><a href="' + esc(base) + '" style="color:#0a58ca">Закрыть и посмотреть приглашение</a></p></div>';
    document.body.appendChild(box);
    var input = box.querySelector("#lk-in"), out = box.querySelector("#lk-out");
    var render = function () {
      out.innerHTML = input.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean).map(function (n) {
        var url = base + "?to=" + encodeURIComponent(n).replace(/(%D[01]%[89AB][0-9A-F])+/gi, decodeURIComponent); // кириллица остаётся читаемой
        return '<div style="border-top:1px solid #eee;padding:8px 0"><b>' + esc(n) + '</b><br><a href="' + esc(url) + '" target="_blank" style="word-break:break-all;color:#0a58ca">' + esc(url)
          + '</a><br><button type="button" data-copy="' + esc(url) + '" style="margin-top:6px;font:inherit;padding:4px 12px;border-radius:6px;border:1px solid #999;background:#f4f4f4;cursor:pointer">Копировать</button></div>';
      }).join("");
    };
    out.addEventListener("click", function (ev) {
      var u = ev.target.getAttribute && ev.target.getAttribute("data-copy");
      if (!u || !navigator.clipboard) return;
      navigator.clipboard.writeText(u).then(function () { ev.target.textContent = "Скопировано"; });
    });
    input.addEventListener("input", render);
    render();
  }

  /* Самопроверка склонений и даты: ошибки видны в консоли браузера */
  console.assert(plural(1, "a", "b", "c") === "a" && plural(3, "a", "b", "c") === "b" && plural(11, "a", "b", "c") === "c" && plural(22, "a", "b", "c") === "b", "plural");
  console.assert(!isNaN(startMs), "Проверьте date и time в window.INVITE");
})();
