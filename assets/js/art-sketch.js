/* ╔══════════════════════════════════════════════════════════════╗
   ║  LIQUIDEX — "Ten Thousand Points" · p5.js generative sketch    ║
   ║  The two statements below ARE the artwork, verbatim. Nothing   ║
   ║  in the harness underneath touches the math — it only adopts   ║
   ║  the canvas into the framed stage and wires the controls.      ║
   ║  Runs in p5 global mode: `draw` must be a global, so the       ║
   ║  sketch stays at file scope (no wrapper, no strict mode).      ║
   ╚══════════════════════════════════════════════════════════════╝ */

/* ── the sketch ─────────────────────────────────────────────── */
a=(y,d=mag(k=(4+cos(i/9-t*2))*cos(i/35),e=y/7-13)+sin(e/9+t/2)-4)=>point((q=2*sin(k*3)-y/35*k*(9+k*sin(cos(e)*9-d*2+t)))+40*cos(c=d-t)+200,q*sin(c)+d*35)
t=0,draw=$=>{t||createCanvas(w=400,w);background(9).stroke(w,96);for(t+=PI/80,i=1e4;i--;)a(i/235)}

/* ── page harness ───────────────────────────────────────────── */
(function () {
  "use strict";

  const art = document.getElementById("art");
  if (!art) return; // sketch is being used somewhere without the controls

  const bPlay = document.getElementById("c-play");
  const bReset = document.getElementById("c-reset");
  const bSave = document.getElementById("c-save");
  const bTint = document.getElementById("c-tint");
  const bCopy = document.getElementById("c-copy");
  const src = document.getElementById("src");
  const fps = document.getElementById("c-fps");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let running = false;

  const he = () => !(window.LIQ_I18N && window.LIQ_I18N.current === "en");

  /* keep data-he/data-en in sync so i18n re-labels on language switch */
  function relabel(btn, hebrew, english) {
    btn.setAttribute("data-he", hebrew);
    btn.setAttribute("data-en", english);
    btn.textContent = he() ? hebrew : english;
  }

  function setRunning(on) {
    running = on;
    on ? loop() : noLoop();
    relabel(bPlay, on ? "■ השהיה" : "▶ הפעלה", on ? "■ Pause" : "▶ Play");
    bPlay.setAttribute("aria-pressed", String(!on));
    if (!on && fps) fps.textContent = he() ? "מושהה" : "paused";
  }

  /* p5 parks the canvas in a <main> wrapper of its own — and re-parks it
     when the sketch calls createCanvas() on its first frame. So adopt on
     every mutation, not just once, and drop the emptied wrapper. */
  let inited = false;

  function adopt() {
    const cv = document.querySelector("canvas");
    if (!cv) return;
    if (cv.parentElement !== art) {
      const parked = cv.parentElement;
      cv.setAttribute("aria-label", "Generative sketch canvas");
      art.appendChild(cv);
      if (parked && parked.tagName === "MAIN" && !parked.children.length) parked.remove();
    }
    if (inited || cv.width < 400) return; // wait for the sketch's own 400×400 canvas
    inited = true;
    art.classList.add("ready");
    setRunning(!reduced); // reduced-motion: hold on the first frame
    setInterval(() => {
      if (running && fps) fps.textContent = Math.round(frameRate()) + " fps";
    }, 500);
  }

  new MutationObserver(adopt).observe(document.body, { childList: true, subtree: true });
  requestAnimationFrame(function poll() {
    adopt();
    if (!inited) requestAnimationFrame(poll);
  });

  bPlay.addEventListener("click", () => setRunning(!running));

  bReset.addEventListener("click", () => {
    /* 1e-9, not 0: draw() calls createCanvas() while t is falsy, so a real
       zero would spawn a second canvas. The visible phase is the same. */
    window.t = 1e-9;
    if (!running) redraw();
  });

  bSave.addEventListener("click", () => saveCanvas("liquidex-sketch", "png"));

  bTint.addEventListener("click", () => {
    const mono = art.classList.toggle("mono");
    relabel(bTint, mono ? "◐ גוון ירוק" : "◐ לבן מקורי", mono ? "◐ Green tint" : "◐ Original white");
  });

  bCopy.addEventListener("click", () => {
    const code = src.textContent.trim();
    const done = () => {
      const keep = { he: bCopy.getAttribute("data-he"), en: bCopy.getAttribute("data-en") };
      relabel(bCopy, "✓ הועתק", "✓ Copied");
      setTimeout(() => relabel(bCopy, keep.he, keep.en), 1600);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(code).then(done, () => {});
    else {
      const ta = document.createElement("textarea");
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      done();
    }
  });

  /* space toggles play/pause */
  addEventListener("keydown", (e) => {
    if (e.code !== "Space") return;
    const tag = (e.target.tagName || "").toUpperCase();
    if (tag === "INPUT" || tag === "TEXTAREA" || e.target.isContentEditable) return;
    if (e.target.closest("button, a")) return;
    e.preventDefault();
    setRunning(!running);
  });
})();
