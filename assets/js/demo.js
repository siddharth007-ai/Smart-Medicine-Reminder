/* Smart Medicine Reminder — project working demo on the home page:
   tap for sound, jump-to buttons, "Watch the working demo" button, pause when off-screen. */
(function () {
  "use strict";

  const video = document.getElementById("demo-video");
  if (!video) {
    return;
  }
  const soundButton = document.getElementById("demo-sound");
  const chapters = Array.from(document.querySelectorAll(".demo-chapter"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function syncSound() {
    const on = !video.muted;
    soundButton.setAttribute("aria-pressed", String(on));
    soundButton.textContent = on ? "🔊 Sound on" : "🔇 Tap for sound";
  }

  function playWithSound(seconds) {
    if (typeof seconds === "number" && !Number.isNaN(seconds)) {
      video.currentTime = seconds;
    }
    video.muted = false;
    const attempt = video.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.catch(function () {
        // the browser refused sound: keep playing silently
        video.muted = true;
        video.play().catch(function () {});
      });
    }
    syncSound();
  }

  soundButton.addEventListener("click", function () {
    playWithSound();
  });
  video.addEventListener("volumechange", syncSound);
  video.addEventListener("timeupdate", function () {
    let current = -1;
    chapters.forEach(function (chip, i) {
      if (video.currentTime >= Number(chip.getAttribute("data-seek")) - 0.2) {
        current = i;
      }
    });
    chapters.forEach(function (chip, i) {
      chip.classList.toggle("is-current", i === current);
    });
  });
  chapters.forEach(function (chip) {
    chip.addEventListener("click", function () {
      playWithSound(Number(chip.getAttribute("data-seek")));
    });
  });
  document.querySelectorAll("[data-demo-play]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      document.getElementById("demo").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      playWithSound(0);
    });
  });

  if (reduceMotion) {
    video.removeAttribute("autoplay");
    video.pause();
  }
  // pause while the demo is off-screen, resume when it comes back
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting && !video.paused) {
          video.pause();
          video.dataset.autoPaused = "1";
        } else if (entry.isIntersecting && video.dataset.autoPaused === "1") {
          video.dataset.autoPaused = "";
          video.play().catch(function () {});
        }
      });
    }, { threshold: 0.2 }).observe(video);
  }
  syncSound();
})();
