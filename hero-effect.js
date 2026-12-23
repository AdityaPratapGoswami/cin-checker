/*
  Moves the spotlight in hero-effect.css to the mouse. That is all it does.
  One listener. At most one update for each frame. Nothing runs while the mouse is still.
*/
(function () {
  "use strict";
  var spot = document.querySelector(".spotlight");
  var wanted = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  if (!spot || !wanted.matches) return; // Turned off, a touch screen, or reduced motion.

  var x = 0, y = 0, waiting = false;
  document.querySelector("main").addEventListener("pointermove", function (e) {
    if (document.body.dataset.view !== "start") return; // Hidden once there are results.
    x = e.clientX; y = e.clientY;
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(function () {
      waiting = false;
      var box = spot.getBoundingClientRect();
      spot.style.setProperty("--x", x - box.left + "px");
      spot.style.setProperty("--y", y - box.top + "px");
    });
  }, { passive: true });
})();
