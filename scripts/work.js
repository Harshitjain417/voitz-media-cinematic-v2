/* The work section: curved reels ring + phone player, and the long-form editing timeline */
(() => {
  const W = window.WORK, root = document.getElementById("work");
  if (!W || !root) return;
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const I = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.4" height="14" rx="1.2"/><rect x="13.6" y="5" width="4.4" height="14" rx="1.2"/></svg>'
  };
  const bg = (x, i = 0) => `background:${W.brands[x.b].c[i % 2]}`;
  const brand = (x) => esc(W.brands[x.b].name);
  const file = (x, end) => esc(W.base + x.id + end);
  // posters only at first; a full video is fetched when someone presses play
  const img = (x) => `<img class="wm" src="${file(x, ".webp")}" alt="" loading="lazy" decoding="async" draggable="false" />`;
  const film = (x) => `<video class="wm" src="${file(x, ".mp4")}" poster="${file(x, ".webp")}" preload="none" playsinline></video>`;
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  /* ---------- tabs ---------- */
  let cur = "all", reels = [], longs = [];
  const tabs = $("#workTabs");
  tabs.innerHTML = [["all", "All"], ...Object.entries(W.brands).map(([k, b]) => [k, b.name])]
    .map(([k, n]) => `<button type="button" data-k="${k}">${esc(n)}</button>`).join("");
  tabs.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { cur = b.dataset.k; build(); } });
  // a brand card on the wall opens the work section filtered to that brand
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a.wall__link[data-k]"); if (!a) return;
    e.preventDefault();
    if (W.brands[a.dataset.k] || a.dataset.k === "all") { cur = a.dataset.k; build(); }
    root.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  });

  /* ---------- ring ---------- */
  const ring = $("#ring"), view = $("#ringView"), phoneBox = $("#ringPhone");
  let cards = [], off = 0, vel = 0, drag = null, open = -1, pplay = false, R = 900, step = 260;
  function measure() {
    const h = cards[0] ? cards[0].el.offsetHeight : 480;
    step = h * 0.5625 + Math.max(16, h * 0.05);
    R = Math.max(h * 1.75, innerWidth * 0.62);
    place();
  }
  function place() {
    const L = cards.length * step;
    cards.forEach((c, i) => {
      const s = ((i * step + off + L / 2) % L + L) % L - L / 2, a = s / R;
      const on = Math.abs(a) < 1.15;
      c.on = on;
      c.el.style.visibility = on ? "visible" : "hidden";
      if (on) c.el.style.transform = `translateZ(${R}px) rotateY(${-a}rad) translateZ(${-R}px)`;
    });
  }
  // cards facing the viewer play their short silent loop; the rest stay paused
  let ringSeen = false;
  function loops() {
    cards.forEach((c) => {
      const want = c.on && ringSeen && open < 0 && !still;
      if (want && !c.v) {
        const v = c.v = document.createElement("video");
        v.className = "wm rcard__loop"; v.muted = v.loop = v.playsInline = true; v.src = W.base + c.x.id + "-loop.mp4";
        v.addEventListener("playing", () => v.classList.add("is-on"), { once: true });
        c.el.querySelector("img").after(v);
      }
      if (!c.v || want === c.going) return;
      c.going = want;
      want ? c.v.play().catch(() => { c.going = false; }) : c.v.pause();
    });
  }
  new IntersectionObserver(([e]) => { ringSeen = e.isIntersecting; loops(); }).observe(ring);
  function buildRing() {
    view.innerHTML = "";
    if (!reels.length) return;
    const n = Math.ceil(Math.max(12, reels.length) / reels.length) * reels.length;
    cards = Array.from({ length: n }, (_, i) => {
      const k = i % reels.length, x = reels[k], el = document.createElement("button");
      el.type = "button"; el.className = "rcard"; el.style.cssText = bg(x, i);
      if (i >= reels.length) { el.tabIndex = -1; el.setAttribute("aria-hidden", "true"); }
      el.innerHTML = `${img(x)}<span class="rcard__p">${I.play}</span><span class="rcard__t"><b>${esc(x.t)}</b><span>${brand(x)}</span></span>`;
      el.addEventListener("click", (e) => { if (!moved || e.detail === 0) openPhone(k, el); });
      // keyboard focus brings the card to the front
      el.addEventListener("focus", () => { if (el.matches(":focus-visible")) { off = -i * step; vel = 0; place(); } view.scrollLeft = 0; });
      view.append(el);
      return { el, x, v: null, on: false };
    });
    measure();
  }
  let moved = false;
  view.addEventListener("pointerdown", (e) => { if (e.button) return; drag = { x: e.clientX, off, last: e.clientX, t: e.timeStamp }; moved = false; vel = 0; });
  addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 6) { moved = true; view.classList.add("is-drag"); }
    if (moved) { off = drag.off + dx; vel = (e.clientX - drag.last) / Math.max(1, e.timeStamp - drag.t); drag.last = e.clientX; drag.t = e.timeStamp; place(); }
  });
  const drop = () => { drag = null; view.classList.remove("is-drag"); };
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);

  /* ---------- phone ---------- */
  let opener = null;
  function drawPhone() {
    const x = reels[open];
    phoneBox.hidden = false;
    $("#phoneScreen").style.cssText = bg(x, open);
    $("#phoneScreen").innerHTML = `${film(x)}<button type="button" class="wplay"></button><span class="phone__cap"><b>${esc(x.t)}</b><span>${brand(x)}</span></span><span class="phone__bar"><i></i></span>`;
    $("#phoneScreen .wplay").addEventListener("click", () => setPhone(!pplay));
    setTl(false); setPhone(true);
    $("#phoneScreen video").addEventListener("ended", () => setPhone(false));
  }
  function setPhone(on) {
    pplay = on;
    const s = $("#phoneScreen"), b = $("#phoneScreen .wplay"), v = $("#phoneScreen video");
    s.classList.toggle("is-playing", on); b.innerHTML = on ? I.pause : I.play; b.setAttribute("aria-label", on ? "Pause" : "Play");
    if (v) on ? v.play().catch(() => setPhone(false)) : v.pause();
  }
  function openPhone(k, el) {
    open = k; opener = el; ring.classList.add("is-open");
    const from = el.getBoundingClientRect();
    const rr = ring.getBoundingClientRect();
    if (rr.top < 70 || rr.bottom > innerHeight) scrollBy({ top: rr.top + rr.height / 2 - innerHeight / 2 - 30, behavior: still ? "auto" : "smooth" });
    drawPhone();
    const p = $(".phone"), to = p.getBoundingClientRect();
    if (!still) p.animate([
      { transform: `translate(-50%,-50%) translate(${from.left + from.width / 2 - to.left - to.width / 2}px,${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.width / to.width})`, opacity: .4 },
      { transform: "translate(-50%,-50%)", opacity: 1 }], { duration: 620, easing: "cubic-bezier(.22,1,.36,1)" });
    $("#phoneClose").focus({ preventScroll: true });
  }
  function closePhone() {
    if (open < 0) return;
    open = -1; pplay = false; ring.classList.remove("is-open"); $("#phoneScreen").innerHTML = ""; phoneBox.hidden = true;
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
  }
  const go = (d) => { open = (open + d + reels.length) % reels.length; drawPhone(); };
  $("#phoneClose").addEventListener("click", closePhone);
  $("#phonePrev").addEventListener("click", () => go(-1));
  $("#phoneNext").addEventListener("click", () => go(1));
  ring.addEventListener("click", (e) => { if (open >= 0 && e.target === phoneBox) closePhone(); });
  addEventListener("keydown", (e) => {
    if (open < 0) return;
    if (e.key === "Escape") closePhone();
    else if (ring.contains(document.activeElement) && e.key === "ArrowRight") go(1);
    else if (ring.contains(document.activeElement) && e.key === "ArrowLeft") go(-1);
  });

  /* ---------- timeline ---------- */
  const screen = $("#tlScreen"), track = $("#tlTrack"), clipsEl = $("#tlClips"), head = $("#tlHead");
  let clips = [], li = -1, lt = 0, lplay = false, scrub = false;
  // the short ads still need a clip wide enough to grab, so widths follow the square root of the length
  function wave(seed) {
    let d = "", s = seed * 7919 + 11;
    for (let i = 0; i < 90; i++) { s = (s * 16807) % 2147483647; const h = 4 + (s / 2147483647) * 26 * (.55 + .45 * Math.sin(i * .35 + seed)); d += `M${i * 2 + 1} ${17 - h / 2}v${h.toFixed(1)}`; }
    return `<svg viewBox="0 0 180 34" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" stroke="currentColor" stroke-width="1" fill="none"/></svg>`;
  }
  function buildTl() {
    if (!longs.length) { clips = []; return; }
    clipsEl.innerHTML = longs.map((x, i) => `<div class="tl__clip" style="flex:${Math.sqrt(x.d).toFixed(2)} 1 0;${bg(x, i)} url(${file(x, "-strip.webp")}) 0 50% / auto 100%"><span>${esc(x.t)}</span>${wave(i + 1)}</div>`).join("");
    clips = [...clipsEl.children];
    li = -1; show(0, 0);
  }
  function show(i, t) {
    lt = t;
    if (i !== li) {
      li = i; const x = longs[i];
      screen.style.cssText = bg(x, i);
      screen.innerHTML = `${film(x)}<button type="button" class="wplay"></button><span class="tl__cap"><b>${esc(x.t)}</b><span>${brand(x)}</span></span><span class="tl__time"></span>`;
      const v = $("#tlScreen video");
      // the picture follows the playhead even if it was moved before the file was ready
      v.addEventListener("loadedmetadata", () => { if (lt > .1) v.currentTime = (lt / x.d) * v.duration; });
      $("#tlScreen .wplay").addEventListener("click", () => setTl(!lplay));
      clips.forEach((c, j) => c.classList.toggle("is-on", j === i));
      track.setAttribute("aria-valuetext", x.t);
      setTl(lplay);
    } else if (!t) { const v = $("#tlScreen video"); if (v.duration) v.currentTime = 0; if (lplay) v.play().catch(() => {}); }
    paint();
  }
  function setTl(on) {
    lplay = on;
    const b = $("#tlScreen .wplay"), v = $("#tlScreen video"); if (!b) return;
    screen.classList.toggle("is-playing", on); b.innerHTML = on ? I.pause : I.play; b.setAttribute("aria-label", on ? "Pause" : "Play");
    if (v) on ? v.play().catch(() => {}) : v.pause();
  }
  let pos = 0;
  function paint() {
    const c = clips[li], x = longs[li]; if (!c) return;
    pos = c.offsetLeft + (lt / x.d) * c.offsetWidth;
    head.style.transform = `translateX(${pos}px)`;
    $("#tlScreen .tl__time").textContent = `${mmss(lt)} / ${mmss(x.d)}`;
    track.setAttribute("aria-valuenow", Math.round((pos / clipsEl.offsetWidth) * 100));
  }
  function seek(px) {
    px = clamp(px, 0, clipsEl.offsetWidth - 1);
    let i = clips.findIndex((c) => px < c.offsetLeft + c.offsetWidth + 4); if (i < 0) i = clips.length - 1;
    const c = clips[i]; show(i, clamp((px - c.offsetLeft) / c.offsetWidth, 0, .999) * longs[i].d);
    const v = $("#tlScreen video"); if (v.duration) v.currentTime = (lt / longs[i].d) * v.duration; else if (v.preload === "none") { v.preload = "metadata"; v.load(); if (lplay) v.play().catch(() => {}); }
  }
  const at = (e) => e.clientX - clipsEl.getBoundingClientRect().left;
  track.addEventListener("pointerdown", (e) => { if (e.button) return; scrub = true; track.setPointerCapture(e.pointerId); seek(at(e)); });
  track.addEventListener("pointermove", (e) => scrub && seek(at(e)));
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => track.addEventListener(n, () => (scrub = false)));
  track.addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (d) { e.preventDefault(); seek(pos + d * clipsEl.offsetWidth * .02); }
    if (e.key === "Home") { e.preventDefault(); seek(0); } if (e.key === "End") { e.preventDefault(); seek(1e6); }
    if (e.key === " ") { e.preventDefault(); setTl(!lplay); }
  });

  /* ---------- run only while on screen ---------- */
  let seen = false, last = 0;
  new IntersectionObserver(([e]) => {
    const was = seen; seen = e.isIntersecting;
    if (seen && !was) { last = performance.now(); requestAnimationFrame(tick); }
    if (!seen) { if (pplay) setPhone(false); setTl(false); }
  }).observe(root);
  function tick(now) {
    if (!seen) return;
    const d = Math.min(50, now - last); last = now;
    if (reels.length && ringSeen) {
      // always turning; a flick adds speed on top and fades out
      if (!drag) { off += (vel - (still ? 0 : .045)) * d; vel *= Math.pow(.995, d); place(); }
      loops();
    }
    if (pplay) {
      const v = $("#phoneScreen video"), p = v && v.duration ? v.currentTime / v.duration : 0;
      $("#phoneScreen .phone__bar i").style.transform = `scaleX(${p})`;
    }
    if (lplay && !scrub && clips.length) {
      const v = $("#tlScreen video"), x = longs[li];
      if (v.ended) show((li + 1) % longs.length, 0);
      else if (v.duration && !v.seeking) { lt = (v.currentTime / v.duration) * x.d; paint(); }
    }
    requestAnimationFrame(tick);
  }
  function build() {
    closePhone();
    [...tabs.children].forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === cur));
    const f = (x) => cur === "all" || x.b === cur;
    reels = W.reels.filter(f); longs = W.longs.filter(f);
    $("#workReels").hidden = !reels.length; $("#workLongs").hidden = !longs.length;
    off = 0; vel = 0; buildRing(); buildTl();
  }
  build();
  addEventListener("resize", () => { if (reels.length) measure(); if (longs.length) paint(); });
})();
