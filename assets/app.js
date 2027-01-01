// Dream Square — lead forms compose a WhatsApp message to 84282 00777.
// A copy is also kept in THIS browser's localStorage (ds_leads) so the
// browser-local admin CRM can show it on the same device. Real shared
// lead capture needs Supabase (see SETUP-SUPABASE.md); while
// window.DS_SUPABASE is null nothing is sent to a server.
(function () {
  var WA = "918428200777";
  // Prefill plot from ?plot= (plot-selection page) and set date minimum.
  var params = new URLSearchParams(location.search);
  document.querySelectorAll("input[name=plot]").forEach(function (i) {
    if (params.get("plot")) i.value = params.get("plot");
  });
  var today = new Date(); today.setDate(today.getDate() + 0);
  var iso = today.toISOString().slice(0, 10);
  document.querySelectorAll("input[type=date][name=date]").forEach(function (i) { i.min = iso; });

  document.querySelectorAll("form[data-wa-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var get = function (k) { return (d.get(k) || "").toString().trim(); };
      var lead = {
        id: "L" + Date.now().toString(36),
        created_at: new Date().toISOString(),
        name: get("name"), mobile: get("mobile"), project: get("project") || "NYRA — Anaikatti",
        budget: get("budget"), language: get("language"), plot: get("plot"),
        visit_date: get("date"), visit_time: get("time"), visitors: get("visitors"),
        message: get("message"), source: location.pathname,
        status: get("date") ? "Site Visit Scheduled" : "New", notes: ""
      };
      try {
        var leads = JSON.parse(localStorage.getItem("ds_leads") || "[]");
        leads.unshift(lead);
        localStorage.setItem("ds_leads", JSON.stringify(leads));
      } catch (err) { /* storage unavailable — WhatsApp still opens */ }
      var lines = ["Hello Dream Square, I would like details."];
      var labels = { name: "Name", mobile: "Mobile", project: "Project", plot: "Interested plot", budget: "Budget", language: "Preferred language", date: "Preferred visit date", time: "Preferred time", visitors: "Visitors", message: "Message" };
      Object.keys(labels).forEach(function (k) { var v = get(k); if (v) lines.push(labels[k] + ": " + v); });
      if (window.gtag) gtag("event", lead.visit_date ? "site_visit_whatsapp_submit" : "lead_whatsapp_submit");
      window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
    });
  });
  // Price calculator (indicative estimate only)
  var cents = document.getElementById("calc-cents"), out = document.getElementById("calc-out"), centsOut = document.getElementById("calc-cents-out");
  if (cents && out) {
    var RATE = 550000; // ₹5.5 lakh per cent, indicative — confirm current price on WhatsApp
    var fmt = function (n) {
      if (n >= 10000000) return "₹" + (n / 10000000).toFixed(2).replace(/\.?0+$/, "") + " crore";
      return "₹" + (n / 100000).toFixed(1).replace(/\.0$/, "") + " lakh";
    };
    var upd = function () {
      var c = parseFloat(cents.value);
      if (centsOut) centsOut.textContent = c.toFixed(2).replace(/\.?0+$/, "") + " cents";
      out.textContent = fmt(c * RATE);
    };
    cents.addEventListener("input", upd); upd();
  }
})();

// Phase 4: subtle reveal-on-scroll (skipped for reduced motion / no IO).
(function () {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.documentElement.classList.add("js");
  var els = document.querySelectorAll(".card,.feat,.gal figure,.amen-group,.amen div,.facts div,.faq details,.ctaband,.plot-card,.why,.tile,.hl,.trust,.split .over,.layout-teaser,.cta-big");
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  els.forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
  // Safety: never leave content hidden (e.g. print / odd viewports).
  setTimeout(function () { els.forEach(function (el) { el.classList.add("in"); }); }, 4000);
})();

// Phase 5: transparent header over hero -> solid on scroll.
(function () {
  var h = document.querySelector("body.overlay header.site");
  if (!h) return;
  var on = function () { h.classList.toggle("scrolled", window.scrollY > 40); };
  window.addEventListener("scroll", on, { passive: true }); on();
})();

// Phase 8: premium text animations (original implementation).
// Mask Rise + Word Stagger hero, Gradient Flow key word, Rotating Word,
// Number Count-up stats, Blur In headings, Squiggle Underline accent.
// All skipped under prefers-reduced-motion; text visible without JS.
(function () {
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  // --- Hero headline: split into masked words, stagger rise ---
  var h1 = document.querySelector(".hero5 h1");
  if (h1) {
    var delay = 0.08;
    var splitNode = function (node, inEm) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var mask = document.createElement("span"); mask.className = "mask";
            var w = document.createElement("span"); w.className = "w" + (inEm ? " grad-flow" : "");
            w.style.setProperty("--d", delay.toFixed(2) + "s"); delay += 0.11;
            w.textContent = part; mask.appendChild(w); frag.appendChild(mask);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== "BR") {
          splitNode(child, inEm || child.tagName === "EM");
        }
      });
    };
    splitNode(h1, false);
  }

  // --- Rotating word ---
  document.querySelectorAll(".rot[data-words]").forEach(function (el) {
    var words = el.getAttribute("data-words").split(","), i = 0;
    if (words.length < 2) return;
    setInterval(function () {
      if (document.hidden) return;
      el.classList.add("swap");
      setTimeout(function () {
        i = (i + 1) % words.length; el.textContent = words[i];
        el.classList.remove("swap");
      }, 360);
    }, 3200);
  });

  if (!("IntersectionObserver" in window)) return;

  // --- Number count-up (73 plots, 100+ amenities) ---
  var counted = new WeakSet();
  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting || counted.has(e.target)) return;
      counted.add(e.target); cio.unobserve(e.target);
      var el = e.target, m = el.textContent.match(/^(\d+)(\+?)(.*)$/);
      if (!m) return;
      var target = parseInt(m[1], 10), suffix = m[2] + m[3], t0 = null;
      var step = function (ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / 1300, 1), ease = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * ease) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.4 });
  document.querySelectorAll(".glassbar b,.strip b").forEach(function (el) {
    if (/^\d+\+?\s/.test(el.textContent) || /^\d+\+/.test(el.textContent)) cio.observe(el);
  });

  // --- Blur In headings + Squiggle key word ---
  var heads = document.querySelectorAll("section h2.big-h, section h2");
  var hio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); hio.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.08 });
  heads.forEach(function (h) {
    // wrap final word in squiggle span (skip if heading has element children)
    if (!h.querySelector("*")) {
      var words = h.textContent.trim().split(/\s+/);
      if (words.length > 1) {
        var last = words.pop();
        h.textContent = words.join(" ") + " ";
        var s = document.createElement("span"); s.className = "squiggle"; s.textContent = last;
        h.appendChild(s);
      }
    }
    h.classList.add("h-anim"); hio.observe(h);
  });
  // Safety: never leave a heading hidden.
  setTimeout(function () { heads.forEach(function (h) { h.classList.add("in"); }); }, 5000);
})();
