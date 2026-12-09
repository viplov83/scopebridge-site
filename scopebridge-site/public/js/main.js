(function () {
  "use strict";
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }
  var slider = document.getElementById("slider");
  if (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll(".slide"));
    var dotsWrap = slider.querySelector(".dots");
    var prevBtn = slider.querySelector("[data-prev]");
    var nextBtn = slider.querySelector("[data-next]");
    var toggleBtn = slider.querySelector("[data-toggle]");
    var INTERVAL = 6500, index = 0, timer = null, playing = false;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var dots = slides.map(function (_, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", "Go to slide " + (i + 1));
      b.setAttribute("aria-selected", i === 0 ? "true" : "false");
      b.addEventListener("click", function () { show(i); restart(); });
      dotsWrap.appendChild(b);
      return b;
    });
    function show(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) {
        var active = n === index;
        s.classList.toggle("is-active", active);
        s.setAttribute("aria-hidden", active ? "false" : "true");
      });
      dots.forEach(function (d, n) { d.setAttribute("aria-selected", n === index ? "true" : "false"); });
    }
    function start() {
      if (reduceMotion) return;
      stop();
      playing = true;
      if (toggleBtn) { toggleBtn.textContent = "Pause"; toggleBtn.setAttribute("aria-pressed", "true"); }
      timer = window.setInterval(function () { show(index + 1); }, INTERVAL);
    }
    function stop() {
      playing = false;
      if (timer) { window.clearInterval(timer); timer = null; }
      if (toggleBtn) { toggleBtn.textContent = "Play"; toggleBtn.setAttribute("aria-pressed", "false"); }
    }
    function restart() { if (playing) start(); }
    if (prevBtn) prevBtn.addEventListener("click", function () { show(index - 1); restart(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { show(index + 1); restart(); });
    if (toggleBtn) toggleBtn.addEventListener("click", function () { playing ? stop() : start(); });
    slider.addEventListener("mouseenter", function () { if (playing) { window.clearInterval(timer); timer = null; } });
    slider.addEventListener("mouseleave", function () { if (playing) start(); });
    slider.addEventListener("focusin", function () { if (playing) { window.clearInterval(timer); timer = null; } });
    slider.addEventListener("focusout", function () { if (playing) start(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft" && prevBtn) { show(index - 1); restart(); }
      if (e.key === "ArrowRight" && nextBtn) { show(index + 1); restart(); }
    });
    show(0);
    if (reduceMotion) { if (toggleBtn) toggleBtn.hidden = true; } else { start(); }
  }

  var form = document.getElementById("contact-form");
  if (form) {
    var status = form.querySelector(".form-status");
    var button = form.querySelector('button[type="submit"]');
    var fallback = form.querySelector(".form-fallback");
    var mailLink = document.getElementById("mailto-link");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var cfg = window.SITECONFIG || {};
      var data = new FormData(form);
      var payload = {
        name: (data.get("name") || "").toString().trim(),
        company: (data.get("company") || "").toString().trim(),
        email: (data.get("email") || "").toString().trim(),
        service: (data.get("service") || "").toString().trim(),
        description: (data.get("description") || "").toString().trim(),
        website: (data.get("website") || "").toString().trim()
      };

      if (!payload.name || !payload.email) {
        if (status) status.textContent = "Please add your name and email address.";
        return;
      }

      if (button) { button.disabled = true; button.textContent = "Sending..."; }
      if (status) status.textContent = "";
      if (fallback) fallback.style.display = "none";

      var body = {
        access_key: cfg.web3formsKey,
        subject: "Project enquiry - " + (payload.company || payload.name),
        from_name: "ScopeBridge Website",
        replyto: payload.email,
        name: payload.name,
        company: payload.company || "-",
        email: payload.email,
        service: payload.service || "-",
        message: payload.description || "-",
        botcheck: false
      };

      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body)
      })
        .then(function (r) { return r.text().then(function (t) { return { status: r.status, text: t }; }); })
        .then(function (res) {
          var parsed = null;
          try { parsed = JSON.parse(res.text); } catch (err) { parsed = null; }
          if (res.status === 200 && parsed && parsed.success) {
            form.reset();
            if (status) status.textContent = "Thank you - your enquiry has been sent. We will be in touch shortly.";
          } else {
            var msg = (parsed && (parsed.message || parsed.error)) || ("HTTP " + res.status);
            if (status) status.textContent = "Could not send: " + msg;
            if (fallback) fallback.style.display = "block";
            var email = (cfg.businessEmail || "").trim();
            var subject = "Project enquiry - " + (payload.company || payload.name || "ScopeBridge");
            var text = ["Name: " + payload.name, "Company: " + payload.company, "Email: " + payload.email, "Service: " + payload.service, "", "Project description:", payload.description].join("\n");
            if (mailLink) mailLink.href = "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text);
          }
          if (button) { button.disabled = false; button.textContent = "Send enquiry"; }
        })
        .catch(function (err) {
          if (status) status.textContent = "Could not reach the mail service: " + (err && err.message ? err.message : "network error");
          if (fallback) fallback.style.display = "block";
          if (button) { button.disabled = false; button.textContent = "Send enquiry"; }
        });
    });
  }

  /* ---------- Deliverable journeys (modal dialogs) ---------- */
  var journeyLinks = document.querySelectorAll("[data-journey]");
  var journeyDialogs = document.querySelectorAll("dialog.journey");
  if (journeyLinks.length && journeyDialogs.length) {
    Array.prototype.forEach.call(journeyLinks, function (btn) {
      btn.addEventListener("click", function () {
        var dlg = document.getElementById("journey-" + btn.getAttribute("data-journey"));
        if (!dlg) return;
        if (typeof dlg.showModal === "function") { dlg.showModal(); }
        else { dlg.setAttribute("open", ""); }
      });
    });
    Array.prototype.forEach.call(journeyDialogs, function (dlg) {
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
      var closeBtn = dlg.querySelector("[data-close]");
      if (closeBtn) { closeBtn.addEventListener("click", function () { dlg.close(); }); }
    });
  }

  /* ---------- Home hero carousel ---------- */
  var hcRoot = document.getElementById("hero-carousel");
  if (hcRoot) {
    var hcSlides = Array.prototype.slice.call(hcRoot.querySelectorAll(".hc-slide"));
    var hcDotsWrap = hcRoot.querySelector(".hc-dots");
    var hcPrev = hcRoot.querySelector(".hc-prev");
    var hcNext = hcRoot.querySelector(".hc-next");
    var hcIndex = 0;
    var hcTimer = null;
    var hcPlaying = true;
    var HC_INTERVAL = 6500;
    var hcReduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var hcDots = hcSlides.map(function (s, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", "Go to slide " + (i + 1));
      b.setAttribute("aria-selected", i === 0 ? "true" : "false");
      b.addEventListener("click", function () { hcShow(i); hcRestart(); });
      if (hcDotsWrap) hcDotsWrap.appendChild(b);
      return b;
    });
    function hcShow(i) {
      hcIndex = (i + hcSlides.length) % hcSlides.length;
      hcSlides.forEach(function (s, n) {
        var active = n === hcIndex;
        s.classList.toggle("is-active", active);
        s.setAttribute("aria-hidden", active ? "false" : "true");
      });
      hcDots.forEach(function (d, n) { d.setAttribute("aria-selected", n === hcIndex ? "true" : "false"); });
    }
    function hcStop() { hcPlaying = false; if (hcTimer) { window.clearInterval(hcTimer); hcTimer = null; } }
    function hcStart() {
      if (hcReduce) return;
      hcStop();
      hcPlaying = true;
      hcTimer = window.setInterval(function () { hcShow(hcIndex + 1); }, HC_INTERVAL);
    }
    function hcRestart() { if (hcPlaying) hcStart(); }
    if (hcPrev) hcPrev.addEventListener("click", function () { hcShow(hcIndex - 1); hcRestart(); });
    if (hcNext) hcNext.addEventListener("click", function () { hcShow(hcIndex + 1); hcRestart(); });
    hcRoot.addEventListener("mouseenter", hcStop);
    hcRoot.addEventListener("mouseleave", hcRestart);
    hcRoot.addEventListener("focusin", hcStop);
    hcRoot.addEventListener("focusout", hcRestart);
    hcShow(0);
    hcStart();
  }
})();
