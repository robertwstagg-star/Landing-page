(function () {
  var APP_STORE_HTTPS = "https://apps.apple.com/app/trekstak/id6758947030";
  var APP_STORE_ITMS = "itms-apps://apps.apple.com/app/id6758947030";
  var JOIN_STORAGE_KEY = "trekstak_join_code";
  var PROMO_STORAGE_KEY = "trekstak_promo_code";

  function readInvite() {
    var params = new URLSearchParams(window.location.search);
    var joinQuery = params.get("join");
    if (joinQuery) {
      return { kind: "join", code: sanitizeJoin(joinQuery) };
    }

    var promoQuery = params.get("code") || params.get("ref") || params.get("c");
    if (promoQuery) {
      return { kind: "promo", code: sanitizePromo(promoQuery) };
    }

    var path = window.location.pathname.replace(/^\/+|\/+$/g, "");
    if (!path || path === "index.html") {
      return { kind: null, code: "" };
    }

    var joinMatch = path.match(/^join\/([A-Za-z0-9]+)$/i);
    if (joinMatch) {
      return { kind: "join", code: sanitizeJoin(joinMatch[1]) };
    }

    // Nested paths that are not /join/CODE are ignored (assets, etc.).
    if (path.indexOf("/") !== -1) {
      return { kind: null, code: "" };
    }
    return { kind: "promo", code: sanitizePromo(path) };
  }

  function sanitizePromo(value) {
    return String(value || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, "")
      .slice(0, 24);
  }

  function sanitizeJoin(value) {
    return String(value || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 6);
  }

  function showCode(invite) {
    var codeBlock = document.getElementById("code-block");
    var offerLine = document.getElementById("offer-line");
    var value = document.getElementById("code-value");
    var heading = document.getElementById("code-heading");
    if (!codeBlock || !value) return;

    var code = invite && invite.code ? invite.code : "";
    var kind = invite && invite.kind ? invite.kind : null;

    if (!code || !kind) {
      codeBlock.hidden = true;
      codeBlock.classList.add("is-empty");
      codeBlock.classList.remove("is-join");
      if (offerLine) {
        offerLine.innerHTML =
          "We just launched on Android! Just in time for the Christmas travel rush. Explore our curated city guides, self-guided tours, hand-picked restaurants, pub crawls, family activities, and Viator experiences. Also, check out our all-in-one travel operating system to plan, build, and run your trip.";
      }
      if (heading) heading.textContent = "Your promo code";
      document.body.classList.remove("has-promo", "has-join");
      return;
    }

    value.textContent = code;
    codeBlock.hidden = false;
    codeBlock.classList.remove("is-empty");
    document.body.classList.add(kind === "join" ? "has-join" : "has-promo");
    document.body.classList.remove(kind === "join" ? "has-promo" : "has-join");

    if (kind === "join") {
      codeBlock.classList.add("is-join");
      if (heading) heading.textContent = "Your trip join code";
      if (offerLine) {
        offerLine.innerHTML =
          "Download TrekStak, open <strong>Social Hub → Join a trip</strong>, and paste this code. The code is also copied to your clipboard.";
      }
      try {
        sessionStorage.setItem(JOIN_STORAGE_KEY, code);
        localStorage.setItem(JOIN_STORAGE_KEY, code);
      } catch (err) {}
      bridgeClipboard(code);
    } else {
      codeBlock.classList.remove("is-join");
      if (heading) heading.textContent = "Your promo code";
      if (offerLine) {
        offerLine.innerHTML =
          "Start your 7-day preview and use your promo code to get <strong>20% off</strong> your first year.";
      }
      try {
        sessionStorage.setItem(PROMO_STORAGE_KEY, code);
      } catch (err) {}
    }
  }

  function bridgeClipboard(code) {
    if (!code) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).catch(function () {
        fallbackCopy(code);
      });
    } else {
      fallbackCopy(code);
    }
  }

  function wireCopy(code) {
    var button = document.getElementById("copy-code");
    var toast = document.getElementById("toast");
    if (!button || !code) return;

    button.addEventListener("click", function () {
      var done = function () {
        if (!toast) return;
        toast.hidden = false;
        window.clearTimeout(wireCopy._t);
        wireCopy._t = window.setTimeout(function () {
          toast.hidden = true;
        }, 1600);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done).catch(function () {
          fallbackCopy(code);
          done();
        });
      } else {
        fallbackCopy(code);
        done();
      }
    });
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "absolute";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    try { document.execCommand("copy"); } catch (err) {}
    document.body.removeChild(area);
  }

  function wireAppStore() {
    var link = document.getElementById("app-store-link");
    if (!link) return;

    var ua = navigator.userAgent || "";
    var isInstagram = /Instagram/i.test(ua);
    var isFacebook = /FBAN|FBAV|FB_IAB|Facebook/i.test(ua);
    var isIOS = /iPhone|iPad|iPod/i.test(ua);
    var isInApp = isInstagram || isFacebook;

    link.addEventListener("click", function (event) {
      if (!isInApp) return;
      event.preventDefault();

      if (isInstagram && isIOS) {
        window.location.href = "instagram://extbrowser/?url=" + encodeURIComponent(APP_STORE_HTTPS);
        window.setTimeout(function () { window.location.href = APP_STORE_ITMS; }, 700);
        window.setTimeout(function () { window.location.href = APP_STORE_HTTPS; }, 1400);
        return;
      }

      if (isIOS) {
        window.location.href = "x-safari-https://apps.apple.com/app/trekstak/id6758947030";
        window.setTimeout(function () { window.location.href = APP_STORE_ITMS; }, 700);
        window.setTimeout(function () { window.location.href = APP_STORE_HTTPS; }, 1400);
        return;
      }

      window.location.href = APP_STORE_HTTPS;
    });
  }

  var invite = readInvite();
  showCode(invite);
  wireCopy(invite.code);
  wireAppStore();
})();
