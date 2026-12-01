(function () {
  var content = window.ADVENT;
  var doorsEl = document.getElementById("doors");
  var banner = document.getElementById("banner");
  var toastEl = document.getElementById("toast");
  var dialog = document.getElementById("lightbox");
  var kicker = document.getElementById("lb-kicker");
  var body = document.getElementById("lb-body");
  var closeBtn = document.getElementById("lb-close");
  var soundBtn = document.getElementById("sound");
  var resetBtn = document.getElementById("reset");

  if (!content || !Array.isArray(content.days)) {
    doorsEl.textContent = "The calendar could not read content.js.";
    return;
  }

  var YEAR = content.year;
  var params = new URLSearchParams(location.search);
  var previewAll = params.get("preview") === "1";
  var simulated = null;
  if (params.has("day") && params.get("day") !== "") {
    var parsed = Number(params.get("day"));
    if (Number.isFinite(parsed)) simulated = Math.max(0, Math.min(31, Math.floor(parsed)));
  }
  var override = previewAll || simulated !== null;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SWING_MS = 1000;
  var COOKIE = "birch_advent";
  var STORE = "birch_advent";
  var SOUND_KEY = "birch_advent_sound";
  var MAX_AGE = 60 * 24 * 60 * 60;
  var views = new Map();
  var opened = new Set();
  var modalTimer = 0;
  var toastTimer = 0;
  var resetArmedUntil = 0;
  var lastTrigger = null;
  var audioCtx = null;
  var denyTimers = new WeakMap();

  function versioned(src) {
    if (!src || /^(https?:|data:|blob:)/i.test(src)) return src;
    var version = window.ADVENT_VERSION || "1";
    return src + (src.indexOf("?") === -1 ? "?" : "&") + "v=" + encodeURIComponent(version);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function realDecemberDay() {
    var now = new Date();
    if (now.getFullYear() > YEAR) return 32;
    if (now.getFullYear() < YEAR) return 0;
    if (now.getMonth() !== 11) return 0;
    return now.getDate();
  }

  function effectiveDay() {
    if (simulated !== null) return simulated;
    return realDecemberDay();
  }

  function isUnlocked(dayNumber) {
    if (previewAll) return true;
    return dayNumber <= effectiveDay();
  }

  function parsePayload(raw) {
    if (!raw) return null;
    try {
      var data = JSON.parse(raw);
      if (!data || data.y !== YEAR || !Array.isArray(data.d)) return null;
      return data.d.filter(function (n) { return Number.isInteger(n); });
    } catch (err) {
      return null;
    }
  }

  function readCookie() {
    var prefix = COOKIE + "=";
    var parts = document.cookie ? document.cookie.split("; ") : [];
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].indexOf(prefix) === 0) return decodeURIComponent(parts[i].slice(prefix.length));
    }
    return null;
  }

  function readStore() {
    try { return localStorage.getItem(STORE); } catch (err) { return null; }
  }

  // Progress is only the season year and the opened day numbers.
  // Titles, text, captions, and asset paths always come from content.js.
  function serialize(days) {
    var unique = Array.from(new Set(days)).filter(function (n) {
      return Number.isInteger(n) && n >= 1 && n <= 31;
    }).sort(function (a, b) { return a - b; });
    return JSON.stringify({ y: YEAR, d: unique });
  }

  function writeProgress(days) {
    var payload = serialize(days);
    var secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = COOKIE + "=" + encodeURIComponent(payload) + "; Max-Age=" + MAX_AGE + "; Path=/; SameSite=Lax" + secure;
    try { localStorage.setItem(STORE, payload); } catch (err) {}
  }

  function clearProgress() {
    var secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = COOKIE + "=; Max-Age=0; Path=/; SameSite=Lax" + secure;
    try { localStorage.removeItem(STORE); } catch (err) {}
  }

  function loadOpened() {
    var fromCookie = parsePayload(readCookie());
    var fromStore = parsePayload(readStore());
    var days = new Set([].concat(fromCookie || [], fromStore || []));
    if (!override && (fromCookie || fromStore)) {
      var merged = serialize(Array.from(days));
      if (readCookie() !== merged || readStore() !== merged) writeProgress(Array.from(days));
    }
    return days;
  }

  function describe(day, state) {
    if (state === "locked") return "December " + day.day + ", locked until December " + day.day;
    if (state === "open") {
      var name = day.title ? ", " + day.title : "";
      return "December " + day.day + name + ", opened. Show again";
    }
    return "December " + day.day + ", open this door";
  }

  function stateFor(day) {
    if (opened.has(day.day)) return "open";
    if (!isUnlocked(day.day)) return "locked";
    return "closed";
  }

  function refresh(day) {
    var view = views.get(day.day);
    if (!view) return;
    var state = stateFor(day);
    view.slot.classList.toggle("is-open", state === "open");
    view.button.setAttribute("aria-label", describe(day, state));
  }

  function toast(message) {
    toastEl.textContent = "";
    toastEl.textContent = message;
    toastEl.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-shown");
      toastEl.textContent = "";
    }, 3400);
  }

  function lockedMessage(dayNumber) {
    if (effectiveDay() <= 0) return "Not yet. These doors open in December " + YEAR + ".";
    return "Not yet — this one waits until December " + dayNumber + ".";
  }

  function soundOn() {
    try { return localStorage.getItem(SOUND_KEY) === "on"; } catch (err) { return false; }
  }

  function paintSound() {
    var on = soundOn();
    soundBtn.setAttribute("aria-pressed", on ? "true" : "false");
    soundBtn.textContent = on ? "Sound is on" : "Sound is off";
  }

  function chime() {
    if (!soundOn()) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      audioCtx = audioCtx || new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var now = audioCtx.currentTime;
      [523.25, 659.25, 783.99].forEach(function (freq, i) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        var t = now + i * 0.09;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.05, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.6);
      });
    } catch (err) {}
  }

  function extractYouTubeId(value) {
    if (!value) return "";
    var raw = String(value).trim();
    if (/^[\w-]{11}$/.test(raw)) return raw;
    try {
      var url = new URL(raw);
      var host = url.hostname.replace(/^www\./, "");
      var parts = url.pathname.split("/").filter(Boolean);
      if (host === "youtu.be" && parts[0] && /^[\w-]{11}$/.test(parts[0])) return parts[0];
      if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
        if (parts[0] === "shorts" && parts[1] && /^[\w-]{11}$/.test(parts[1])) return parts[1];
        if (parts[0] === "embed" && parts[1] && /^[\w-]{11}$/.test(parts[1])) return parts[1];
        var v = url.searchParams.get("v") || "";
        if (/^[\w-]{11}$/.test(v)) return v;
      }
    } catch (err) {}
    var match = raw.match(/(?:shorts\/|embed\/|youtu\.be\/|[?&]v=)([\w-]{11})/);
    return match ? match[1] : "";
  }

  function youtubeId(day) {
    return extractYouTubeId(day.url || day.id || "");
  }

  function watchUrl(day, id) {
    var raw = String(day.url || "");
    if (raw.indexOf("/shorts/") !== -1) return "https://www.youtube.com/shorts/" + id;
    return "https://www.youtube.com/watch?v=" + id;
  }

  function picture(day, className) {
    var img = el("img", className || "hero-img");
    img.src = versioned(day.src);
    img.alt = day.alt || "";
    img.addEventListener("error", function () {
      img.replaceWith(el("p", "missing", "This picture is missing. Check its path in content.js."));
    });
    return img;
  }

  function heading(text, className, hidden) {
    var h = el("h2", className || "modal-title", text);
    h.id = "lb-title";
    if (hidden) h.classList.add("visually-hidden");
    return h;
  }

  function externalLink(day) {
    var link = el("a", "play-link");
    link.href = day.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.append(el("span", "play-label", day.linkLabel || "Open link"));
    link.append(el("small", null, "Opens in a new tab"));
    return link;
  }

  function youtubeBlock(day, id) {
    var wrap = el("div", "yt");
    var frame = el("div", "yt-frame");
    if (!id) {
      var soon = el("div", "yt-soon");
      soon.setAttribute("aria-hidden", "true");
      soon.append(el("span", "yt-mini-play"));
      frame.append(soon);
      wrap.append(frame);
      if (day.caption) wrap.append(el("p", "modal-caption", day.caption));
      return wrap;
    }
    var play = el("button", "yt-play");
    play.type = "button";
    play.append(el("span", "yt-triangle"));
    play.append(el("span", "yt-play-label", "Play short"));
    play.addEventListener("click", function () {
      var iframe = document.createElement("iframe");
      iframe.className = "yt-iframe";
      iframe.src = "https://www.youtube-nocookie.com/embed/" + id + "?rel=0";
      iframe.title = day.caption || ("YouTube video for December " + day.day);
      iframe.setAttribute("allow", "accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen");
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      frame.replaceChildren(iframe);
    });
    frame.append(play);
    wrap.append(frame);
    var link = el("a", "text-link", "Watch on YouTube");
    link.href = watchUrl(day, id);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    wrap.append(link);
    if (day.caption) wrap.append(el("p", "modal-caption", day.caption));
    return wrap;
  }

  function buildBody(day) {
    var frag = document.createDocumentFragment();
    if (day.presentation === "bird") {
      var bird = el("div", "bird-card");
      bird.append(heading(day.title || "Rare bird"));
      var ornament = el("div", "ornament");
      var cord = el("span", "ornament-cord");
      cord.setAttribute("aria-hidden", "true");
      var cap = el("span", "ornament-cap");
      cap.setAttribute("aria-hidden", "true");
      ornament.append(cord);
      ornament.append(cap);
      var frame = el("div", "ornament-frame");
      if (day.src) frame.append(picture(day, "ornament-photo"));
      ornament.append(frame);
      bird.append(ornament);
      bird.append(el("p", "festive bird-line", day.text || "post your birds"));
      frag.append(bird);
      return frag;
    }
    if (day.presentation === "tag") {
      var tag = el("div", "tag");
      tag.append(el("div", "tag-string"));
      tag.append(el("div", "tag-hole"));
      tag.append(el("p", "eyebrow", day.title || ("December " + day.day)));
      tag.append(heading(day.text || "", "tag-question"));
      if (day.caption) tag.append(el("p", "modal-caption", day.caption));
      frag.append(tag);
      return frag;
    }
    if (day.presentation === "wheel") {
      var layout = el("div", "wheel-layout");
      layout.append(heading(day.text || "Spin that wheel", "festive"));
      if (day.src) {
        var spin = el("div", "wheel-wrap");
        spin.setAttribute("aria-hidden", "true");
        spin.append(el("span", "wheel-pointer"));
        var wheel = el("img", "wheel-img wheel-spin");
        wheel.src = versioned(day.src);
        wheel.alt = "";
        spin.append(wheel);
        layout.append(spin);
      }
      frag.append(layout);
      return frag;
    }
    if (day.presentation === "gems") {
      if (day.src) frag.append(picture(day, "hero-img"));
      frag.append(heading(day.text || "Everything", "script"));
      if (day.caption) frag.append(el("p", "modal-caption", day.caption));
      return frag;
    }
    if (day.presentation === "born") {
      var born = el("div", "born");
      if (day.src) born.append(picture(day, "hero-img born-art"));
      var glow = el("div", "born-glow");
      var line = el("p", "born-words", day.text || "GOOD MORNING. HE IS BORN");
      line.id = "lb-title";
      glow.append(line);
      born.append(glow);
      frag.append(born);
      return frag;
    }
    if (day.presentation === "sun") {
      frag.append(heading(day.title || "Good morning", "modal-title", true));
      if (day.src) frag.append(picture(day, "hero-img"));
      if (day.caption) frag.append(el("p", "modal-caption", day.caption));
      return frag;
    }
    if (day.presentation === "lamp") {
      var lamp = el("div", "lamp-card");
      lamp.append(heading(day.title || "A short video"));
      if (day.src) lamp.append(picture(day, "lamp-art"));
      lamp.append(youtubeBlock(day, youtubeId(day)));
      frag.append(lamp);
      return frag;
    }
    if (day.type === "youtube") {
      var id = youtubeId(day);
      frag.append(heading(day.title || (id ? "A short video" : "Short coming soon")));
      frag.append(youtubeBlock(day, id));
      return frag;
    }
    if (day.type === "image" || day.type === "gif" || day.type === "mixed") {
      frag.append(heading(day.title || ("December " + day.day)));
      if (day.src) frag.append(picture(day, "hero-img"));
      if (day.text) frag.append(el("p", "modal-text", day.text));
      if (day.url) frag.append(externalLink(day));
      if (day.caption) frag.append(el("p", "modal-caption", day.caption));
      return frag;
    }
    frag.append(heading(day.title || day.text || ("December " + day.day)));
    if (day.title && day.text) frag.append(el("p", "modal-text", day.text));
    if (day.caption) frag.append(el("p", "modal-caption", day.caption));
    return frag;
  }

  function openModal(day, trigger) {
    lastTrigger = trigger;
    toastEl.classList.remove("is-shown");
    kicker.textContent = "December " + day.day;
    body.replaceChildren();
    body.append(buildBody(day));
    if (!dialog.open) dialog.showModal();
    closeBtn.focus();
  }

  function reveal(day, trigger) {
    clearTimeout(modalTimer);
    modalTimer = setTimeout(function () {
      openModal(day, trigger);
    }, reduceMotion ? 0 : SWING_MS);
  }

  function onDoor(day, button) {
    var slot = button.closest(".slot");
    if (!isUnlocked(day.day)) {
      clearTimeout(modalTimer);
      slot.classList.remove("wiggle");
      void slot.offsetWidth;
      slot.classList.add("wiggle", "denied");
      clearTimeout(denyTimers.get(slot));
      denyTimers.set(slot, setTimeout(function () {
        slot.classList.remove("wiggle", "denied");
      }, 2800));
      toast(lockedMessage(day.day));
      return;
    }
    if (!opened.has(day.day)) {
      opened.add(day.day);
      refresh(day);
      if (!override) writeProgress(Array.from(opened));
      chime();
      reveal(day, button);
      return;
    }
    clearTimeout(modalTimer);
    openModal(day, button);
  }

  function cavity(day) {
    var box = el("span", "cavity");
    box.setAttribute("aria-hidden", "true");
    if (day.presentation === "bird") {
      var stack = el("span", "cavity-stack");
      if (day.src) {
        var photo = el("img", "cavity-img ornament-mini");
        photo.src = versioned(day.src);
        photo.alt = "";
        stack.append(photo);
      }
      stack.append(el("span", "cavity-spin", day.text || "post your birds"));
      box.append(stack);
    } else if (day.presentation === "wheel") {
      var stack = el("span", "cavity-stack");
      if (day.src) {
        var wheel = el("img", "mini-wheel wheel-spin");
        wheel.src = versioned(day.src);
        wheel.alt = "";
        stack.append(wheel);
      }
      stack.append(el("span", "cavity-spin", day.text || "Spin that wheel"));
      box.append(stack);
    } else if (day.presentation === "born") {
      var bornStack = el("span", "cavity-stack");
      if (day.src) {
        var dawn = el("img", "cavity-img");
        dawn.src = versioned(day.src);
        dawn.alt = "";
        bornStack.append(dawn);
      }
      bornStack.append(el("span", "born-mini", day.text || "GOOD MORNING. HE IS BORN"));
      box.append(bornStack);
    } else if (day.presentation === "gems") {
      var gems = el("span", "cavity-stack");
      if (day.src) {
        var photo = el("img", "cavity-img");
        photo.src = versioned(day.src);
        photo.alt = "";
        gems.append(photo);
      }
      gems.append(el("span", "script-mini", day.text || "Everything"));
      box.append(gems);
    } else if (day.presentation === "tag" || (day.type === "text" && day.text)) {
      box.append(el("span", "cavity-copy", day.text || ""));
    } else if (day.presentation === "lamp") {
      if (day.src) {
        var lamp = el("img", "cavity-img");
        lamp.src = versioned(day.src);
        lamp.alt = "";
        box.append(lamp);
      }
    } else if (day.type === "youtube") {
      var mini = el("span", "yt-mini");
      mini.append(el("span", "yt-mini-play"));
      mini.append(el("span", "yt-mini-label", youtubeId(day) ? "Short" : "Soon"));
      box.append(mini);
    } else if (day.src) {
      var img = el("img", "cavity-img");
      img.src = versioned(day.src);
      img.alt = "";
      box.append(img);
    }
    box.append(el("span", "badge", String(day.day)));
    return box;
  }

  function renderSlot(day) {
    var slot = el("div", "slot");
    slot.dataset.day = String(day.day);
    var tilt = el("div", "tilt");
    var scene = el("div", "scene");
    var button = el("button", "door");
    button.type = "button";
    button.append(cavity(day));
    var panel = el("span", "panel");
    panel.append(el("span", "hinge"));
    panel.append(el("span", "hinge hinge-b"));
    var num = el("span", "num");
    num.append(el("span", "mon", "Dec"));
    num.append(document.createTextNode(String(day.day)));
    panel.append(num);
    panel.append(el("span", "knob"));
    button.append(panel);
    button.addEventListener("click", function () { onDoor(day, button); });
    scene.append(button);
    tilt.append(scene);
    slot.append(tilt);
    views.set(day.day, { slot: slot, button: button });
    refresh(day);
    return slot;
  }


  function lampsNight() {
    var day = effectiveDay();
    if (day < 1 || day > 12) return null;
    if (day < 4) return 0;
    if (day >= 12) return 8;
    return day - 3;
  }

  function lampsBarY(x) {
    var t = (x - 30) / 360;
    return 198 + 2 * t * (1 - t) * (168 - 198);
  }

  function lampsFlame(x, y, delay) {
    return '<g transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ')">' +
      '<ellipse cx="0" cy="-10" rx="16" ry="18" fill="url(#lm-glow)"/>' +
      '<g class="lm-flicker" style="animation-delay:' + delay + 's">' +
      '<path d="M0 2 C-5 -4, -6 -11, -2 -19 C-1 -22, 0 -25, 0 -25 C0 -25, 1 -22, 2 -19 C6 -11, 5 -4, 0 2 Z" fill="url(#lm-flame)"/>' +
      '<path d="M0 0 C-2 -5, -2 -10, 0 -16 C2 -10, 2 -5, 0 0 Z" fill="#fff8e0" opacity=".9"/>' +
      "</g></g>";
  }

  function lampsMark(night) {
    var xs = [40, 82, 124, 166, 254, 296, 338, 380];
    var parts = [];
    var i, x, y, cupY, top, wickY, lit;
    parts.push('<ellipse cx="210" cy="318" rx="128" ry="10" fill="#0d1a14" opacity=".35"/>');
    parts.push('<path d="M100 268 C100 256, 136 248, 210 248 C284 248, 320 256, 320 268 L310 298 C310 310, 280 318, 210 318 C140 318, 110 310, 110 298 Z" fill="url(#lm-wood)" stroke="#241910" stroke-width="1.6"/>');
    parts.push('<ellipse cx="210" cy="268" rx="108" ry="11" fill="none" stroke="url(#lm-gold)" stroke-width="3.6"/>');
    parts.push('<g transform="translate(210 288)"><circle cx="0" cy="0" r="11" fill="url(#lm-gold)" stroke="#3a2718" stroke-width=".6"/><circle cx="0" cy="0" r="8.4" fill="#6a4a1e"/><path d="M0 -7 L6.2 3.6 H-6.2 Z" fill="#fff1c4"/><path d="M0 7 L-6.2 -3.6 H6.2 Z" fill="#fff1c4"/></g>');
    parts.push('<rect x="192" y="232" width="36" height="18" rx="4" fill="url(#lm-gold)" stroke="#3a2718" stroke-width="1"/>');
    parts.push('<path d="M201 240 L204 88 L216 88 L219 240 Z" fill="url(#lm-wood-v)" stroke="#241910" stroke-width="1.1"/>');
    parts.push('<rect x="203" y="214" width="14" height="4.5" rx="1.2" fill="url(#lm-gold)"/>');
    parts.push('<path d="M24 200 C80 160, 140 156, 210 156 C280 156, 340 160, 396 200 L390 214 C336 178, 280 176, 210 176 C140 176, 84 178, 30 214 Z" fill="url(#lm-wood-h)" stroke="#241910" stroke-width="1.4"/>');
    parts.push('<path d="M36 202 C90 168, 145 166, 210 166 C275 166, 330 168, 384 202" fill="none" stroke="url(#lm-gold)" stroke-width="2.2" stroke-linecap="round"/>');
    for (i = 0; i < xs.length; i++) {
      x = xs[i];
      y = lampsBarY(x);
      cupY = y - 16;
      top = cupY - 12 - 38;
      wickY = top - 1;
      lit = night >= (8 - i);
      parts.push('<path d="M' + (x - 3.2).toFixed(1) + " " + (y + 5).toFixed(1) + " L" + (x - 2.4).toFixed(1) + " " + (cupY + 4).toFixed(1) + " L" + (x + 2.4).toFixed(1) + " " + (cupY + 4).toFixed(1) + " L" + (x + 3.2).toFixed(1) + " " + (y + 5).toFixed(1) + ' Z" fill="url(#lm-wood-v)" stroke="#241910" stroke-width=".6"/>');
      parts.push('<path d="M' + (x - 10).toFixed(1) + " " + (cupY + 5).toFixed(1) + " C" + (x - 10).toFixed(1) + " " + (cupY - 4).toFixed(1) + ", " + (x - 6).toFixed(1) + " " + (cupY - 8).toFixed(1) + ", " + x.toFixed(1) + " " + (cupY - 9).toFixed(1) + " C" + (x + 6).toFixed(1) + " " + (cupY - 8).toFixed(1) + ", " + (x + 10).toFixed(1) + " " + (cupY - 4).toFixed(1) + ", " + (x + 10).toFixed(1) + " " + (cupY + 5).toFixed(1) + ' Z" fill="url(#lm-gold)" stroke="#3a2718" stroke-width=".9"/>');
      parts.push('<ellipse cx="' + x + '" cy="' + (cupY - 8.5).toFixed(1) + '" rx="6.2" ry="2.1" fill="#2d1c12"/>');
      parts.push('<rect x="' + (x - 5) + '" y="' + top.toFixed(1) + '" width="10" height="38" rx="3.2" fill="url(#lm-candle)" stroke="#cbb892" stroke-width=".6"/>');
      if (lit) {
        parts.push('<path d="M' + x + " " + (wickY + 4).toFixed(1) + " L" + x + " " + (wickY - 3).toFixed(1) + '" fill="none" stroke="#3a2718" stroke-width=".9" stroke-linecap="round"/>');
        parts.push(lampsFlame(x, wickY - 2, 0.12 * i));
      } else {
        parts.push('<path d="M' + x + " " + (wickY + 4).toFixed(1) + " L" + x + " " + (wickY - 2).toFixed(1) + '" fill="none" stroke="#4a3426" stroke-width=".8" stroke-linecap="round"/>');
      }
    }
    cupY = 86;
    top = cupY - 12 - 50;
    wickY = top - 1;
    parts.push('<rect x="202" y="84" width="16" height="7" rx="2" fill="url(#lm-gold)" stroke="#3a2718" stroke-width=".8"/>');
    parts.push('<path d="M200 ' + (cupY + 6) + " C200 " + (cupY - 5) + ", 204 " + (cupY - 9) + ", 210 " + (cupY - 10) + " C216 " + (cupY - 9) + ", 220 " + (cupY - 5) + ", 220 " + (cupY + 6) + ' Z" fill="url(#lm-gold)" stroke="#3a2718" stroke-width=".9"/>');
    parts.push('<ellipse cx="210" cy="' + (cupY - 9) + '" rx="6.4" ry="2.1" fill="#2d1c12"/>');
    parts.push('<rect x="204.5" y="' + top + '" width="11" height="50" rx="3.4" fill="url(#lm-candle)" stroke="#cbb892" stroke-width=".6"/>');
    if (night > 0) {
      parts.push('<path d="M210 ' + (wickY + 4) + " L210 " + (wickY - 4) + '" fill="none" stroke="#3a2718" stroke-width=".9" stroke-linecap="round"/>');
      parts.push(lampsFlame(210, wickY - 2, 0));
    } else {
      parts.push('<path d="M210 ' + (wickY + 4) + " L210 " + (wickY - 2) + '" fill="none" stroke="#4a3426" stroke-width=".8" stroke-linecap="round"/>');
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 340" class="lamps-art" aria-hidden="true">' +
      "<defs>" +
      '<linearGradient id="lm-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8a5c3c"/><stop offset="100%" stop-color="#3d2718"/></linearGradient>' +
      '<linearGradient id="lm-wood-h" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#3a2416"/><stop offset="50%" stop-color="#8a5c3c"/><stop offset="100%" stop-color="#3a2416"/></linearGradient>' +
      '<linearGradient id="lm-wood-v" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#3a2416"/><stop offset="40%" stop-color="#7a5234"/><stop offset="100%" stop-color="#2d1c12"/></linearGradient>' +
      '<linearGradient id="lm-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff1c4"/><stop offset="45%" stop-color="#e2b65c"/><stop offset="100%" stop-color="#8a6428"/></linearGradient>' +
      '<linearGradient id="lm-candle" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#e4d3ae"/><stop offset="40%" stop-color="#fffaf0"/><stop offset="100%" stop-color="#d6c196"/></linearGradient>' +
      '<linearGradient id="lm-flame" x1=".5" y1="1" x2=".5" y2="0"><stop offset="0%" stop-color="#c4471a"/><stop offset="40%" stop-color="#ff8a2a"/><stop offset="100%" stop-color="#fff6d8"/></linearGradient>' +
      '<radialGradient id="lm-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffe7a0" stop-opacity=".85"/><stop offset="100%" stop-color="#ffb15a" stop-opacity="0"/></radialGradient>' +
      "<style>.lm-flicker{transform-origin:0px 2px;animation:lm-flicker 1.9s ease-in-out infinite}@keyframes lm-flicker{0%,100%{transform:scale(1,1)}40%{transform:scale(.94,1.08)}70%{transform:scale(1.05,.95)}}@media (prefers-reduced-motion:reduce){.lm-flicker{animation:none}}</style>" +
      "</defs>" + parts.join("") + "</svg>";
  }

  function paintLamps() {
    var box = document.getElementById("lamps");
    if (!box) return;
    var night = lampsNight();
    if (night === null) {
      box.hidden = true;
      box.replaceChildren();
      box.removeAttribute("aria-label");
      box.removeAttribute("role");
      return;
    }
    box.hidden = false;
    box.setAttribute("role", "img");
    if (night === 0) {
      box.setAttribute("aria-label", "A wooden menorah with its candles unlit.");
    } else if (night === 1) {
      box.setAttribute("aria-label", "A wooden menorah with the center candle and one night candle lit.");
    } else {
      box.setAttribute("aria-label", "A wooden menorah with the center candle and " + night + " night candles lit.");
    }
    box.innerHTML = lampsMark(night);
  }

  function setupBanner() {
    var message = "";
    if (previewAll) {
      message = "Preview is on, so every door can open. Opens you make here are not saved. Remove ?preview=1 from the address to see the real calendar.";
    } else if (simulated !== null) {
      var when = simulated <= 0 ? "a day before December " + YEAR : "December " + simulated + ", " + YEAR;
      message = "Testing as " + when + ". Later doors stay shut. Opens you make here are not saved. Remove ?day= from the address to use today's real date.";
    }
    banner.textContent = message;
    banner.classList.toggle("is-on", Boolean(message));
  }

  var garland = document.querySelector(".garland");
  if (garland) garland.src = versioned(garland.getAttribute("data-src"));

  document.getElementById("title").textContent = content.title || "The birch calendar";
  document.getElementById("lede").textContent = content.lede || "";
  document.getElementById("eyebrow").textContent = "December " + YEAR;
  document.title = content.title || document.title;

  opened = loadOpened();
  content.days.slice().sort(function (a, b) { return a.day - b.day; }).forEach(function (day) {
    doorsEl.append(renderSlot(day));
  });
  setupBanner();
  paintLamps();
  paintSound();

  soundBtn.addEventListener("click", function () {
    var next = !soundOn();
    try { localStorage.setItem(SOUND_KEY, next ? "on" : "off"); } catch (err) {}
    paintSound();
    if (next) chime();
  });

  resetBtn.addEventListener("click", function () {
    var now = Date.now();
    if (now > resetArmedUntil) {
      resetArmedUntil = now + 5000;
      resetBtn.textContent = "Erase opened doors?";
      toast("Tap reset again to forget every opened door on this device.");
      return;
    }
    resetArmedUntil = 0;
    opened.clear();
    clearProgress();
    content.days.forEach(refresh);
    resetBtn.textContent = "Reset my calendar";
    toast("All shut again. This device has forgotten the opened doors.");
  });

  closeBtn.addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", function () {
    body.replaceChildren();
    var back = lastTrigger;
    lastTrigger = null;
    if (back) back.focus();
  });
})();
