(() => {
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const T = window.PT || {}, BASE = document.currentScript ? document.currentScript.src : location.href, small = matchMedia("(max-width: 820px) and (orientation: portrait)").matches;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, lite = reduce || !!(navigator.connection && navigator.connection.saveData);
  const t = document.querySelector(".nav__toggle"), m = document.getElementById("menu");
  if (t && m) t.addEventListener("click", () => { const o = m.classList.toggle("open"); t.setAttribute("aria-expanded", String(o)); });
  const play = v => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
  const heal = (v, n) => { clearTimeout(v.healT); v.healT = setTimeout(() => { if (v.readyState > 0 || n > 1 || !v.getAttribute("src")) return; const on = !v.paused; v.load(); if (on) play(v); heal(v, n + 1); }, 7000); };
  const load = v => { const u = small && v.dataset.small || v.dataset.src; if (v.getAttribute("src") !== u) { v.src = u; v.preload = "auto"; } if (!v.readyState) heal(v, 0); };
  const later = fn => { if (document.readyState === "complete") setTimeout(fn, 200); else addEventListener("load", () => setTimeout(fn, 200), { once: true }); };
  const onScreen = (v, hold) => {
    if (!("IntersectionObserver" in window)) return;
    new IntersectionObserver(es => { if (es[es.length - 1].isIntersecting) { if (hold && hold()) return; load(v); play(v); } else if (v.getAttribute("src")) v.pause(); }, { rootMargin: "80px 0px" }).observe(v);
  };
  $$(".hero__film, .chap video, .step--house video, .reelc video").forEach(v => { const box = v.closest(".hero__media, .chap, .step--house, .reelc"); v.addEventListener("playing", () => box.classList.add("is-live"), { once: true }); });
  if (!lite) {
    const hb = $$(".hero__play")[0], hv = $$(".hero__film")[0];
    if (hv) later(() => onScreen(hv, () => hb && hb.classList.contains("is-paused")));
    if (hv && hb) {
      hv.addEventListener("playing", () => { hb.hidden = false; }, { once: true });
      hb.addEventListener("click", () => { const stop = !hv.paused; if (stop) hv.pause(); else play(hv); hb.classList.toggle("is-paused", stop); hb.setAttribute("aria-label", stop ? T.playv : T.pausev); });
    }
    $$(".step--house video, .reelc video").forEach(v => onScreen(v));
    $$(".chap video").forEach(v => {
      const b = v.closest(".chap"); if (matchMedia("(hover: none)").matches) { onScreen(v); return; }
      const go = () => { load(v); play(v); b.classList.add("is-live"); }, off = () => { v.pause(); b.classList.remove("is-live"); };
      b.addEventListener("mouseenter", go); b.addEventListener("focus", go); b.addEventListener("mouseleave", off); b.addEventListener("blur", off);
    });
  }
  const cine = document.getElementById("cine");
  if (cine) {
    const q = s => cine.querySelector(s), cv = q(".cine__v"), capb = q(".cine__cap"), fill = q(".cine__fill"), track = q(".cine__track"), tEl = q(".cine__time"), pp = q(".cine__pp"), L = $$(".chap");
    let cur = 0, timer = 0, dur0 = +track.getAttribute("aria-valuemax") || 1;
    const mmss = x => { x = Math.max(0, Math.floor(x)); return Math.floor(x / 60) + ":" + String(x % 60).padStart(2, "0"); };
    const ready = fn => { if (cv.readyState >= 1) fn(); else cv.addEventListener("loadedmetadata", fn, { once: true }); };
    const showCap = () => {
      const b = L[cur]; q(".cine__no").textContent = String(cur + 1).padStart(2, "0") + " / " + String(L.length).padStart(2, "0"); q(".cine__t").textContent = b.dataset.title; q(".cine__l").textContent = b.dataset.line;
      capb.classList.remove("is-on"); void capb.offsetWidth; capb.classList.add("is-on"); clearTimeout(timer); timer = setTimeout(() => capb.classList.remove("is-on"), 5200);
    };
    const pick = i => {
      const ch = i !== cur || !cv.getAttribute("src"); cur = i;
      if (ch) { cine.classList.remove("is-dip"); void cine.offsetWidth; cine.classList.add("is-dip"); cv.poster = L[i].dataset.poster; cv.dataset.src = L[i].dataset.src; load(cv); cv.load(); }
      L.forEach((b, k) => b.classList.toggle("is-active", k === i));
    };
    const start = i => { pick(i); cine.classList.add("is-on"); showCap(); ready(() => play(cv)); };
    const toggle = () => { if (!cine.classList.contains("is-on")) start(cur); else if (cv.paused) play(cv); else cv.pause(); };
    q(".cine__play").addEventListener("click", () => start(cur)); pp.addEventListener("click", toggle); cv.addEventListener("click", toggle);
    cv.addEventListener("play", () => { cine.classList.add("is-playing"); pp.setAttribute("aria-label", T.pause); });
    cv.addEventListener("pause", () => { cine.classList.remove("is-playing"); pp.setAttribute("aria-label", T.play); });
    cv.addEventListener("ended", () => { if (cur + 1 < L.length) start(cur + 1); else { cine.classList.remove("is-on"); pick(0); } });
    cv.addEventListener("timeupdate", () => { const d = cv.duration || dur0, x = cv.currentTime; fill.style.width = (x / d * 100) + "%"; tEl.textContent = mmss(x) + " / " + mmss(d); track.setAttribute("aria-valuemax", String(Math.round(d))); track.setAttribute("aria-valuenow", String(Math.round(x))); });
    track.addEventListener("click", e => { const r = track.getBoundingClientRect(), f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); ready(() => { cv.currentTime = f * (cv.duration || dur0); }); });
    track.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); ready(() => { cv.currentTime += e.key === "ArrowRight" ? 5 : -5; }); } });
    q(".cine__fs").addEventListener("click", () => { if (document.fullscreenElement) document.exitFullscreen(); else if (cine.requestFullscreen) cine.requestFullscreen(); else if (cv.webkitEnterFullscreen) cv.webkitEnterFullscreen(); });
    const toPlayer = () => { if (window.__lenis) window.__lenis.scrollTo(cine, { offset: -90 }); else cine.scrollIntoView({ behavior: "smooth", block: "center" }); };
    L.forEach((b, i) => b.addEventListener("click", () => { start(i); toPlayer(); }));
    $$("[data-watch]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); start(0); toPlayer(); }));
    if ("IntersectionObserver" in window) new IntersectionObserver(es => { if (!es[es.length - 1].isIntersecting && !cv.paused && !document.fullscreenElement && cv.currentTime > 1.5) cv.pause(); }, { threshold: .1 }).observe(cine);
  }
  $$("[data-rooms]").forEach(g => {
    const box = $$("[data-slider]", g)[0], slides = $$(".axs", box), marks = $$("button[data-room]", g), num = $$(".axl__n b", box)[0]; if (slides.length < 2) return;
    let cur = 0, timer = 0, seen = false, hover = false, done = reduce;
    const go = i => {
      i = (i + slides.length) % slides.length; if (i === cur) return;
      slides.forEach((s, k) => { s.classList.toggle("was", k === cur); s.classList.toggle("is-on", k === i); }); const old = slides[cur]; setTimeout(() => old.classList.remove("was"), 950); cur = i; num.textContent = i + 1;
      marks.forEach(x => { const on = x.dataset.room === slides[i].dataset.room; x.classList.toggle("is-on", on); if (on) x.setAttribute("aria-current", "true"); else x.removeAttribute("aria-current"); });
    };
    const plan = () => { clearInterval(timer); timer = 0; if (!done && seen && !hover) timer = setInterval(() => { if (!document.hidden) go(cur + 1); }, 5500); };
    const hand = i => { done = true; plan(); go(i); };
    marks.forEach(x => x.addEventListener("click", () => {
      hand(slides.findIndex(s => s.dataset.room === x.dataset.room));
      if (!x.closest(".axl")) { if (window.__lenis) window.__lenis.scrollTo(box, { offset: -70 }); else box.scrollIntoView({ behavior: "smooth", block: "start" }); }
    }));
    $$("[data-go]", box).forEach(b => b.addEventListener("click", () => hand(cur + (b.dataset.go === "n" ? 1 : -1))));
    box.addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); hand(cur + d); } });
    let x0 = null, y0 = 0, swiped = false;
    box.addEventListener("touchstart", e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; swiped = false; }, { passive: true });
    box.addEventListener("touchend", e => { if (x0 === null) return; const c = e.changedTouches[0], dx = c.clientX - x0, dy = c.clientY - y0; x0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) { swiped = true; hand(cur + (dx < 0 ? 1 : -1)); } }, { passive: true });
    box.addEventListener("click", e => { if (swiped) { e.preventDefault(); e.stopPropagation(); swiped = false; } else if (e.target.closest(".axs")) { done = true; plan(); } }, true);
    box.addEventListener("mouseenter", () => { hover = true; plan(); }); box.addEventListener("mouseleave", () => { hover = false; plan(); });
    if ("IntersectionObserver" in window) new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; plan(); }, { threshold: .5 }).observe(box);
  });
  const pk = document.querySelector("[data-pick]");
  if (pk) {
    const L = $$(".pk", pk), B = $$(".hb", pk), A = $$(".hero__houses a", pk), strip = $$(".hero__houses", pk)[0], pb = $$(".hero__play", pk)[0]; let cur = 0, timer = 0, tidy = 0, hold = false, stop = reduce;
    const lay = i => Math.max(i - 1, 0), after = i => i === B.length - 1 ? 1 : i + 1, vid = i => $$("video", L[lay(i)])[0];
    L.forEach(l => { const v = $$("video", l)[0]; if (v) v.addEventListener("playing", () => l.classList.add("is-live"), { once: true }); });
    const run = i => { const v = vid(i); if (v && !lite && !stop) { load(v); play(v); } };
    const go = i => {
      if (i === cur) { run(i); return; }
      const a = lay(cur), z = lay(i); cur = i;
      if (a !== z) { clearTimeout(tidy); L.forEach((l, k) => { l.classList.toggle("was", k === a); l.classList.toggle("is-on", k === z); l.classList.remove("in-r", "in-l"); }); L[z].classList.add(z > a ? "in-r" : "in-l"); }
      B.forEach((b, k) => { b.classList.toggle("is-on", k === i); if (k === i) b.removeAttribute("aria-hidden"); else b.setAttribute("aria-hidden", "true"); });
      A.forEach((x, k) => x.classList.toggle("is-on", k === i - 1)); run(i);
      tidy = setTimeout(() => { L.forEach((l, k) => { if (k !== lay(cur)) { l.classList.remove("was"); const v = $$("video", l)[0]; if (v && v.getAttribute("src")) v.pause(); } }); }, 1200);
      const n = vid(after(i)); if (n && !lite && !stop) setTimeout(() => { if (cur === i) load(n); }, 2500);
    };
    const next = () => { clearTimeout(timer); if (!stop && !hold) timer = setTimeout(() => { if (!document.hidden) go(after(cur)); next(); }, cur ? 7500 : 5500); };
    A.forEach((x, k) => { const on = () => { hold = true; clearTimeout(timer); go(k + 1); }; x.addEventListener("mouseenter", on); x.addEventListener("focus", on); });
    const off = () => { hold = false; next(); }; strip.addEventListener("mouseleave", off); strip.addEventListener("focusout", e => { if (!strip.contains(e.relatedTarget)) off(); });
    const mark = () => { pb.classList.toggle("is-paused", stop); pb.setAttribute("aria-label", stop ? T.playv : T.pausev); };
    pb.addEventListener("click", () => { stop = !stop; mark(); const v = vid(cur); if (stop) { clearTimeout(timer); if (v) v.pause(); } else { run(cur); next(); } });
    if (lite) pb.hidden = true; mark(); run(0); later(() => { if (!lite && !stop) setTimeout(() => load(vid(2)), 1500); next(); });
  }
  if (T.av) { const av = new Image(); av.onerror = () => $$("a[data-webp]").forEach(a => { a.href = a.dataset.webp; }); av.src = T.av; }
  if (document.querySelector(".lb")) {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = new URL("../vendor/photoswipe.css", BASE).href; document.head.appendChild(l);
    import("../vendor/photoswipe-lightbox.esm.js").then(({ default: PS }) => { $$(".lb").forEach((g, i) => { if (!g.id) g.id = "lb-" + i; new PS({ gallery: "#" + g.id, children: "a.gal__item:not([hidden])", pswpModule: () => import("../vendor/photoswipe.esm.js"), bgOpacity: .94, showHideAnimationType: "fade" }).init(); }); }).catch(() => {});
  }
  const rv = $$(".reveal");
  if ("IntersectionObserver" in window && !reduce) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" }); rv.forEach(el => io.observe(el)); } else rv.forEach(el => el.classList.add("is-in"));
})();
