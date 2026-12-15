(function () {
  var S = window.SITE || {}, $ = function (id) { return document.getElementById(id); };
  var all = function (q, f) { Array.prototype.forEach.call(document.querySelectorAll(q), f); };

  // ---- GitHub links ----
  var host = location.hostname, user = S.githubUser, repo = S.githubRepo;
  if (/\.github\.io$/i.test(host)) {
    user = user || host.split(".")[0];
    var first = location.pathname.split("/")[1];
    repo = repo || (first && !/\.html$/.test(first) ? first : host);
  }
  if (user && repo) {
    var base = "https://github.com/" + user + "/" + repo;
    var links = {
      repo: base, issues: base + "/issues", releases: base + "/releases",
      download: base + "/releases/latest/download/" + encodeURIComponent(S.packageFile || "")
    };
    all("[data-link]", function (a) { a.href = links[a.dataset.link]; });
  } else {
    $("preview-note").hidden = false;
  }
  all("[data-text]", function (e) { if (S[e.dataset.text]) e.textContent = S[e.dataset.text]; });
  if (S.contactEmail) {
    $("email").href = "mailto:" + S.contactEmail;
    $("email").textContent = S.contactEmail;
    $("email-wrap").hidden = false;
  }
  if (S.donateLink) { $("donate").href = S.donateLink; $("donate").hidden = false; }

  // ---- Copy buttons ----
  all(".copy-btn", function (b) {
    b.addEventListener("click", function () {
      var code = b.parentNode.querySelector("code");
      var done = function (t) { b.textContent = t; setTimeout(function () { b.textContent = "Copy"; }, 1800); };
      var pick = function () { getSelection().selectAllChildren(code); done("Selected"); };
      if (navigator.clipboard) navigator.clipboard.writeText(code.textContent).then(function () { done("Copied"); }, pick);
      else pick();
    });
  });

  // ---- Demo: same rules as the app (last four digits count, decimal deletes, wrong PIN clears) ----
  var PIN = "1234", demo = $("demo"), status = $("status"), note = $("note");
  var locked = false, digits = "", ignored = 0;
  var say = function (t) { status.textContent = t; };

  function lock() {
    locked = true; digits = ""; ignored = 0;
    demo.classList.add("locked"); note.readOnly = true; note.blur();
    say("Locked, and the copy is still running. Click around, then unlock with 1234 and Enter.");
  }
  function press(k) {
    if (!locked) { say("Nothing to unlock yet. Click the ClearLock icon on this desktop first."); return; }
    if (k === "E") {
      if (digits === PIN) {
        locked = false; demo.classList.remove("locked"); note.readOnly = false;
        say("Unlocked. Your keyboard and mouse work again.");
      } else say("That PIN didn’t match. Type 1234, then Enter.");
      digits = "";
    } else {
      digits = k === "." ? digits.slice(0, -1) : (digits + k).slice(-4);
      say(digits.length === 4 ? "Four digits entered. Press Enter." : digits.length + " of 4 digits entered.");
    }
  }
  $("screen").addEventListener("click", function (e) {
    if (locked) {
      ignored++;
      say("Click ignored (" + ignored + " so far). Unlock with 1234 and Enter.");
    } else if (e.target.closest("#lock-btn")) lock();
  });
  $("keypad").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (b) press(b.dataset.k);
  });
  // A real number pad works on the demo too.
  document.addEventListener("keydown", function (e) {
    if (!locked || e.ctrlKey || e.altKey || e.metaKey) return;
    var m = /^Numpad(\d|Enter|Decimal)$/.exec(e.code); if (!m) return;
    e.preventDefault(); if (e.repeat) return;
    var k = m[1] === "Enter" ? "E" : m[1] === "Decimal" ? "." : m[1];
    var b = document.querySelector('[data-k="' + k + '"]');
    b.classList.add("down"); setTimeout(function () { b.classList.remove("down"); }, 120);
    press(k);
  });

  var n = 412, total = 1480, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  setInterval(function () {
    n = n >= total ? 0 : Math.min(total, n + (calm ? 15 : 3));
    $("fill").style.transform = "scaleX(" + n / total + ")";
    $("count").textContent = n.toLocaleString("en-US") + " of 1,480 files";
  }, calm ? 5000 : 1000);
})();
