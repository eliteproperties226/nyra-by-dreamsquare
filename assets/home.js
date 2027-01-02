// NYRA single-page homepage: mini plot finder + highlights + layout markers.
// Everything reads data/plots.json, so an admin status export (uploaded as
// data/plots.json) updates this homepage automatically. Supabase later
// replaces the export step for true auto-sync (see SETUP-SUPABASE.md).
(function () {
  var lang = (document.documentElement.lang || "en").slice(0, 2);
  var T = {
    en: { plot: "Plot", cents: "cents", sqft: "sq.ft", est: "Estimated total*", enquire: "Enquire on WhatsApp",
      available: "Available", reserved: "Reserved", sold: "Sold", toConfirm: "Enquire for availability",
      showing: "Showing", of: "of", plots: "plots", none: "No plots match — try another size, or ask us on WhatsApp.",
      smallest: "Smallest", standard: "Standard", largest: "Largest", viewAll: "View all 73 plots", facing: "Facing", East: "East", West: "West", North: "North", South: "South" },
    ta: { plot: "மனை", cents: "சென்ட்", sqft: "சதுர அடி", est: "மதிப்பீட்டு மொத்தம்*", enquire: "WhatsApp-ல் கேளுங்கள்",
      available: "கிடைக்கிறது", reserved: "முன்பதிவு", sold: "விற்றுவிட்டது", toConfirm: "கிடைக்குமா எனக் கேளுங்கள்",
      showing: "காட்டப்படுகிறது", of: "/", plots: "மனைகள்", none: "பொருந்தும் மனை இல்லை — வேறு அளவு முயற்சிக்கவும், அல்லது WhatsApp-ல் கேளுங்கள்.",
      smallest: "சிறியது", standard: "நிலையானது", largest: "பெரியது", viewAll: "73 மனைகளையும் பார்க்கவும்", facing: "திசை", East: "கிழக்கு", West: "மேற்கு", North: "வடக்கு", South: "தெற்கு" },
    ml: { plot: "പ്ലോട്ട്", cents: "സെന്റ്", sqft: "ചതുരശ്ര അടി", est: "ഏകദേശ ആകെത്തുക*", enquire: "WhatsApp-ൽ ചോദിക്കൂ",
      available: "ലഭ്യമാണ്", reserved: "റിസർവ് ചെയ്തു", sold: "വിറ്റു", toConfirm: "ലഭ്യത ചോദിക്കൂ",
      showing: "കാണിക്കുന്നു", of: "/", plots: "പ്ലോട്ടുകൾ", none: "ചേരുന്ന പ്ലോട്ടില്ല — മറ്റൊരു വലുപ്പം നോക്കൂ, അല്ലെങ്കിൽ WhatsApp-ൽ ചോദിക്കൂ.",
      smallest: "ഏറ്റവും ചെറുത്", standard: "സ്റ്റാൻഡേർഡ്", largest: "ഏറ്റവും വലുത്", viewAll: "73 പ്ലോട്ടുകളും കാണുക", facing: "ദിശ", East: "കിഴക്ക്", West: "പടിഞ്ഞാറ്", North: "വടക്ക്", South: "തെക്ക്" }
  }[lang] || {};
  var WA = "918428200777";
  function money(v) {
    var l = v / 100000;
    return "₹" + (l >= 100 ? (l / 100).toFixed(2).replace(/0$/, "") + " crore" : l.toFixed(1).replace(/\.0$/, "") + " lakh");
  }
  function statusLabel(s) {
    return s === "available" ? T.available : s === "reserved" ? T.reserved :
      s === "sold" ? T.sold : T.toConfirm;
  }
  function waLink(p) {
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(
      "Hello Dream Square, NYRA Anaikatti Plot " + p.number + " (" + p.cents + " cents) details venum");
  }

  // Anchor nav active state
  var navLinks = document.querySelectorAll("nav.main a[href^='#']");
  if (navLinks.length && "IntersectionObserver" in window) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && byId[e.target.id]) {
          navLinks.forEach(function (a) { a.classList.remove("active"); });
          byId[e.target.id].classList.add("active");
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    Object.keys(byId).forEach(function (id) {
      var s = document.getElementById(id); if (s) io.observe(s);
    });
  }

  var finder = document.getElementById("finder");
  if (!finder) return;
  var base = finder.getAttribute("data-base") || "";
  var grid = document.getElementById("finder-grid");
  var count = document.getElementById("finder-count");
  var q = document.getElementById("finder-q");
  var size = document.getElementById("finder-size");
  var status = document.getElementById("finder-status");
  var facing = document.getElementById("finder-facing");
  var sort = document.getElementById("finder-sort");
  var plots = [], rate = 550000;

  function card(p) {
    var a = document.createElement("a");
    a.className = "plot-card " + (p.status || "to-confirm");
    a.href = waLink(p); a.target = "_blank"; a.rel = "noopener";
    a.setAttribute("aria-label", T.plot + " " + p.number + " — " + T.enquire);
    var no = document.createElement("span"); no.className = "plot-no";
    no.textContent = T.plot + " " + p.number;
    var st = document.createElement("span"); st.className = "plot-status";
    st.textContent = statusLabel(p.status);
    var meta = document.createElement("span"); meta.className = "plot-meta";
    meta.textContent = p.cents + " " + T.cents + " · " + Math.round(p.sqft).toLocaleString("en-IN") + " " + T.sqft + (p.facing ? " · " + T.facing + ": " + (T[p.facing] || p.facing) : "");
    var price = document.createElement("span"); price.className = "plot-price";
    price.textContent = money(p.cents * (p.rate_per_cent || rate)) + "*";
    var note = document.createElement("span"); note.className = "plot-meta";
    note.textContent = T.est + " · " + T.enquire;
    [no, st, meta, price, note].forEach(function (n) { a.appendChild(n); });
    return a;
  }

  function render() {
    var query = (q.value || "").trim();
    var list = plots.filter(function (p) {
      if (query && String(p.number).indexOf(query) !== 0) return false;
      if (status.value && (p.status || "to-confirm") !== status.value) return false;
      if (facing && facing.value && (p.facing || "") !== facing.value) return false;
      if (size.value) {
        var parts = size.value.split("-"), lo = parseFloat(parts[0]), hi = parseFloat(parts[1]);
        if (p.cents < lo || p.cents > hi) return false;
      }
      return true;
    });
    var s = sort.value;
    list.sort(function (a, b) {
      if (s === "size-asc") return a.cents - b.cents;
      if (s === "size-desc") return b.cents - a.cents;
      if (s === "price-asc") return a.cents * (a.rate_per_cent || rate) - b.cents * (b.rate_per_cent || rate);
      return (+a.number) - (+b.number);
    });
    grid.textContent = "";
    if (!list.length) {
      var p0 = document.createElement("p"); p0.className = "lead"; p0.textContent = T.none;
      grid.appendChild(p0);
    }
    list.slice(0, 6).forEach(function (p) { grid.appendChild(card(p)); });
    count.textContent = T.showing + " " + Math.min(6, list.length) + " " + T.of + " " +
      list.length + " " + T.plots;
  }

  function highlights() {
    if (!plots.length) return;
    var sorted = plots.slice().sort(function (a, b) { return a.cents - b.cents; });
    var std = plots.slice().sort(function (a, b) {
      return Math.abs(a.cents - 12.40) - Math.abs(b.cents - 12.40);
    })[0];
    var picks = { smallest: sorted[0], standard: std, largest: sorted[sorted.length - 1] };
    Object.keys(picks).forEach(function (k) {
      var el = document.querySelector("[data-highlight='" + k + "']");
      var p = picks[k]; if (!el || !p) return;
      var set = function (sel, txt) { var n = el.querySelector(sel); if (n) n.textContent = txt; };
      set(".hl-badge", T[k] + " · " + T.plot + " " + p.number);
      set(".cents", p.cents.toFixed(2).replace(/0$/, ""));
      set("h3", T.cents + " · " + Math.round(p.sqft).toLocaleString("en-IN") + " " + T.sqft);
      set(".price", money(p.cents * (p.rate_per_cent || rate)) + "*");
      var st = el.querySelector(".hl-status");
      if (st) st.textContent = statusLabel(p.status);
    });
  }

  fetch(base + "data/plots.json").then(function (r) { return r.json(); }).then(function (d) {
    plots = d.plots || [];
    if (d.indicative_rate_per_cent_inr) rate = d.indicative_rate_per_cent_inr;
    render(); highlights();
  }).catch(function () { count.textContent = T.none; });
  function wireChips(attr, sel) {
    var chips = finder.querySelectorAll("[" + attr + "]");
    chips.forEach(function (c) { c.addEventListener("click", function () {
      sel.value = c.getAttribute(attr);
      chips.forEach(function (x) { x.classList.toggle("active", x === c); });
      render();
    }); });
    sel.addEventListener("change", function () {
      chips.forEach(function (x) { x.classList.toggle("active", x.getAttribute(attr) === sel.value); });
    });
  }
  wireChips("data-finder-facing", facing);
  wireChips("data-finder-status", status);
  [q, size, status, facing, sort].forEach(function (el) { if (!el) return;
    el.addEventListener("input", render); el.addEventListener("change", render);
  });

  // Embedded layout markers preview (lazy: only fetch when near viewport)
  var map = document.getElementById("home-layout-map");
  if (map) {
    var loaded = false;
    var loadMap = function () {
      if (loaded) return; loaded = true;
      Promise.all([
        fetch(base + "data/plots.json").then(function (r) { return r.json(); }),
        fetch(base + "data/plot-positions.json").then(function (r) { return r.json(); })
      ]).then(function (res) {
        var byNo = {};
        (res[0].plots || []).forEach(function (p) { byNo[p.number] = p; });
        var pos = res[1].positions || {};
        Object.keys(pos).forEach(function (no) {
          var p = byNo[no] || { number: no, status: "to-confirm", cents: "" };
          var b = document.createElement("a");
          b.className = "home-marker " + (p.status || "to-confirm");
          b.href = waLink(p); b.target = "_blank"; b.rel = "noopener";
          b.style.left = pos[no].x + "%"; b.style.top = pos[no].y + "%";
          b.textContent = no;
          b.title = T.plot + " " + no + (p.cents ? " · " + p.cents + " " + T.cents : "") +
            " · " + statusLabel(p.status);
          b.setAttribute("aria-label", b.title);
          map.appendChild(b);
        });
      }).catch(function () { /* teaser image + CTA still work */ });
    };
    if ("IntersectionObserver" in window) {
      var mio = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { loadMap(); mio.disconnect(); }
      }, { rootMargin: "400px" });
      mio.observe(map);
    } else loadMap();
  }
})();
