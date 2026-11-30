(function () {
  var form = document.getElementById("service-form");
  if (!form) return;

  function field(id) {
    return document.getElementById(id);
  }

  function val(id) {
    var el = field(id);
    return el ? String(el.value || "").trim() : "";
  }

  function radioValue(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : "";
  }

  function checkedValues(name) {
    return Array.prototype.map.call(
      form.querySelectorAll('input[name="' + name + '"]:checked'),
      function (el) { return el.value; }
    ).join(", ");
  }

  var typeMap = {
    crane: "Crane",
    boom: "Boom truck",
    "boom-truck": "Boom truck",
    "knuckle-boom": "Boom truck",
    service: "Service-truck crane",
    "service-truck": "Service-truck crane",
    semi: "Semi tractor",
    truck: "Semi tractor",
    trailer: "Trailer",
    diesel: "Other diesel"
  };

  var needMap = {
    crane: "Crane repair",
    boom: "Boom truck / knuckle-boom",
    "boom-truck": "Boom truck / knuckle-boom",
    semi: "Semi truck repair",
    diesel: "Diesel engine",
    brakes: "Brakes / air / electrical"
  };

  var params = new URLSearchParams(window.location.search);

  function setSelect(id, value) {
    var el = field(id);
    if (!el || !value) return;
    for (var i = 0; i < el.options.length; i += 1) {
      if (el.options[i].value === value) {
        el.value = value;
        return;
      }
    }
  }

  function setRadio(name, value) {
    var el = form.querySelector('input[name="' + name + '"][value="' + value + '"]');
    if (el) el.checked = true;
  }

  function setCheckbox(name, value) {
    var el = form.querySelector('input[name="' + name + '"][value="' + value + '"]');
    if (el) el.checked = true;
  }

  var typeParam = params.get("type") || params.get("equipment_type") || "";
  if (typeParam) {
    var mapped = typeMap[typeParam.toLowerCase()] || typeParam;
    setSelect("equipment_type", mapped);
    if (needMap[typeParam.toLowerCase()]) {
      setCheckbox("need", needMap[typeParam.toLowerCase()]);
    }
  }
  if (params.get("location")) {
    var loc = field("location");
    if (loc) loc.value = params.get("location");
  }
  if (params.get("need")) {
    params.get("need").split(",").forEach(function (item) {
      setCheckbox("need", item.trim());
    });
  }

  var urgencyParam = (params.get("urgency") || "").trim();
  if (urgencyParam) {
    if (/plan/i.test(urgencyParam)) {
      setRadio("mode", "Planning ahead");
      setRadio("urgency", "Planning ahead");
    } else if (/week/i.test(urgencyParam)) {
      setRadio("mode", "Something's down");
      setRadio("urgency", "This week");
    } else {
      setRadio("mode", "Something's down");
      setRadio("urgency", "Down now");
    }
  }

  function syncMode() {
    var mode = radioValue("mode");
    var downGroup = document.getElementById("urgency-down");
    if (mode === "Planning ahead") {
      setRadio("urgency", "Planning ahead");
      if (downGroup) downGroup.hidden = true;
    } else {
      if (downGroup) downGroup.hidden = false;
      if (radioValue("urgency") === "Planning ahead" || !radioValue("urgency")) {
        setRadio("urgency", "Down now");
      }
    }
  }

  Array.prototype.forEach.call(form.querySelectorAll('input[name="mode"]'), function (el) {
    el.addEventListener("change", syncMode);
  });
  syncMode();

  var locBtn = field("use-location");
  var locInput = field("location");
  var locStatus = field("location-status");
  if (locBtn && locInput) {
    if (!navigator.geolocation) {
      locBtn.hidden = true;
    } else {
      locBtn.addEventListener("click", function () {
        locBtn.disabled = true;
        if (locStatus) locStatus.textContent = "Finding your location…";
        navigator.geolocation.getCurrentPosition(
          function (pos) {
            locInput.value = pos.coords.latitude.toFixed(5) + ", " + pos.coords.longitude.toFixed(5);
            if (locStatus) {
              locStatus.textContent = "Coordinates added. You can edit this field to add a city, yard, or street.";
            }
            locBtn.disabled = false;
          },
          function () {
            if (locStatus) {
              locStatus.textContent = "Could not read your location. Type the city or job site instead.";
            }
            locBtn.disabled = false;
          },
          { enableHighAccuracy: true, timeout: 10000 }
        );
      });
    }
  }

  var source = field("source_page");
  if (source && !source.value) {
    source.value = document.referrer || window.location.pathname;
  }
  ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach(function (key) {
    var el = field(key);
    if (el && params.get(key)) el.value = params.get(key);
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (val("company_website")) return;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    var name = val("name");
    var lines = [
      "Name: " + name,
      "Company: " + val("company"),
      "Phone: " + val("phone"),
      "Email: " + val("email"),
      "Best way to reach you: " + radioValue("contact_pref"),
      "",
      "Request type: " + radioValue("mode"),
      "Urgency: " + radioValue("urgency"),
      "What do you need: " + checkedValues("need"),
      "Equipment type: " + val("equipment_type"),
      "Make / model: " + val("make_model"),
      "Year: " + val("year"),
      "Serial / VIN / unit #: " + val("serial"),
      "Equipment location: " + val("location"),
      "Can it move?: " + radioValue("can_move"),
      "Fault codes: " + val("fault_codes"),
      "Photo note: " + val("photo_note"),
      "",
      "What's it doing:",
      val("problem"),
      "",
      "Source page: " + val("source_page"),
      "UTM source: " + val("utm_source"),
      "UTM medium: " + val("utm_medium"),
      "UTM campaign: " + val("utm_campaign")
    ];

    var url = "mailto:office@omnicranediesel.com"
      + "?subject=" + encodeURIComponent("Service request - " + name)
      + "&body=" + encodeURIComponent(lines.join("\n"));
    window.location.href = url;
    window.setTimeout(function () {
      window.location.href = "/thank-you.html";
    }, 600);
  });
})();
