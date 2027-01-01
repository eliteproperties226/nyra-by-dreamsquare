// NYRA interactive plot selection.
// Data source: data/plots.json (real inventory filled by Dream Square admin).
// If the plots array is empty, NO availability is invented: the page shows the
// layout plan + WhatsApp CTA. Demo plots exist only inside admin.html.
(function () {
  var root = document.getElementById("plot-app");
  if (!root) return;
  var I = window.PLOT_I18N || {};
  var t = function (k, d) { return I[k] || d; };
  var WA = "918428200777";
  var state = { plots: [], rate: 550000, status: "all", facing: "all", q: "", sort: "number", selected: null };

  var fmtINR = function (n) {
    if (n >= 10000000) return "₹" + (n / 10000000).toFixed(2).replace(/\.?0+$/, "") + " crore";
    if (n >= 100000) return "₹" + (n / 100000).toFixed(1).replace(/\.0$/, "") + " lakh";
    return "₹" + Math.round(n).toLocaleString("en-IN");
  };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var statusLabel = function (s) {
    return { available: t("available", "Available"), reserved: t("reserved", "Reserved"), sold: t("sold", "Sold"), "to-confirm": t("toConfirm", "Enquire for availability") }[s] || s;
  };

  function filtered() {
    var list = state.plots.filter(function (p) {
      if (state.status !== "all" && p.status !== state.status) return false;
      if (state.facing !== "all" && (p.facing || "") !== state.facing) return false;
      if (state.q && String(p.number).toLowerCase().indexOf(state.q) < 0) return false;
      return true;
    });
    list.sort(function (a, b) {
      if (state.sort === "cents-asc") return a.cents - b.cents;
      if (state.sort === "cents-desc") return b.cents - a.cents;
      if (state.sort === "price-asc") return a.cents * (a.rate_per_cent || state.rate) - b.cents * (b.rate_per_cent || state.rate);
      return String(a.number).localeCompare(String(b.number), undefined, { numeric: true });
    });
    return list;
  }

  function render() {
    var grid = document.getElementById("plot-grid");
    var empty = document.getElementById("plot-empty");
    var counts = document.getElementById("plot-counts");
    if (!state.plots.length) { grid.innerHTML = ""; empty.style.display = "block"; counts.textContent = ""; return; }
    empty.style.display = "none";
    var c = { available: 0, reserved: 0, sold: 0, "to-confirm": 0 };
    state.plots.forEach(function (p) { if (c[p.status] != null) c[p.status]++; });
    var parts = ['<span class="pstat">● ' + t("totalPlots", "Total plots") + ": " + state.plots.length + "</span>"];
    ["available", "reserved", "sold", "to-confirm"].forEach(function (k) {
      if (c[k] > 0) parts.push('<span class="pstat ' + k + '">● ' + statusLabel(k) + ": " + c[k] + "</span>");
    });
    counts.innerHTML = parts.join("");
    var list = filtered();
    grid.innerHTML = list.length ? list.map(function (p) {
      var rate = p.rate_per_cent || state.rate;
      return '<button type="button" class="plot-card ' + esc(p.status) + (state.selected === p.number ? " sel" : "") + '" data-plot="' + esc(p.number) + '">' +
        '<span class="plot-no">' + t("plot", "Plot") + " " + esc(p.number) + "</span>" +
        '<span class="plot-status">' + statusLabel(p.status) + "</span>" +
        '<span class="plot-meta">' + esc(p.cents) + " " + t("cents", "cents") + (p.sqft ? " · " + Number(p.sqft).toLocaleString("en-IN") + " sq.ft" : "") + (p.facing ? " · " + t("facing","Facing") + ": " + esc(p.facing) : "") + "</span>" +
        '<span class="plot-price">' + fmtINR(p.cents * rate) + "*</span></button>";
    }).join("") : '<p class="note">' + t("noMatch", "No plots match this filter.") + "</p>";
    grid.querySelectorAll("[data-plot]").forEach(function (b) {
      b.addEventListener("click", function () { select(b.getAttribute("data-plot")); });
    });
  }

  function select(num) {
    var p = state.plots.filter(function (x) { return String(x.number) === String(num); })[0];
    if (!p) return;
    state.selected = p.number;
    var rate = p.rate_per_cent || state.rate;
    var panel = document.getElementById("plot-detail");
    var msg = "Hello Dream Square, NYRA Anaikatti Plot " + p.number + " (" + p.cents + " cents" + (p.facing ? ", " + p.facing : "") + ") details venum.";
    panel.innerHTML =
      "<h3>" + t("plot", "Plot") + " " + esc(p.number) + ' <span class="pstat ' + esc(p.status) + '">● ' + statusLabel(p.status) + "</span></h3>" +
      '<div class="facts" style="margin:14px 0">' +
      "<div><b>" + esc(p.cents) + "</b>" + t("cents", "cents") + "</div>" +
      "<div><b>" + (p.sqft ? Number(p.sqft).toLocaleString("en-IN") : "—") + "</b>sq.ft</div>" +
      "<div><b>" + fmtINR(rate) + "</b>" + t("perCent", "per cent*") + "</div>" +
      "<div><b>" + fmtINR(p.cents * rate) + "</b>" + t("total", "Estimated total*") + "</div></div>" +
      (p.dimensions ? '<p class="note">' + t("dimensions", "Dimensions") + ": " + esc(p.dimensions) + "</p>" : "") +
      '<p class="note">' + t("estimateNote", "*Indicative estimate. Confirm current price and availability on WhatsApp before booking.") + "</p>" +
      '<p style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/' + WA + "?text=" + encodeURIComponent(msg) + '">' + t("enquire", "Enquire on WhatsApp") + "</a>" +
      '<a class="btn ghost" href="' + (root.getAttribute("data-visit-url") || "book-site-visit.html") + "?plot=" + encodeURIComponent(p.number) + '">' + t("bookVisit", "Book Site Visit") + "</a></p>";
    panel.style.display = "block";
    if (window.gtag) gtag("event", "plot_select", { plot: String(p.number) });
    render();
    panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  ["plot-status", "plot-facing", "plot-sort"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("change", function () {
      state.status = document.getElementById("plot-status").value;
      state.facing = document.getElementById("plot-facing").value;
      state.sort = document.getElementById("plot-sort").value;
      render();
    });
  });
  var search = document.getElementById("plot-search");
  if (search) search.addEventListener("input", function () { state.q = search.value.trim().toLowerCase(); render(); });

  function wireChips(attr, selId) {
    var sel = document.getElementById(selId); if (!sel) return;
    var chips = root.querySelectorAll("[" + attr + "]");
    chips.forEach(function (c) { c.addEventListener("click", function () {
      sel.value = c.getAttribute(attr);
      chips.forEach(function (x) { x.classList.toggle("active", x === c); });
      sel.dispatchEvent(new Event("change"));
    }); });
    sel.addEventListener("change", function () {
      chips.forEach(function (x) { x.classList.toggle("active", x.getAttribute(attr) === sel.value); });
    });
  }
  wireChips("data-plot-facing-chip", "plot-facing");
  wireChips("data-plot-status-chip", "plot-status");
  fetch(root.getAttribute("data-plots-url") || "data/plots.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      state.rate = data.indicative_rate_per_cent_inr || state.rate;
      state.plots = Array.isArray(data.plots) ? data.plots : [];
      var facings = [];
      state.plots.forEach(function (p) { if (p.facing && facings.indexOf(p.facing) < 0) facings.push(p.facing); });
      var sel = document.getElementById("plot-facing");
      if (sel) facings.sort().forEach(function (f) { var o = document.createElement("option"); o.value = f; o.textContent = f; sel.appendChild(o); });
      render();
    })
    .catch(function () { state.plots = []; render(); }); // offline/file:// — honest empty state, no invented plots
})();
