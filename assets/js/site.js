/* Smart Medicine Reminder — Siddharth Pund's edition
   Multi-page site: theme, photo viewer, firmware tabs and the logic simulator.
   Each feature only runs on pages that contain it. */
(function () {
  "use strict";

  const $ = function (selector, root) {
    return (root || document).querySelector(selector);
  };
  const $$ = function (selector, root) {
    return Array.from((root || document).querySelectorAll(selector));
  };

  /* ---------- theme (light by default) ---------- */
  const html = document.documentElement;
  const themeButton = $("#theme");

  function labelTheme() {
    const dark = html.getAttribute("data-theme") === "dark";
    themeButton.textContent = dark ? "Light mode" : "Dark mode";
    $('meta[name="theme-color"]').setAttribute("content", dark ? "#14161b" : "#f7f4ee");
  }

  themeButton.addEventListener("click", function () {
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    try {
      localStorage.setItem("smr-theme", next);
    } catch (e) {}
    labelTheme();
  });
  labelTheme();

  /* ---------- photo viewer ---------- */
  const lb = $("#lb");
  const zoomButtons = $$("[data-zoom]");
  if (lb && zoomButtons.length) {
  const lbImg = $("img", lb);
  const lbCap = $("figcaption", lb);
  const photos = [];

  zoomButtons.forEach(function (button) {
    const src = button.getAttribute("data-zoom");
    if (!photos.some(function (p) { return p.src === src; })) {
      photos.push({ src: src, caption: button.getAttribute("data-caption") || "" });
    }
    button.addEventListener("click", function () {
      openPhoto(photos.findIndex(function (p) { return p.src === src; }), button);
    });
  });

  let photoIndex = 0;
  let opener = null;

  function showPhoto(i) {
    photoIndex = (i + photos.length) % photos.length;
    lbImg.src = photos[photoIndex].src;
    lbImg.alt = photos[photoIndex].caption;
    lbCap.textContent = photos[photoIndex].caption + " (" + (photoIndex + 1) + " of " + photos.length + ")";
  }

  function openPhoto(i, button) {
    opener = button;
    showPhoto(i);
    lb.classList.add("open");
    $(".lb-x", lb).focus();
  }

  function closePhoto() {
    lb.classList.remove("open");
    if (opener) {
      opener.focus();
    }
  }

  $(".lb-x", lb).addEventListener("click", closePhoto);
  $(".lb-l", lb).addEventListener("click", function () { showPhoto(photoIndex - 1); });
  $(".lb-r", lb).addEventListener("click", function () { showPhoto(photoIndex + 1); });
  lb.addEventListener("click", function (event) {
    if (event.target === lb) {
      closePhoto();
    }
  });
  document.addEventListener("keydown", function (event) {
    if (!lb.classList.contains("open")) {
      return;
    }
    if (event.key === "Escape") {
      closePhoto();
    } else if (event.key === "ArrowLeft") {
      showPhoto(photoIndex - 1);
    } else if (event.key === "ArrowRight") {
      showPhoto(photoIndex + 1);
    }
  });
  }

  /* ---------- firmware tabs ---------- */
  const tabs = $$('[role="tab"]');

  function selectTab(tab) {
    tabs.forEach(function (t) {
      const selected = t === tab;
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !selected;
    });
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { selectTab(tab); });
    tab.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        const step = event.key === "ArrowRight" ? 1 : -1;
        const next = tabs[(i + step + tabs.length) % tabs.length];
        selectTab(next);
        next.focus();
      }
    });
  });

  const codeBox = $("#code-box");
  const moreButton = $("#code-more");
  const copyButton = $("#code-copy");
  if (codeBox && moreButton && copyButton) {

  moreButton.addEventListener("click", function () {
    const open = codeBox.classList.toggle("open");
    moreButton.textContent = open ? "Show less" : "Show all";
  });
  copyButton.addEventListener("click", function () {
    navigator.clipboard.writeText($("#code-src").textContent).then(
      function () { copyButton.textContent = "Copied"; },
      function () { copyButton.textContent = "Copy failed"; }
    );
    setTimeout(function () { copyButton.textContent = "Copy"; }, 1800);
  });
  }

  /* ---------- simulator: same rules as loop() in medicine_alarm.ino ---------- */
  if (!$("#sim-log")) {
    return;
  }
  const state = {};
  let speed = 10;

  const two = function (n) {
    return String(n).padStart(2, "0");
  };

  function say(message) {
    const log = $("#sim-log");
    const line = document.createElement("div");
    line.textContent = "> " + message;
    log.prepend(line);
    while (log.children.length > 4) {
      log.lastChild.remove();
    }
  }

  function reset() {
    state.clockSet = false;
    state.seconds = 0;
    state.day = 0;
    state.medicine = "Medicine";
    state.hour = 9;
    state.minute = 0;
    state.ringing = false;
    state.alert = false;
    state.lastDay = -1;
    $("#sim-log").textContent = "";
    say("Box powered on. Clock not set yet: send the phone's time first.");
    draw();
  }

  function draw() {
    const h = Math.floor(state.seconds / 3600);
    const m = Math.floor((state.seconds % 3600) / 60);
    const s = Math.floor(state.seconds % 60);
    $("#dev-clock").textContent = state.clockSet ? two(h) + ":" + two(m) + ":" + two(s) : "--:--:--";
    $("#dev-clock").classList.toggle("ringing", state.ringing);
    $("#ph-clock").textContent = state.clockSet ? two(h) + ":" + two(m) : "--:--";
    $("#box-art").classList.toggle("ringing", state.ringing);
    $("#sos-led").classList.toggle("on", state.alert);
    $("#kv-med").textContent = state.medicine;
    $("#kv-rem").textContent = two(state.hour) + ":" + two(state.minute);
    $("#kv-clock").textContent = state.clockSet ? "Yes" : "No";
    $("#kv-alarm").textContent = state.ringing ? "RINGING" : "Off";
    $("#kv-sos").textContent = state.alert ? "YES" : "No";
  }

  let audio = null;
  let lastBeep = false;

  function beep(on) {
    if (!$("#sim-beep").checked) {
      lastBeep = on;
      return;
    }
    if (!audio) {
      audio = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (on && !lastBeep) {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = 2400;
      gain.gain.value = 0.04;
      osc.connect(gain).connect(audio.destination);
      osc.start();
      osc.stop(audio.currentTime + 0.35);
    }
    lastBeep = on;
  }

  let last = performance.now();

  function frame(now) {
    const dt = (now - last) / 1000;
    last = now;
    if (state.clockSet) {
      state.seconds += dt * speed;
      if (state.seconds >= 86400) {
        state.seconds -= 86400;
        state.day += 1;
      }
      const h = Math.floor(state.seconds / 3600);
      const m = Math.floor((state.seconds % 3600) / 60);
      if (h === state.hour && m === state.minute && state.day !== state.lastDay) {
        state.ringing = true;
        state.lastDay = state.day;
        say("It's " + two(h) + ":" + two(m) + ". Buzzer on: time for " + state.medicine + ".");
      }
    }
    beep(state.ringing && Math.floor(now / 400) % 2 === 0);
    draw();
    requestAnimationFrame(frame);
  }

  function readTime(input) {
    const match = /^(\d{2}):(\d{2})$/.exec(input.value);
    if (!match) {
      return null;
    }
    return [Number(match[1]), Number(match[2])];
  }

  $("#ph-settime").addEventListener("click", function () {
    const t = readTime($("#ph-now"));
    if (!t) {
      say("/settime rejected: invalid time.");
      return;
    }
    state.seconds = t[0] * 3600 + t[1] * 60;
    state.clockSet = true;
    say("/settime: box clock set to " + two(t[0]) + ":" + two(t[1]) + ".");
  });

  $("#ph-save").addEventListener("click", function () {
    const t = readTime($("#ph-time"));
    const name = $("#ph-med").value.trim();
    if (!t || !name) {
      say("/save rejected: invalid reminder settings.");
      return;
    }
    state.medicine = name.slice(0, 40);
    state.hour = t[0];
    state.minute = t[1];
    state.lastDay = -1;
    say("/save: " + state.medicine + " every day at " + two(t[0]) + ":" + two(t[1]) + ".");
  });

  function stop(source) {
    state.ringing = false;
    say(source + ": buzzer stopped.");
  }

  $("#ph-stop").addEventListener("click", function () { stop("/stop from the phone"); });
  $("#hw-stop").addEventListener("click", function () { stop("Stop button (GPIO 26)"); });
  $("#ph-sos").addEventListener("click", function () {
    state.alert = true;
    say("/emergency: alert flag raised. No SMS or call is sent in version 1.");
  });
  $("#hw-sos").addEventListener("click", function () {
    state.alert = true;
    say("Emergency button (GPIO 27): alert flag raised.");
  });
  $("#ph-clear").addEventListener("click", function () {
    state.alert = false;
    say("/clear: alert flag cleared.");
  });
  $("#sim-reset").addEventListener("click", reset);

  $$(".seg button").forEach(function (button) {
    button.addEventListener("click", function () {
      speed = Number(button.getAttribute("data-speed"));
      $$(".seg button").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === button));
      });
    });
  });

  reset();
  requestAnimationFrame(frame);
})();
