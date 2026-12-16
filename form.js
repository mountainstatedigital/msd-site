(function () {
  var form = document.getElementById("preview-form");
  if (!form) return;
  var err = document.getElementById("form-error");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var missing = [];
    ["f-name", "f-business", "f-town", "f-email"].forEach(function (id) {
      var el = document.getElementById(id);
      var ok = el.value.trim() !== "" && (el.type !== "email" || /.+@.+\..+/.test(el.value.trim()));
      el.setAttribute("aria-invalid", ok ? "false" : "true");
      if (!ok) missing.push(el);
    });
    if (missing.length) {
      err.textContent = "Please fill in your name, business name, town and a valid email.";
      missing[0].focus();
      return;
    }
    err.textContent = "";
    var v = function (id) { return document.getElementById(id).value.trim(); };
    var sms = document.getElementById("f-sms").checked ? "Yes, OK to text me about my request." : "No texts, please.";
    var body = [
      "Name: " + v("f-name"),
      "Business: " + v("f-business"),
      "Town: " + v("f-town"),
      "Email: " + v("f-email"),
      "Mobile: " + (v("f-phone") || "not given"),
      "What we do: " + (v("f-what") || "not given"),
      "Text consent: " + sms
    ].join("\n");
    var subject = "Free preview request: " + v("f-business");
    window.location.href = "mailto:sales@mountainstate.digital?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  });
})();
