// Dream Square — lead forms compose a WhatsApp message. No data is stored on this site.
(function () {
  var WA = "918428200777";
  document.querySelectorAll("form[data-wa-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form), lines = ["Hello Dream Square, I would like details."];
      var labels = { name: "Name", mobile: "Mobile", project: "Project", budget: "Budget", language: "Preferred language", date: "Preferred visit date", message: "Message" };
      Object.keys(labels).forEach(function (k) {
        var v = (d.get(k) || "").toString().trim();
        if (v) lines.push(labels[k] + ": " + v);
      });
      if (window.gtag) gtag("event", "lead_whatsapp_submit");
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
