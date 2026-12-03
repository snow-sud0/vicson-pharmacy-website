/* Vicson Pharmacy analytics. Include on the pharmacy website with its dashboard endpoint. */
(function () {
  var script = document.currentScript;
  var endpoint = (script && script.dataset.endpoint) || "";
  if (!endpoint) return;
  var consentKey = "vicson_analytics_consent";
  var visitorKey = "vicson_visitor";
  function cookie(name) { var match = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)")); return match ? decodeURIComponent(match[1]) : ""; }
  function setCookie(name, value, days) { document.cookie = name + "=" + encodeURIComponent(value) + "; Max-Age=" + days*86400 + "; Path=/; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : ""); }
  function id() { var value = cookie(visitorKey); if (!value) { value = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)); setCookie(visitorKey, value, 180); } return value; }
  function send(event, duration) {
    var eventPath = event === "section_view" ? location.pathname + location.hash : location.pathname;
    var body = JSON.stringify({ event: event, path: eventPath, visitorId: id(), device: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? "mobile" : "desktop", referrer: document.referrer ? new URL(document.referrer).hostname : "Direct", durationSeconds: duration || 0 });
    if (navigator.sendBeacon) navigator.sendBeacon(endpoint, new Blob([body], { type: "text/plain;charset=UTF-8" }));
    else fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: body, keepalive: true, mode: "cors" }).catch(function () {});
  }
  function track() {
    var started = Date.now(); var closed = false; var currentPath = location.pathname; var currentHash = location.hash;
    function finish() { if (closed) return; closed = true; send("time_on_site", Math.min(7200, Math.round((Date.now() - started) / 1000))); }
    function routeChanged() {
      var pathChanged = location.pathname !== currentPath;
      var hashChanged = location.hash !== currentHash;
      if (!pathChanged && !hashChanged) return;
      if (pathChanged) { finish(); currentPath = location.pathname; started = Date.now(); closed = false; send("page_view"); }
      currentHash = location.hash;
      if (currentHash) send("section_view");
    }
    send("page_view");
    if (location.hash) send("section_view");
    document.addEventListener("click", function (event) { var target = event.target.closest("[data-vicson-enquire], a[href='#enquiry-form']"); if (target) send("enquire_click"); });
    var push = history.pushState; history.pushState = function () { var result = push.apply(this, arguments); routeChanged(); return result; };
    var replace = history.replaceState; history.replaceState = function () { var result = replace.apply(this, arguments); routeChanged(); return result; };
    window.addEventListener("popstate", routeChanged); window.addEventListener("hashchange", routeChanged); window.addEventListener("pagehide", finish);
  }
  if (cookie(consentKey) === "accepted") { track(); return; }
  if (cookie(consentKey) === "rejected") return;
  var banner = document.createElement("div");
  banner.setAttribute("role", "dialog"); banner.setAttribute("aria-label", "Analytics preferences");
  banner.style.cssText = "position:fixed;z-index:2147483647;left:16px;right:16px;bottom:16px;max-width:440px;margin:auto;padding:18px;border:1px solid #d8e8df;border-radius:18px;background:#fff;color:#19352b;box-shadow:0 12px 40px #0f3d2e22;font:14px/1.5 system-ui,sans-serif";
  banner.innerHTML = '<strong style="font-size:15px">Help us improve the Vicson website</strong><p style="margin:6px 0 14px">Anonymous visit counts help us understand which pages are useful. No personal information is collected.</p><div style="display:flex;gap:8px"><button data-choice="yes" style="min-height:44px;padding:0 16px;border:0;border-radius:999px;background:#0f3d2e;color:#fff;font:600 13px system-ui;cursor:pointer">Allow analytics</button><button data-choice="no" style="min-height:44px;padding:0 16px;border:1px solid #d8e8df;border-radius:999px;background:#fff;color:#19352b;font:600 13px system-ui;cursor:pointer">No thanks</button></div>';
  document.body.appendChild(banner);
  banner.addEventListener("click", function (event) { var button = event.target.closest("[data-choice]"); if (!button) return; var accepted = button.dataset.choice === "yes"; setCookie(consentKey, accepted ? "accepted" : "rejected", 180); banner.remove(); if (accepted) track(); });
})();
