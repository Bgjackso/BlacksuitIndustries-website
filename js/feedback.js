(function () {
  var STORAGE_KEY = "bsi-feedback";
  var MAX_URL = 1800;
  var REPO = "https://github.com/Bgjackso/BlacksuitIndustries-website";

  var params = new URLSearchParams(window.location.search);
  var flag = params.get("feedback");
  if (flag === "0") {
    try { localStorage.removeItem(STORAGE_KEY); } catch (err) { /* private mode */ }
  } else if (flag === "1") {
    try { localStorage.setItem(STORAGE_KEY, "1"); } catch (err) { /* private mode */ }
  }
  if (flag === "0" || flag === "1") {
    params.delete("feedback");
    var next = window.location.pathname + (params.toString() ? "?" + params.toString() : "") + window.location.hash;
    history.replaceState(null, "", next);
  }

  var enabled = false;
  try { enabled = localStorage.getItem(STORAGE_KEY) === "1"; } catch (err) { enabled = flag === "1"; }
  if (!enabled) return;

  var picking = false;
  var target = null;
  var root = document.createElement("div");
  root.className = "fb-root";
  root.innerHTML =
    '<div class="fb-bar">' +
      '<button type="button" class="fb-launch" aria-pressed="false">Feedback</button>' +
      '<button type="button" class="fb-off" aria-label="Turn off feedback mode">×</button>' +
    "</div>" +
    '<div class="fb-banner" hidden>' +
      "<p>Click an element to comment on it.</p>" +
      '<button type="button" class="fb-page">Comment on this page</button>' +
      '<button type="button" class="fb-cancel-pick">Cancel</button>' +
    "</div>" +
    '<div class="fb-box" hidden></div>' +
    '<div class="fb-panel" hidden role="dialog" aria-modal="false" aria-labelledby="fb-title">' +
      '<h2 id="fb-title">What should change?</h2>' +
      '<p class="fb-where"></p>' +
      '<label class="fb-field">Category' +
        '<select class="fb-category">' +
          '<option value="">General</option>' +
          '<option value="text">Text</option>' +
          '<option value="design">Design</option>' +
          '<option value="image">Image</option>' +
          '<option value="layout">Layout</option>' +
          '<option value="bug">Bug</option>' +
        "</select>" +
      "</label>" +
      '<label class="fb-field">Note' +
        '<textarea class="fb-note" maxlength="1200" placeholder="Say what to change, in plain language."></textarea>' +
      "</label>" +
      '<p class="fb-error" role="alert"></p>' +
      '<div class="fb-actions">' +
        '<button type="button" class="fb-primary">Open GitHub issue</button>' +
        '<button type="button" class="fb-secondary">Back</button>' +
      "</div>" +
      '<p class="fb-fallback" hidden></p>' +
    "</div>";
  document.body.appendChild(root);
  if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) {
    root.querySelector(".fb-banner p").textContent = "Tap an element to comment on it.";
  }

  var launch = root.querySelector(".fb-launch");
  var off = root.querySelector(".fb-off");
  var banner = root.querySelector(".fb-banner");
  var box = root.querySelector(".fb-box");
  var panel = root.querySelector(".fb-panel");
  var where = root.querySelector(".fb-where");
  var note = root.querySelector(".fb-note");
  var category = root.querySelector(".fb-category");
  var error = root.querySelector(".fb-error");
  var fallback = root.querySelector(".fb-fallback");

  function isChrome(node) {
    return root.contains(node);
  }

  function cssEscape(value) {
    if (window.CSS && CSS.escape) return CSS.escape(value);
    return String(value).replace(/[^a-zA-Z0-9_-]/g, "\\$&");
  }

  function selectorFor(el) {
    var parts = [];
    var node = el;
    while (node && node.nodeType === 1 && node !== document.documentElement) {
      if (node.id && document.querySelectorAll("#" + cssEscape(node.id)).length === 1) {
        parts.unshift("#" + cssEscape(node.id));
        break;
      }
      var tag = node.tagName.toLowerCase();
      var parent = node.parentElement;
      if (!parent) {
        parts.unshift(tag);
        break;
      }
      var same = [];
      for (var i = 0; i < parent.children.length; i++) {
        if (parent.children[i].tagName === node.tagName) same.push(parent.children[i]);
      }
      var nth = same.indexOf(node) + 1;
      parts.unshift(same.length > 1 ? tag + ":nth-of-type(" + nth + ")" : tag);
      if (parent === document.body) {
        parts.unshift("body");
        break;
      }
      node = parent;
    }
    return parts.join(" > ");
  }

  function snippet(el) {
    var text = "";
    if (el) {
      text = el.innerText || el.getAttribute("alt") || el.getAttribute("aria-label") || "";
    }
    text = String(text).replace(/\s+/g, " ").trim();
    if (text.length > 140) text = text.slice(0, 139).trim() + "…";
    return text;
  }

  function placeBox(el) {
    if (!el) {
      box.hidden = true;
      return;
    }
    var rect = el.getBoundingClientRect();
    if (rect.width < 1 && rect.height < 1) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    box.style.left = Math.max(0, rect.left) + "px";
    box.style.top = Math.max(0, rect.top) + "px";
    box.style.width = rect.width + "px";
    box.style.height = rect.height + "px";
  }

  function setPicking(on) {
    picking = on;
    document.documentElement.classList.toggle("fb-picking", on);
    launch.setAttribute("aria-pressed", on ? "true" : "false");
    banner.hidden = !on;
    if (!on) placeBox(null);
    if (on) closePanel();
  }

  function openPanel(el) {
    target = el || null;
    setPicking(false);
    error.textContent = "";
    fallback.hidden = true;
    fallback.textContent = "";
    if (target) {
      var sel = selectorFor(target);
      where.innerHTML = "On <code></code>";
      where.querySelector("code").textContent = target.tagName.toLowerCase() + " · " + sel;
    } else {
      where.textContent = "About this page, not one element.";
    }
    panel.hidden = false;
    note.focus();
  }

  function closePanel() {
    panel.hidden = true;
    target = null;
  }

  function turnOff() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (err) { /* ignore */ }
    setPicking(false);
    closePanel();
    root.remove();
    document.removeEventListener("mouseover", onOver, true);
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("keydown", onKey, true);
    window.removeEventListener("scroll", onReflow, true);
    window.removeEventListener("resize", onReflow);
  }

  function pagePath() {
    return window.location.pathname + window.location.hash;
  }

  function buildBody(noteText, trimmed) {
    var lines = [
      "## Site feedback",
      "",
      "- **Note:** " + noteText + (trimmed ? " (trimmed to fit the link)" : ""),
      "- **Category:** " + (category.value || "general"),
      "- **Page:** " + pagePath(),
      "- **Scope:** " + (target ? "element" : "page")
    ];
    if (target) {
      lines.push("- **Selector:** `" + selectorFor(target) + "`");
      lines.push("- **Element:** `" + target.tagName.toLowerCase() + "`");
      lines.push("- **Text:** " + (snippet(target) || "(no visible text)"));
    }
    lines.push("- **Viewport:** " + window.innerWidth + "×" + window.innerHeight);
    lines.push("- **When:** " + new Date().toISOString());
    lines.push("");
    lines.push("Edit the live site to match this note.");
    return lines.join("\n");
  }

  function issueUrl(noteText) {
    var pageName = pagePath().split("/").filter(Boolean).pop() || "home";
    var title = ("Site feedback" + (category.value ? " (" + category.value + ")" : "") + ": " + pageName).slice(0, 80);
    var text = noteText;
    var trimmed = false;
    var url = "";
    while (text.length >= 0) {
      var body = buildBody(text, trimmed);
      url = REPO + "/issues/new?title=" + encodeURIComponent(title) +
        "&body=" + encodeURIComponent(body) +
        "&labels=" + encodeURIComponent("site-feedback");
      if (url.length <= MAX_URL || text.length < 24) return url;
      trimmed = true;
      text = text.slice(0, Math.max(24, Math.floor(text.length * 0.65))).trim();
    }
    return url;
  }

  function onOver(event) {
    if (!picking) return;
    var el = event.target;
    if (!el || el.nodeType !== 1 || isChrome(el) || el === document.body || el === document.documentElement) {
      placeBox(null);
      return;
    }
    placeBox(el);
  }

  function onClick(event) {
    if (!picking || isChrome(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    var el = event.target;
    if (!el || el === document.body || el === document.documentElement) return;
    openPanel(el);
  }

  function onKey(event) {
    if (event.key !== "Escape") return;
    if (!panel.hidden) {
      closePanel();
      event.preventDefault();
      return;
    }
    if (picking) {
      setPicking(false);
      event.preventDefault();
    }
    off.removeAttribute("data-confirm");
    off.setAttribute("aria-label", "Turn off feedback mode");
    off.textContent = "×";
  }

  function onReflow() {
    if (picking && !box.hidden) {
      var highlighted = document.elementFromPoint(
        box.getBoundingClientRect().left + 4,
        box.getBoundingClientRect().top + 4
      );
      if (highlighted && !isChrome(highlighted)) placeBox(highlighted);
    }
  }

  launch.addEventListener("click", function () {
    off.removeAttribute("data-confirm");
    off.setAttribute("aria-label", "Turn off feedback mode");
    off.textContent = "×";
    setPicking(!picking);
  });

  root.querySelector(".fb-page").addEventListener("click", function () {
    openPanel(null);
  });

  root.querySelector(".fb-cancel-pick").addEventListener("click", function () {
    setPicking(false);
  });

  root.querySelector(".fb-secondary").addEventListener("click", function () {
    closePanel();
  });

  root.querySelector(".fb-primary").addEventListener("click", function () {
    var text = note.value.trim();
    if (!text) {
      error.textContent = "Write what should change.";
      note.focus();
      return;
    }
    error.textContent = "";
    var url = issueUrl(text);
    var opened = window.open(url, "_blank", "noopener,noreferrer");
    if (!opened) {
      fallback.hidden = false;
      fallback.innerHTML = "";
      var link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Open the GitHub issue";
      fallback.appendChild(document.createTextNode("The browser blocked the new tab. "));
      fallback.appendChild(link);
      fallback.appendChild(document.createTextNode("."));
    }
  });

  off.addEventListener("click", function () {
    if (off.getAttribute("data-confirm") === "true") {
      turnOff();
      return;
    }
    off.setAttribute("data-confirm", "true");
    off.textContent = "Off?";
    off.setAttribute("aria-label", "Confirm turning off feedback mode");
  });

  document.addEventListener("mouseover", onOver, true);
  document.addEventListener("click", onClick, true);
  document.addEventListener("keydown", onKey, true);
  window.addEventListener("scroll", onReflow, true);
  window.addEventListener("resize", onReflow);
})();
