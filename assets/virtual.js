// NYRA virtual experience viewer: pan/zoom over artist-impression renders with
// scene hotspots. This is NOT a real 3D walkthrough — a true 3D tour needs
// 3D model / 360° assets from Dream Square (see README-REDESIGN.md Phase 2).
(function () {
  var stage = document.getElementById("vt-stage");
  if (!stage) return;
  var img = document.getElementById("vt-img");
  var caption = document.getElementById("vt-caption");
  var scale = 1, x = 0, y = 0, dragging = false, sx = 0, sy = 0;
  function apply() { img.style.transform = "translate(" + x + "px," + y + "px) scale(" + scale + ")"; }
  function clamp() {
    var r = stage.getBoundingClientRect();
    var mx = (scale - 1) * r.width / 2, my = (scale - 1) * r.height / 2;
    x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y));
  }
  function zoom(d) { scale = Math.max(1, Math.min(3, scale + d)); if (scale === 1) { x = 0; y = 0; } clamp(); apply(); }
  document.getElementById("vt-in").addEventListener("click", function () { zoom(0.4); });
  document.getElementById("vt-out").addEventListener("click", function () { zoom(-0.4); });
  document.getElementById("vt-reset").addEventListener("click", function () { scale = 1; x = 0; y = 0; apply(); });
  stage.addEventListener("pointerdown", function (e) { dragging = true; sx = e.clientX - x; sy = e.clientY - y; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointermove", function (e) { if (!dragging) return; x = e.clientX - sx; y = e.clientY - sy; clamp(); apply(); });
  ["pointerup", "pointercancel"].forEach(function (ev) { stage.addEventListener(ev, function () { dragging = false; }); });
  stage.addEventListener("wheel", function (e) { e.preventDefault(); zoom(e.deltaY < 0 ? 0.2 : -0.2); }, { passive: false });
  var scenes = Array.prototype.slice.call(document.querySelectorAll("[data-scene]"));
  var stepEl = document.getElementById("vt-step");
  var totalEl = document.getElementById("vt-total");
  if (totalEl) totalEl.textContent = scenes.length;
  function go(i) {
    i = (i + scenes.length) % scenes.length;
    var b = scenes[i];
    scenes.forEach(function (o) { o.classList.remove("on"); });
    b.classList.add("on");
    img.src = b.getAttribute("data-scene");
    img.alt = b.getAttribute("data-caption") || "";
    caption.textContent = b.getAttribute("data-caption") || "";
    if (stepEl) stepEl.textContent = i + 1;
    scale = 1; x = 0; y = 0; apply();
    if (window.gtag) gtag("event", "virtual_scene_view", { scene: b.textContent.trim() });
  }
  scenes.forEach(function (b, i) { b.addEventListener("click", function () { go(i); }); });
  function current() {
    for (var i = 0; i < scenes.length; i++) if (scenes[i].classList.contains("on")) return i;
    return 0;
  }
  var prev = document.getElementById("vt-prev"), next = document.getElementById("vt-next");
  if (prev) prev.addEventListener("click", function () { go(current() - 1); });
  if (next) next.addEventListener("click", function () { go(current() + 1); });
  apply();
})();
