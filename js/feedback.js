(function () {
  var STORAGE_KEY = "bsi-feedback";
  var KEY_STORAGE = "bsi-feedback-key";
  var MAX_URL = 1900;
  var REPO = "https://github.com/Bgjackso/BlacksuitIndustries-website";
  var WEBHOOK = "https://api2.cursor.sh/automations/webhook/1c69f420-cb0b-57ec-9dc8-3d7848169593";

  var justPaired = false;
  var hashKey = "";
  try {
    hashKey = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("feedback-key") || "";
  } catch (err) { hashKey = ""; }
  if (hashKey) {
    justPaired = true;
    try {
      localStorage.setItem(KEY_STORAGE, hashKey);
      localStorage.setItem(STORAGE_KEY, "1");
    } catch (err) { /* private mode */ }
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }

  var params = new URLSearchParams(window.location.search);
  var flag = params.get("feedback");
  if (!justPaired && flag === "0") {
    try { localStorage.removeItem(STORAGE_KEY); } catch (err) { /* private mode */ }
  } else if (flag === "1") {
    try { localStorage.setItem(STORAGE_KEY, "1"); } catch (err) { /* private mode */ }
  }
  if (flag === "0" || flag === "1") {
    params.delete("feedback");
    var cleaned = window.location.pathname + (params.toString() ? "?" + params.toString() : "");
    history.replaceState(null, "", cleaned);
  }

  var enabled = false;
  try { enabled = localStorage.getItem(STORAGE_KEY) === "1"; } catch (err) { enabled = flag === "1"; }
  if (!enabled) return;

  var strokes = [];
  var drawing = null;
  var mode = "idle";

  var root = document.createElement("div");
  root.className = "fb-root";
  root.innerHTML =
    '<canvas class="fb-canvas" hidden></canvas>' +
    '<div class="fb-dock">' +
      '<div class="fb-tools" hidden>' +
        '<button type="button" class="fb-draw" aria-pressed="true">Draw</button>' +
        '<button type="button" class="fb-scroll" aria-pressed="false">Scroll</button>' +
        '<button type="button" class="fb-undo" disabled>Undo</button>' +
        '<button type="button" class="fb-clear" disabled>Clear</button>' +
        '<span class="fb-count"></span>' +
        '<button type="button" class="fb-done">Write note</button>' +
      "</div>" +
      '<div class="fb-bar">' +
        '<button type="button" class="fb-launch">Mark the page</button>' +
        '<button type="button" class="fb-off" aria-label="Turn off feedback mode">×</button>' +
      "</div>" +
    "</div>" +
    '<div class="fb-panel" hidden role="dialog" aria-modal="false" aria-labelledby="fb-title">' +
      '<form class="fb-form">' +
        '<h2 id="fb-title">What should change?</h2>' +
        '<p class="fb-where"></p>' +
        '<label class="fb-field"><span>Category</span>' +
          '<select class="fb-category">' +
            '<option value="">General</option>' +
            '<option value="text">Text</option>' +
            '<option value="design">Design</option>' +
            '<option value="image">Image</option>' +
            '<option value="layout">Layout</option>' +
            '<option value="bug">Bug</option>' +
          "</select>" +
        "</label>" +
        '<label class="fb-field"><span>Note</span>' +
          '<textarea class="fb-note" maxlength="800" placeholder="Say what to change, in plain language."></textarea>' +
        "</label>" +
        '<div class="fb-key" hidden>' +
          '<label class="fb-field"><span>Feedback key</span>' +
            '<input class="fb-key-input" type="password" autocomplete="off" spellcheck="false" placeholder="Paste your feedback key">' +
          "</label>" +
          '<p class="fb-key-help">This stays in this browser only. It is not saved in the website.</p>' +
        "</div>" +
        '<p class="fb-error" role="alert"></p>' +
        '<div class="fb-actions">' +
          '<button type="submit" class="fb-primary">Send to my assistant</button>' +
          '<button type="button" class="fb-secondary">Back to drawing</button>' +
        "</div>" +
        '<p class="fb-key-row"><button type="button" class="fb-forget" hidden>Forget key</button></p>' +
        '<p class="fb-github-row"><a class="fb-github" href="#">Or open a GitHub issue instead</a></p>' +
      "</form>" +
      '<div class="fb-after" hidden>' +
        '<p class="fb-after-text"></p>' +
        '<div class="fb-actions">' +
          '<button type="button" class="fb-another">Start another note</button>' +
        "</div>" +
      "</div>" +
    "</div>";
  document.body.appendChild(root);

  var canvas = root.querySelector(".fb-canvas");
  var ctx = canvas.getContext("2d");
  var tools = root.querySelector(".fb-tools");
  var bar = root.querySelector(".fb-bar");
  var drawBtn = root.querySelector(".fb-draw");
  var scrollBtn = root.querySelector(".fb-scroll");
  var undoBtn = root.querySelector(".fb-undo");
  var clearBtn = root.querySelector(".fb-clear");
  var countEl = root.querySelector(".fb-count");
  var panel = root.querySelector(".fb-panel");
  var form = root.querySelector(".fb-form");
  var where = root.querySelector(".fb-where");
  var note = root.querySelector(".fb-note");
  var category = root.querySelector(".fb-category");
  var error = root.querySelector(".fb-error");
  var after = root.querySelector(".fb-after");
  var afterText = root.querySelector(".fb-after-text");
  var keyBox = root.querySelector(".fb-key");
  var keyInput = root.querySelector(".fb-key-input");
  var forgetBtn = root.querySelector(".fb-forget");
  var off = root.querySelector(".fb-off");

  function storedKey() {
    try { return localStorage.getItem(KEY_STORAGE) || ""; } catch (err) { return ""; }
  }

  function forgetKey() {
    try { localStorage.removeItem(KEY_STORAGE); } catch (err) { /* ignore */ }
    keyInput.value = "";
    syncKeyUi();
  }

  function syncKeyUi() {
    var has = !!storedKey();
    keyBox.hidden = has;
    forgetBtn.hidden = !has;
  }

  function resize() {
    var dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    redraw();
  }

  function redraw() {
    var dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#f8b800";
    ctx.fillStyle = "#f8b800";
    ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
    ctx.shadowBlur = 2;
    strokes.forEach(function (stroke) {
      var pts = stroke.points;
      if (!pts.length) return;
      ctx.beginPath();
      pts.forEach(function (p, i) {
        var x = p.x - window.scrollX;
        var y = p.y - window.scrollY;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      if (pts.length === 1) {
        ctx.beginPath();
        ctx.arc(pts[0].x - window.scrollX, pts[0].y - window.scrollY, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.shadowBlur = 0;
  }

  function updateCount() {
    var n = strokes.length;
    countEl.textContent = n ? n + (n === 1 ? " mark" : " marks") : "No marks";
    undoBtn.disabled = n === 0;
    clearBtn.disabled = n === 0;
  }

  function setMode(next) {
    mode = next;
    var active = next === "draw" || next === "scroll";
    tools.hidden = !active;
    bar.hidden = active;
    canvas.hidden = !active && strokes.length === 0;
    canvas.classList.toggle("is-draw", next === "draw");
    drawBtn.setAttribute("aria-pressed", next === "draw" ? "true" : "false");
    scrollBtn.setAttribute("aria-pressed", next === "scroll" ? "true" : "false");
    if (active) resize();
    updateCount();
  }

  function toPage(event) {
    return { x: event.clientX + window.scrollX, y: event.clientY + window.scrollY };
  }

  function bbox(stroke) {
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    stroke.points.forEach(function (p) {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    });
    if (!isFinite(minX)) return { x: 0, y: 0, w: 0, h: 0 };
    if (maxX - minX < 12) { maxX += 6; minX -= 6; }
    if (maxY - minY < 12) { maxY += 6; minY -= 6; }
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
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
      if (!parent) { parts.unshift(tag); break; }
      var same = [];
      for (var i = 0; i < parent.children.length; i++) {
        if (parent.children[i].tagName === node.tagName) same.push(parent.children[i]);
      }
      var nth = same.indexOf(node) + 1;
      parts.unshift(same.length > 1 ? tag + ":nth-of-type(" + nth + ")" : tag);
      if (parent === document.body) { parts.unshift("body"); break; }
      node = parent;
    }
    return parts.join(" > ");
  }

  function snippet(el) {
    var text = el.innerText || el.getAttribute("alt") || el.getAttribute("aria-label") || "";
    text = String(text).replace(/\s+/g, " ").trim();
    if (text.length > 100) text = text.slice(0, 99).trim() + "…";
    return text;
  }

  function tooBig(el) {
    var rect = el.getBoundingClientRect();
    return rect.width * rect.height > window.innerWidth * window.innerHeight * 0.65;
  }

  function elementsIn(stroke) {
    var box = bbox(stroke);
    var previousCanvas = canvas.style.pointerEvents;
    var previousDock = root.querySelector(".fb-dock").style.pointerEvents;
    canvas.style.pointerEvents = "none";
    root.querySelector(".fb-dock").style.pointerEvents = "none";
    panel.style.pointerEvents = "none";
    var seen = [];
    function consider(el) {
      if (!el || el.nodeType !== 1) return;
      if (el === canvas || root.contains(el)) return;
      if (el === document.body || el === document.documentElement) return;
      if (tooBig(el)) return;
      if (seen.indexOf(el) !== -1) return;
      var text = snippet(el);
      var tag = el.tagName.toLowerCase();
      if (!text && tag !== "img" && tag !== "svg") return;
      seen.push(el);
    }
    function hit(pageX, pageY) {
      var x = pageX - window.scrollX;
      var y = pageY - window.scrollY;
      if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) return;
      consider(document.elementFromPoint(x, y));
    }
    var pts = stroke.points;
    var step = Math.max(1, Math.floor(pts.length / 20));
    for (var i = 0; i < pts.length; i += step) hit(pts[i].x, pts[i].y);
    hit(pts[pts.length - 1].x, pts[pts.length - 1].y);
    var left = Math.max(window.scrollX, box.x);
    var top = Math.max(window.scrollY, box.y);
    var right = Math.min(window.scrollX + window.innerWidth, box.x + box.w);
    var bottom = Math.min(window.scrollY + window.innerHeight, box.y + box.h);
    var cols = 4;
    var rows = 4;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        hit(left + ((c + 0.5) / cols) * (right - left), top + ((r + 0.5) / rows) * (bottom - top));
      }
    }
    canvas.style.pointerEvents = previousCanvas;
    root.querySelector(".fb-dock").style.pointerEvents = previousDock;
    panel.style.pointerEvents = "";
    seen.sort(function (a, b) {
      var ra = a.getBoundingClientRect();
      var rb = b.getBoundingClientRect();
      return ra.width * ra.height - rb.width * rb.height;
    });
    var kept = [];
    seen.forEach(function (el) {
      if (kept.some(function (item) { return el.contains(item); })) return;
      kept = kept.filter(function (item) { return !item.contains(el); });
      kept.push(el);
    });
    return kept.slice(0, 6).map(function (el) {
      return { selector: selectorFor(el), text: snippet(el), tag: el.tagName.toLowerCase() };
    });
  }

  function onScreen(box) {
    var left = window.scrollX;
    var top = window.scrollY;
    var right = left + window.innerWidth;
    var bottom = top + window.innerHeight;
    return box.x < right && box.x + box.w > left && box.y < bottom && box.y + box.h > top;
  }

  function describeMarks() {
    return strokes.map(function (stroke, index) {
      var box = bbox(stroke);
      var items = elementsIn(stroke);
      var lines = [
        "### Mark " + (index + 1),
        "- Box (page px): x=" + Math.round(box.x) + ", y=" + Math.round(box.y) +
          ", w=" + Math.round(box.w) + ", h=" + Math.round(box.h) +
          (onScreen(box) ? "" : " (outside the current screen)")
      ];
      if (!items.length) lines.push("- Elements: none identified inside this mark");
      items.forEach(function (item) {
        lines.push("- `" + item.tag + "` `" + item.selector + "`" + (item.text ? ' "' + item.text.replace(/"/g, "'") + '"' : ""));
      });
      return lines.join("\n");
    }).join("\n\n");
  }

  function buildBody(noteText, trimmed, hasPicture, dropped) {
    var lines = ["## Site feedback", ""];
    if (strokes.length && hasPicture) {
      lines.push("Paste the screenshot into this issue. It downloaded as blacksuit-feedback.png. If Copy picture worked, click in this box and paste.");
      lines.push("");
    }
    lines.push("- **Note:** " + noteText + (trimmed ? " (trimmed to fit the link)" : ""));
    if (dropped) lines.push("- **Marks omitted:** some marks were left out of this text so the link would stay short. The picture still has every mark.");
    lines.push("- **Category:** " + (category.value || "general"));
    lines.push("- **Page:** " + window.location.pathname + window.location.hash);
    lines.push("- **Viewport:** " + window.innerWidth + "×" + window.innerHeight);
    lines.push("- **Scroll:** " + Math.round(window.scrollX) + ", " + Math.round(window.scrollY));
    lines.push("- **When:** " + new Date().toISOString());
    if (!strokes.length) {
      lines.push("- **Scope:** page");
      lines.push("- **Marks:** none");
    } else {
      lines.push("- **Marks:** " + strokes.length);
      lines.push("");
      lines.push(describeMarks());
    }
    lines.push("");
    lines.push("Edit the live site to match this note and the circled areas.");
    return lines.join("\n");
  }

  function issueUrl(noteText, hasPicture) {
    var pageName = (window.location.pathname.split("/").filter(Boolean).pop()) || "home";
    var title = ("Site feedback" + (category.value ? " (" + category.value + ")" : "") + ": " + pageName).slice(0, 80);
    var text = noteText;
    var trimmed = false;
    var dropped = false;
    var url = "";
    var marks = strokes.slice();
    while (true) {
      url = REPO + "/issues/new?title=" + encodeURIComponent(title) +
        "&body=" + encodeURIComponent(buildBody(text, trimmed, hasPicture, dropped)) +
        "&labels=" + encodeURIComponent("site-feedback");
      if (url.length <= MAX_URL) {
        strokes = marks;
        return url;
      }
      if (strokes.length > 1) {
        strokes.pop();
        dropped = true;
        continue;
      }
      if (text.length > 40) {
        text = text.slice(0, Math.floor(text.length * 0.7)).trim();
        trimmed = true;
        continue;
      }
      strokes = marks;
      return url;
    }
  }

  function loadLibrary() {
    if (window.html2canvas) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = "js/html2canvas.min.js";
      script.onload = function () { resolve(); };
      script.onerror = function () { reject(new Error("library")); };
      document.head.appendChild(script);
    });
  }

  function paintMarks(surface) {
    var scale = surface.width / window.innerWidth;
    var pen = surface.getContext("2d");
    pen.lineWidth = 4 * scale;
    pen.lineCap = "round";
    pen.lineJoin = "round";
    pen.strokeStyle = "#f8b800";
    pen.fillStyle = "#f8b800";
    strokes.forEach(function (stroke) {
      var pts = stroke.points;
      if (!pts.length) return;
      pen.beginPath();
      var any = false;
      pts.forEach(function (p) {
        var x = (p.x - window.scrollX) * scale;
        var y = (p.y - window.scrollY) * scale;
        if (x < -20 || y < -20 || x > surface.width + 20 || y > surface.height + 20) {
          if (any) pen.stroke();
          pen.beginPath();
          any = false;
          return;
        }
        if (!any) pen.moveTo(x, y);
        else pen.lineTo(x, y);
        any = true;
      });
      if (any) pen.stroke();
    });
  }

  function jpegDataUrl(surface) {
    var maxWidth = 1000;
    var width = surface.width;
    var height = surface.height;
    var scale = width > maxWidth ? maxWidth / width : 1;
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));
    var quality = 0.6;
    var out = document.createElement("canvas");
    function render() {
      out.width = width;
      out.height = height;
      out.getContext("2d").drawImage(surface, 0, 0, width, height);
      return out.toDataURL("image/jpeg", quality);
    }
    var url = render();
    var guard = 0;
    while (url.length > 250 * 1024 && guard < 8) {
      guard += 1;
      if (quality > 0.35) quality = Math.round((quality - 0.1) * 10) / 10;
      else {
        width = Math.max(480, Math.round(width * 0.75));
        height = Math.max(1, Math.round(height * 0.75));
      }
      url = render();
    }
    return url.length > 250 * 1024 ? "" : url;
  }

  function takePicture() {
    if (!strokes.length) return Promise.resolve("");
    return loadLibrary().then(function () {
      return window.html2canvas(document.body, {
        backgroundColor: "#07080a",
        scale: 1,
        useCORS: true,
        logging: false,
        x: window.scrollX,
        y: window.scrollY,
        width: window.innerWidth,
        height: window.innerHeight,
        windowWidth: window.innerWidth,
        windowHeight: window.innerHeight,
        scrollX: -window.scrollX,
        scrollY: -window.scrollY,
        ignoreElements: function (el) { return el === root || root.contains(el); }
      });
    }).then(function (surface) {
      paintMarks(surface);
      return jpegDataUrl(surface);
    }).catch(function () { return ""; });
  }

  function showAfter(message) {
    form.hidden = true;
    after.hidden = false;
    afterText.textContent = message;
  }

  function markRecords() {
    return strokes.map(function (stroke) {
      var box = bbox(stroke);
      return {
        bbox: {
          x: Math.round(box.x),
          y: Math.round(box.y),
          w: Math.round(box.w),
          h: Math.round(box.h)
        },
        elements: elementsIn(stroke).map(function (item) {
          return { selector: item.selector, tag: item.tag, text: item.text };
        })
      };
    });
  }

  function payload(noteText, marks, screenshot) {
    var body = {
      source: "blacksuit-site-feedback",
      note: noteText,
      category: category.value || "general",
      page: {
        path: window.location.pathname + window.location.hash,
        url: window.location.href
      },
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight,
        scrollX: Math.round(window.scrollX),
        scrollY: Math.round(window.scrollY)
      },
      timestamp: new Date().toISOString(),
      marks: marks
    };
    if (screenshot) body.screenshot = screenshot;
    return body;
  }

  function postNote(body, key) {
    return fetch(WEBHOOK, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + key
      },
      body: JSON.stringify(body)
    });
  }

  canvas.addEventListener("pointerdown", function (event) {
    if (mode !== "draw") return;
    canvas.setPointerCapture(event.pointerId);
    drawing = { points: [toPage(event)] };
    strokes.push(drawing);
    event.preventDefault();
  });

  canvas.addEventListener("pointermove", function (event) {
    if (!drawing || mode !== "draw") return;
    var point = toPage(event);
    var last = drawing.points[drawing.points.length - 1];
    if (Math.abs(point.x - last.x) + Math.abs(point.y - last.y) < 1.5) return;
    drawing.points.push(point);
    redraw();
    event.preventDefault();
  });

  function endStroke() {
    if (!drawing) return;
    if (drawing.points.length === 1) redraw();
    drawing = null;
    updateCount();
  }

  canvas.addEventListener("pointerup", endStroke);
  canvas.addEventListener("pointercancel", endStroke);

  root.querySelector(".fb-launch").addEventListener("click", function () {
    off.removeAttribute("data-confirm");
    off.textContent = "×";
    setMode("draw");
  });

  drawBtn.addEventListener("click", function () { setMode("draw"); });
  scrollBtn.addEventListener("click", function () { setMode("scroll"); });

  undoBtn.addEventListener("click", function () {
    strokes.pop();
    redraw();
    updateCount();
  });

  clearBtn.addEventListener("click", function () {
    strokes = [];
    redraw();
    updateCount();
  });

  root.querySelector(".fb-done").addEventListener("click", function () {
    error.textContent = "";
    form.hidden = false;
    after.hidden = true;
    syncKeyUi();
    if (!strokes.length) {
      where.textContent = "No circles yet. This note will be about the whole page. Draw first if you want to point at something.";
    } else {
      where.textContent = strokes.length === 1
        ? "1 mark will be included, with the text inside it."
        : strokes.length + " marks will be included, with the text inside each one.";
    }
    panel.hidden = false;
    setMode("scroll");
    note.focus();
  });

  root.querySelector(".fb-secondary").addEventListener("click", function () {
    panel.hidden = true;
    setMode("draw");
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var text = note.value.trim();
    if (!text) {
      error.textContent = "Write what should change.";
      note.focus();
      return;
    }
    if (!storedKey()) {
      var typed = keyInput.value.trim();
      if (!typed) {
        keyBox.hidden = false;
        error.textContent = "Paste your feedback key, then send.";
        keyInput.focus();
        return;
      }
      try { localStorage.setItem(KEY_STORAGE, typed); } catch (err) { /* ignore */ }
      keyInput.value = "";
      syncKeyUi();
    }
    var key = storedKey();
    if (!key) {
      error.textContent = "Paste your feedback key, then send.";
      keyBox.hidden = false;
      return;
    }
    error.textContent = "";
    var button = form.querySelector(".fb-primary");
    button.disabled = true;
    button.textContent = strokes.length ? "Preparing picture…" : "Sending…";
    var saved = strokes.slice();
    takePicture().then(function (screenshot) {
      button.textContent = "Sending…";
      var marks = markRecords();
      strokes = saved;
      var body = payload(text, marks, screenshot);
      var droppedPicture = strokes.length > 0 && !screenshot;
      return postNote(body, key).then(function (res) {
        if ((res.status === 413) && body.screenshot) {
          delete body.screenshot;
          droppedPicture = true;
          return postNote(body, key);
        }
        return res;
      }).then(function (res) {
        if (res.status === 401 || res.status === 403) {
          forgetKey();
          error.textContent = "That key didn't work. Paste it again, then send.";
          keyBox.hidden = false;
          keyInput.focus();
          return;
        }
        if (!res.ok) {
          error.textContent = "It didn't send. Try again in a moment.";
          return;
        }
        showAfter(droppedPicture
          ? "Sent! Your assistant got it. The picture was too big, so only the note and marks were sent."
          : "Sent! Your assistant got it.");
      });
    }).catch(function () {
      strokes = saved;
      error.textContent = "It didn't send. Check your connection and try again.";
    }).then(function () {
      button.disabled = false;
      button.textContent = "Send to my assistant";
    });
  });

  forgetBtn.addEventListener("click", function () {
    forgetKey();
    error.textContent = "The saved key was forgotten. Paste it again before the next send.";
  });

  root.querySelector(".fb-github").addEventListener("click", function (event) {
    event.preventDefault();
    var text = note.value.trim() || "(no note yet)";
    window.open(issueUrl(text, false), "_blank", "noopener,noreferrer");
  });

  root.querySelector(".fb-another").addEventListener("click", function () {
    strokes = [];
    note.value = "";
    category.value = "";
    error.textContent = "";
    panel.hidden = true;
    redraw();
    setMode("draw");
  });

  off.addEventListener("click", function () {
    if (off.getAttribute("data-confirm") === "true") {
      try { localStorage.removeItem(STORAGE_KEY); } catch (err) { /* ignore */ }
      root.remove();
      return;
    }
    off.setAttribute("data-confirm", "true");
    off.textContent = "Off?";
    off.setAttribute("aria-label", "Confirm turning off feedback mode");
  });

  window.addEventListener("resize", function () { if (!canvas.hidden) resize(); });
  window.addEventListener("scroll", function () { if (!canvas.hidden) redraw(); }, true);

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (!panel.hidden) {
      panel.hidden = true;
      setMode(strokes.length ? "draw" : "idle");
      event.preventDefault();
      return;
    }
    if (mode === "draw" || mode === "scroll") {
      setMode("idle");
      event.preventDefault();
    }
  });

  setMode("idle");
  if (!strokes.length) canvas.hidden = true;
})();
