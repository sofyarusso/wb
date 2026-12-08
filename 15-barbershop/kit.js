/* Общие функции шаблона. Ничего здесь менять не нужно:
   все контакты и тексты задаются в блоке window.SITE внизу index.html. */
(function () {
  var S = window.SITE || {};
  var digits = function (s) { return String(s || "").replace(/\D/g, ""); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var tgUser = String(S.telegram || "").replace(/^@/, "").replace(/^https?:\/\/t\.me\//, "");
  var waNum = digits(S.whatsapp || S.phone);
  // Тексты интерфейса: русский по умолчанию, английский при <html lang="en"> или SITE.lang = "en"
  var T = (S.lang || document.documentElement.lang || "").slice(0, 2) === "en" ? {
    close: "Close", formTitle: "Get in touch", lead: "Fill in the form — your message opens in WhatsApp or your email app, ready to send.",
    name: "Your name", phone: "Phone", phoneHint: "+", comment: "Message",
    consent: 'I agree to the processing of my personal data as described in the <a href="{p}" target="_blank">privacy policy</a>',
    wa: "Send via WhatsApp", tg: "Send via Telegram", mail: "Send by email", done: "Your message is ready",
    minDigits: 8, badPhone: "Please check the number: at least 8 digits",
    hello: "Hello! My name is {n}. Phone: {p}.", subject: "Enquiry from the website",
    waDone: "WhatsApp opened in a new tab. Check the text and tap Send.",
    tgDone: "The message is copied. Paste it into the Telegram chat and send.",
    mailDone: "Your email app opened with the message. Check it and press Send.",
    menu: "Menu", fab: "Message"
  } : {
    close: "Закрыть", formTitle: "Оставить заявку", lead: "Заполните поля — сообщение откроется в мессенджере, останется нажать «Отправить».",
    name: "Как к вам обращаться", phone: "Телефон", phoneHint: "+7", comment: "Комментарий",
    consent: 'Согласен(на) на обработку персональных данных и с <a href="{p}" target="_blank">политикой конфиденциальности</a>',
    wa: "Отправить в WhatsApp", tg: "Отправить в Telegram", mail: "Отправить на почту", done: "Сообщение готово",
    minDigits: 10, badPhone: "Проверьте номер: нужно не меньше 10 цифр",
    hello: "Здравствуйте! Меня зовут {n}. Телефон: {p}.", subject: "Заявка с сайта",
    waDone: "WhatsApp открылся в новой вкладке. Проверьте текст и нажмите «Отправить».",
    tgDone: "Текст заявки скопирован. Вставьте его в чат Telegram и отправьте.",
    mailDone: "Открылась почта с готовым письмом. Проверьте его и нажмите «Отправить».",
    menu: "Меню", fab: "Написать"
  };
  var mailTo = S.formEmail && S.email ? String(S.email) : "";

  /* 1. Контакты: подставляем телефон, WhatsApp, Telegram и почту из настроек во все ссылки */
  document.querySelectorAll("a[href]").forEach(function (a) {
    var h = a.getAttribute("href");
    if (S.phone && h.indexOf("tel:") === 0) {
      a.href = "tel:+" + digits(S.phone);
      if (/^\+?[\d\s()-]{7,}$/.test(a.textContent.trim())) a.textContent = S.phone;
    } else if (waNum && h.indexOf("https://wa.me/") === 0) {
      a.href = "https://wa.me/" + waNum;
    } else if (tgUser && h.indexOf("https://t.me/") === 0) {
      a.href = "https://t.me/" + tgUser;
    } else if (S.email && h.indexOf("mailto:") === 0) {
      a.href = "mailto:" + S.email;
      if (a.textContent.indexOf("@") > -1) a.textContent = S.email;
    } else if (h === "#" && /политик|privacy/i.test(a.textContent)) {
      a.href = S.privacy || "privacy.html";
    }
  });
  document.querySelectorAll("[data-site]").forEach(function (el) {
    var v = S[el.getAttribute("data-site")];
    if (v) el.textContent = v;
  });

  /* 2. Липкая шапка */
  var header = document.querySelector("header");
  var nav = header && header.querySelector("nav");
  if (header) {
    header.classList.add("kit-header");
    var setTop = function () { document.documentElement.style.setProperty("--kit-top", header.offsetHeight + "px"); };
    setTop();
    window.addEventListener("resize", setTop);
  }

  /* 3. Окно заявки */
  var icoWa = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3Z"/></svg>';
  var icoTg = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.9 4.6 18.8 19c-.2 1-.8 1.3-1.7.8l-4.6-3.4-2.2 2.1c-.3.3-.5.5-1 .5l.3-4.7 8.6-7.8c.4-.3-.1-.5-.6-.2L7 13l-4.6-1.4c-1-.3-1-1 .2-1.5L20.5 3.3c.8-.3 1.6.2 1.4 1.3Z"/></svg>';
  var icoMsg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/></svg>';

  var icoMail = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
  var dlg = document.createElement("dialog");
  dlg.className = "kit-dialog";
  dlg.setAttribute("aria-labelledby", "kit-title");
  dlg.innerHTML =
    '<button class="kit-close" type="button" aria-label="' + T.close + '">×</button>' +
    '<form novalidate>' +
      '<h2 id="kit-title">' + esc(S.formTitle || T.formTitle) + '</h2>' +
      '<p>' + T.lead + '</p>' +
      '<label class="kit-field">' + T.name + '<input name="name" autocomplete="name" required></label>' +
      '<label class="kit-field">' + T.phone + '<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required placeholder="' + T.phoneHint + '"></label>' +
      '<label class="kit-field">' + T.comment + '<textarea name="comment" placeholder="' + esc(S.formHint || "") + '"></textarea></label>' +
      '<label class="kit-consent"><input type="checkbox" name="ok" required><span>' + T.consent.replace("{p}", esc(S.privacy || "privacy.html")) + '</span></label>' +
      '<div class="kit-send">' +
        (waNum ? '<button type="submit" class="kit-wa" value="wa">' + icoWa + T.wa + '</button>' : '') +
        (tgUser ? '<button type="submit" class="kit-tg" value="tg">' + icoTg + T.tg + '</button>' : '') +
        (mailTo ? '<button type="submit" class="kit-mail" value="mail">' + icoMail + T.mail + '</button>' : '') +
      '</div>' +
    '</form>' +
    '<div class="kit-done" hidden><b>✓</b><h2>' + T.done + '</h2><p class="kit-done-text"></p></div>';
  document.body.appendChild(dlg);

  var form = dlg.querySelector("form");
  var done = dlg.querySelector(".kit-done");
  var openForm = function (e) {
    if (e) e.preventDefault();
    form.hidden = false; done.hidden = true;
    closeMenu();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    setTimeout(function () { form.elements.name.focus(); }, 50);
  };
  dlg.querySelector(".kit-close").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.checkValidity() || digits(form.elements.phone.value).length < T.minDigits) {
      if (digits(form.elements.phone.value).length < T.minDigits) form.elements.phone.setCustomValidity(T.badPhone);
      form.reportValidity();
      form.elements.phone.setCustomValidity("");
      return;
    }
    var how = (e.submitter && e.submitter.value) || (waNum ? "wa" : tgUser ? "tg" : "mail");
    var text = T.hello.replace("{n}", form.elements.name.value.trim()).replace("{p}", form.elements.phone.value.trim()) +
      (form.elements.comment.value.trim() ? " " + form.elements.comment.value.trim() : "");
    var note = dlg.querySelector(".kit-done-text");
    if (how === "wa") {
      window.open("https://wa.me/" + waNum + "?text=" + encodeURIComponent(text), "_blank");
      note.textContent = T.waDone;
    } else if (how === "mail") {
      location.href = "mailto:" + mailTo + "?subject=" + encodeURIComponent(T.subject) + "&body=" + encodeURIComponent(text);
      note.textContent = T.mailDone;
    } else {
      if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
      window.open("https://t.me/" + tgUser, "_blank");
      note.textContent = T.tgDone;
    }
    form.hidden = true; done.hidden = false;
    form.reset();
  });

  /* 4. Мобильное меню */
  var menu, burger;
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  }
  var links = nav && nav.querySelector(".links");
  if (links) {
    burger = document.createElement("button");
    burger.type = "button";
    burger.className = "kit-burger";
    burger.setAttribute("aria-label", T.menu);
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-controls", "kit-menu");
    burger.innerHTML = "<i></i>";
    nav.appendChild(burger);

    menu = document.createElement("div");
    menu.className = "kit-menu";
    menu.id = "kit-menu";
    links.querySelectorAll("a").forEach(function (a) { menu.appendChild(a.cloneNode(true)); });
    var cta = document.createElement("button");
    cta.type = "button";
    cta.className = "kit-menu-cta";
    cta.textContent = S.formTitle || T.formTitle;
    cta.addEventListener("click", openForm);
    menu.appendChild(cta);
    Array.prototype.forEach.call(menu.children, function (el, i) { el.style.setProperty("--i", i); });
    document.body.appendChild(menu);

    burger.addEventListener("click", function () {
      var open = !menu.classList.contains("open");
      menu.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
    });
    menu.addEventListener("click", function (e) { if (e.target.tagName === "A") closeMenu(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  }

  /* Кнопки «Записаться» и т. п. с адресом #contact открывают форму */
  document.querySelectorAll('.btn[href="#contact"], [data-kit-form]').forEach(function (el) {
    el.addEventListener("click", openForm);
  });

  /* 5. Плавающая кнопка «Написать» на телефоне */
  var fab = document.createElement("button");
  fab.type = "button";
  fab.className = "kit-fab";
  fab.innerHTML = icoMsg + T.fab;
  fab.addEventListener("click", openForm);
  document.body.appendChild(fab);
  var onScroll = function () {
    var y = window.scrollY;
    if (header) header.classList.toggle("kit-scrolled", y > 8);
    fab.classList.toggle("show", y > 400);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* 6. Подача в духе Apple: блоки плавно появляются при прокрутке, первый экран уходит назад */
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!calm && "IntersectionObserver" in window) {
    document.documentElement.classList.add("kit-motion");
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("kit-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    var mark = function (el, d) {
      // то, что уже на экране при загрузке, не прячем — иначе мигнёт
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add("kit-rv");
      el.style.setProperty("--kit-d", Math.min(d, 5));
      io.observe(el);
    };
    document.querySelectorAll("main section").forEach(function (sec) {
      var box = sec.querySelector(":scope > .wrap") || sec;
      Array.prototype.forEach.call(box.children, function (el) {
        var cs = getComputedStyle(el);
        // сетки карточек появляются по одной; горизонтальные ленты — целиком, иначе дальние карточки не покажутся
        if (el.children.length >= 3 && /grid|flex/.test(cs.display) && el.tagName !== "FORM" && !/auto|scroll/.test(cs.overflowX)) {
          Array.prototype.forEach.call(el.children, function (c, i) { mark(c, i % 6); });
        } else {
          mark(el, 0);
        }
      });
    });
    var hero = document.querySelector(".hero");
    if (hero) {
      var tick = false;
      var onHero = function () {
        tick = false;
        var h = hero.offsetHeight || 1;
        var p = Math.max(0, Math.min(1, window.scrollY / h));
        hero.style.setProperty("--kit-hp", p.toFixed(3));
      };
      window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(onHero); } }, { passive: true });
      onHero();
    }
  }

  /* 7. Данные для поисковиков (Яндекс, Google) */
  if (S.name) {
    var ld = { "@context": "https://schema.org", "@type": "LocalBusiness", name: S.name, url: location.href.split("#")[0] };
    if (S.phone) ld.telephone = "+" + digits(S.phone);
    if (S.email) ld.email = S.email;
    if (S.address) ld.address = S.address;
    var tag = document.createElement("script");
    tag.type = "application/ld+json";
    tag.textContent = JSON.stringify(ld);
    document.head.appendChild(tag);
  }
})();
