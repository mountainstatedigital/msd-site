(function () {
  var form = document.getElementById("preview-form");
  if (!form) return;
  var loadedAt = Date.now();
  var err = document.getElementById("form-error");
  var button = form.querySelector("button[type=submit]");
  var v = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; };

  function mailtoLink() {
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
    return "mailto:sales@mountainstate.digital?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  function showFailure() {
    err.textContent = "";
    err.appendChild(document.createTextNode("Sorry, that didn't go through. "));
    var a = document.createElement("a");
    a.href = mailtoLink();
    a.textContent = "Email your request to sales@mountainstate.digital";
    err.appendChild(a);
    err.appendChild(document.createTextNode(" and we'll take it from there."));
    button.disabled = false;
    button.textContent = "Send my request";
  }

  function showThanks() {
    var box = document.createElement("div");
    box.className = "form-thanks";
    box.setAttribute("role", "status");
    box.setAttribute("tabindex", "-1");
    var h = document.createElement("p");
    h.className = "form-thanks-title";
    h.textContent = "Thanks, we got your request.";
    var p = document.createElement("p");
    p.textContent = "We'll reply by email within one business day, usually sooner.";
    box.appendChild(h);
    box.appendChild(p);
    form.parentNode.replaceChild(box, form);
    box.focus();
  }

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
    button.disabled = true;
    button.textContent = "Sending...";

    var data = {
      name: v("f-name"),
      business: v("f-business"),
      town: v("f-town"),
      email: v("f-email"),
      phone: v("f-phone"),
      details: v("f-what"),
      sms_consent: document.getElementById("f-sms").checked,
      page: window.location.pathname,
      website: v("f-website"),
      via: "js",
      fill_ms: Date.now() - loadedAt
    };

    fetch("/api/lead", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) {
        if (res.ok && body.ok) showThanks();
        else showFailure();
      });
    }).catch(showFailure);
  });
})();
