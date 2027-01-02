// NYRA interactive master layout: pan/zoom/tilt over the layout-plan image
// with clickable plot markers. Marker positions: data/plot-positions.json
// (numbered-circle centroids on the layout image; plot 37 approximate).
// Status colours come from data/plots.json, so an admin status export
// (Available green / Reserved orange / Sold red) updates this page.
// Layout image is an artist impression, not to scale / not surveyed CAD.
(function () {
  var app = document.getElementById("ml-app");
  if (!app) return;
  var T = window.ML_I18N || {};
  var stage = document.getElementById("ml-stage");
  var tiltwrap = document.getElementById("ml-tiltwrap");
  var canvas = document.getElementById("ml-canvas");
  var detail = document.getElementById("ml-detail");
  var grid = document.getElementById("ml-grid");
  var counts = document.getElementById("ml-counts");
  var visitUrl = app.getAttribute("data-visit-url") || "book-site-visit.html";
  var plots = [], positions = {}, rate = 550000, selected = null;
  var scale = 1, x = 0, y = 0, fit = 1, fitted = false;
  var pointers = {}, pinchD = 0, dragged = 0;

  function statusLabel(s) {
    return s === "available" ? T.available : s === "reserved" ? T.reserved :
      s === "sold" ? T.sold : T.toConfirm;
  }
  function lakh(v) {
    var l = v / 100000;
    return "₹" + (l >= 100 ? (l / 100).toFixed(2) + " crore" : l.toFixed(1) + " lakh");
  }
  function layout() {
    var r = stage.getBoundingClientRect();
    fit = Math.min(1, r.height / (r.width * 1491 / 2371));
    if (!fitted) { resetView(); fitted = true; }
    apply();
  }
  function resetView() {
    var r = stage.getBoundingClientRect();
    scale = fit;
    x = (r.width - r.width * fit) / 2;
    y = (r.height - r.width * 1491 / 2371 * fit) / 2;
  }
  function apply() {
    canvas.style.transform = "translate(" + x + "px," + y + "px) scale(" + scale + ")";
    canvas.style.setProperty("--inv", String(1 / Math.max(scale, 0.6)));
  }
  function clamp() {
    var r = stage.getBoundingClientRect();
    var w = r.width * scale, h = r.width * 1491 / 2371 * scale;
    x = Math.min(40, Math.max(r.width - w - 40, x));
    y = Math.min(40, Math.max(r.height - h - 40, y));
    if (scale <= fit + 0.001) resetView();
  }
  function zoomTo(ns, cx, cy) {
    var r = stage.getBoundingClientRect();
    cx = cx == null ? r.width / 2 : cx; cy = cy == null ? r.height / 2 : cy;
    ns = Math.max(fit, Math.min(5, ns));
    var k = ns / scale;
    x = cx - (cx - x) * k;
    y = cy - (cy - y) * k;
    scale = ns; clamp(); apply();
  }
  function centreOn(p, ns) {
    var r = stage.getBoundingClientRect();
    scale = Math.max(fit, Math.min(5, ns || 2.4));
    x = r.width / 2 - (p.x / 100) * r.width * scale;
    y = r.height / 2 - (p.y / 100) * (r.width * 1491 / 2371) * scale;
    clamp(); apply();
  }

  stage.addEventListener("pointerdown", function (e) {
    if (e.target.closest && e.target.closest("button")) return;
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    dragged = 0;
    stage.setPointerCapture(e.pointerId);
    if (Object.keys(pointers).length === 2) {
      var ps = Object.values(pointers);
      pinchD = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
    }
  });
  stage.addEventListener("pointermove", function (e) {
    if (!pointers[e.pointerId]) return;
    var prev = pointers[e.pointerId];
    var dx = e.clientX - prev.x, dy = e.clientY - prev.y;
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    dragged += Math.abs(dx) + Math.abs(dy);
    if (Object.keys(pointers).length === 2) {
      var ps = Object.values(pointers);
      var d = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
      var r = stage.getBoundingClientRect();
      if (pinchD) zoomTo(scale * d / pinchD, (ps[0].x + ps[1].x) / 2 - r.left, (ps[0].y + ps[1].y) / 2 - r.top);
      pinchD = d;
    } else if (scale > 1 || dragged > 4) {
      x += dx; y += dy; clamp(); apply();
    }
  });
  ["pointerup", "pointercancel"].forEach(function (ev) {
    stage.addEventListener(ev, function (e) { delete pointers[e.pointerId]; pinchD = 0; });
  });
  stage.addEventListener("wheel", function (e) {
    e.preventDefault();
    var r = stage.getBoundingClientRect();
    zoomTo(scale * (e.deltaY < 0 ? 1.18 : 0.85), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  stage.addEventListener("click", function (e) {
    if (dragged > 8) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  document.getElementById("ml-in").addEventListener("click", function () { zoomTo(scale * 1.35); });
  document.getElementById("ml-out").addEventListener("click", function () { zoomTo(scale / 1.35); });
  document.getElementById("ml-reset").addEventListener("click", function () {
    resetView(); stage.classList.remove("tilt");
    document.getElementById("ml-tilt").classList.remove("on"); apply();
  });
  document.getElementById("ml-tilt").addEventListener("click", function () {
    stage.classList.toggle("tilt");
    this.classList.toggle("on", stage.classList.contains("tilt"));
    if (window.gtag) gtag("event", "master_layout_tilt");
  });
  document.getElementById("ml-full").addEventListener("click", function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (stage.requestFullscreen) stage.requestFullscreen();
  });
  document.addEventListener("fullscreenchange", layout);
  window.addEventListener("resize", layout);

  function showDetail(p) {
    selected = p.number;
    document.querySelectorAll(".ml-marker").forEach(function (m) {
      m.classList.toggle("sel", m.getAttribute("data-plot") === String(p.number));
    });
    document.querySelectorAll("#ml-grid .plot-card").forEach(function (c) {
      c.classList.toggle("sel", c.getAttribute("data-plot") === String(p.number));
    });
    var prate = p.rate_per_cent || rate; var total = p.cents * prate;
    var msg = encodeURIComponent("Hello Dream Square, NYRA Anaikatti Plot " + p.number +
      " (" + p.cents + " cents) details venum. Availability confirm pannunga.");
    detail.style.display = "block";
    detail.innerHTML =
      "<h3>" + T.plot + " " + p.number + " · " + p.cents + " " + T.cents +
      (p.sqft ? " · " + Number(p.sqft).toLocaleString("en-IN") + " sq.ft" : "") + "</h3>" +
      "<p><span class='plot-status'>" + statusLabel(p.status) + "</span>" +
      (p.facing ? " · " + T.facing + ": " + p.facing : "") + "</p>" +
      "<p>" + T.perCent + ": <strong>₹" + (prate/100000) + " lakh</strong> · " + T.total + ": <strong>" + lakh(total) + "*</strong></p>" +
      "<p class='note'>" + T.estimateNote + "</p>" +
      "<p style='margin-top:14px'><a class='btn wa' target='_blank' rel='noopener' href='https://wa.me/918428200777?text=" + msg + "'>" + T.enquire + "</a> " +
      "<a class='btn ghost' href='" + visitUrl + "?plot=" + p.number + "'>" + T.bookVisit + "</a></p>";
    if (window.gtag) gtag("event", "master_layout_plot_view", { plot: String(p.number) });
  }
  function showHotspot(h) {
    detail.style.display = "block";
    detail.innerHTML = "<h3>" + h.name + "</h3><p class='lead' style='font-size:16px'>" + h.desc + "</p>" +
      "<p class='note'>" + T.plannedNote + "</p>";
  }

  function render() {
    var st = document.getElementById("ml-status").value;
    var fc = document.getElementById("ml-facing") ? document.getElementById("ml-facing").value : "all";
    var q = document.getElementById("ml-search").value.trim();
    var sort = document.getElementById("ml-sort").value;
    var list = plots.filter(function (p) {
      return (st === "all" || p.status === st) && (fc === "all" || (p.facing || "") === fc) && (!q || String(p.number) === q);
    });
    list.sort(function (a, b) {
      if (sort === "cents-asc") return a.cents - b.cents;
      if (sort === "cents-desc") return b.cents - a.cents;
      if (sort === "price-asc") return a.cents * (a.rate_per_cent || rate) - b.cents * (b.rate_per_cent || rate);
      return Number(a.number) - Number(b.number);
    });
    var by = {};
    plots.forEach(function (p) { by[p.status] = (by[p.status] || 0) + 1; });
    counts.innerHTML = "<span>" + T.totalPlots + ": " + plots.length + "</span>" +
      Object.keys(by).map(function (s) {
        return "<span class='pstat " + s + "'>" + statusLabel(s) + ": " + by[s] + "</span>";
      }).join("");
    var visible = {};
    list.forEach(function (p) { visible[p.number] = true; });
    document.querySelectorAll(".ml-marker").forEach(function (m) {
      m.classList.toggle("dim", !visible[m.getAttribute("data-plot")]);
    });
    grid.innerHTML = list.length ? "" : "<p class='lead'>" + T.noMatch + "</p>";
    list.forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "plot-card " + p.status + (String(p.number) === String(selected) ? " sel" : "");
      b.setAttribute("data-plot", p.number);
      b.innerHTML = "<span class='plot-no'>" + T.plot + " " + p.number + "</span>" +
        "<span class='plot-status'>" + statusLabel(p.status) + "</span>" +
        "<span class='plot-meta'>" + p.cents + " " + T.cents +
        (p.sqft ? " · " + Number(p.sqft).toLocaleString("en-IN") + " sq.ft" : "") + (p.facing ? " · " + T.facing + ": " + p.facing : "") + "</span>" +
        "<span class='plot-price'>" + lakh(p.cents * (p.rate_per_cent || rate)) + "*</span>";
      b.addEventListener("click", function () {
        showDetail(p);
        if (positions[p.number]) centreOn(positions[p.number]);
        stage.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      grid.appendChild(b);
    });
  }
  function wireChips(attr, selId) {
    var sel = document.getElementById(selId); if (!sel) return;
    var chips = document.querySelectorAll("[" + attr + "]");
    chips.forEach(function (c) { c.addEventListener("click", function () {
      sel.value = c.getAttribute(attr);
      chips.forEach(function (x) { x.classList.toggle("active", x === c); });
      render();
    }); });
    sel.addEventListener("change", function () {
      chips.forEach(function (x) { x.classList.toggle("active", x.getAttribute(attr) === sel.value); });
    });
  }
  wireChips("data-ml-facing-chip", "ml-facing");
  wireChips("data-ml-status-chip", "ml-status");
  ["ml-status", "ml-facing", "ml-search", "ml-sort"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", render);
    document.getElementById(id).addEventListener("change", render);
  });

  Promise.all([
    fetch(app.getAttribute("data-plots-url")).then(function (r) { return r.json(); }),
    fetch(app.getAttribute("data-positions-url")).then(function (r) { return r.json(); })
  ]).then(function (res) {
    plots = res[0].plots || [];
    rate = res[0].indicative_rate_per_cent_inr || rate;
    positions = res[1].positions || {};
    plots.forEach(function (p) {
      var pos = positions[p.number];
      if (!pos) return;
      var m = document.createElement("button");
      m.type = "button";
      m.className = "ml-marker " + p.status;
      m.textContent = p.number;
      m.style.left = pos.x + "%"; m.style.top = pos.y + "%";
      m.setAttribute("data-plot", p.number);
      m.setAttribute("aria-label", T.plot + " " + p.number);
      m.addEventListener("click", function () { showDetail(p); });
      canvas.appendChild(m);
    });
    (T.hotspots || []).forEach(function (h) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "ml-hot";
      b.style.left = h.x + "%"; b.style.top = h.y + "%";
      b.setAttribute("aria-label", h.name); b.title = h.name;
      b.addEventListener("click", function () { showHotspot(h); });
      canvas.appendChild(b);
    });
    layout(); render();
    var q = new URLSearchParams(location.search).get("plot");
    var first = plots.filter(function (p) { return String(p.number) === q; })[0];
    if (first) { showDetail(first); if (positions[first.number]) centreOn(positions[first.number]); }
  }).catch(function () {
    detail.style.display = "block";
    detail.innerHTML = "<p class='lead'>" + T.loadError + "</p>";
  });
  layout();
})();
