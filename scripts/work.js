/* The work section: curved reels ring + phone player, and the moving long-form row */
(() => {
  const W = window.WORK, root = document.getElementById("work");
  if (!W || !root) return;
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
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
    setPhone(true);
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

  /* ---------- long-form: a row that never stops moving ---------- */
  const lview = $("#longsView"), row = $("#longsRow"), film_ = $("#film");
  let loff = 0, lvel = 0, ldrag = null, lmoved = false, lset = 0;
  function buildLongs() {
    lset = 0; loff = 0; lvel = 0; row.style.transform = "";
    const solo = longs.length === 1;
    row.classList.toggle("is-solo", solo); row.classList.toggle("wrap", solo);
    if (!longs.length) { row.innerHTML = ""; return; }
    // enough copies to fill a very wide screen while one full set slides out
    const n = solo ? 1 : longs.length * (1 + Math.ceil(9 / longs.length));
    row.innerHTML = Array.from({ length: n }, (_, i) => {
      const k = i % longs.length, x = longs[k];
      return `<button type="button" class="lcard" data-i="${k}" style="${bg(x, k)}"${i >= longs.length ? ' tabindex="-1" aria-hidden="true"' : ""}>${img(x)}<span class="rcard__p">${I.play}</span><span class="lcard__t"><span>${brand(x)}</span><b>${esc(x.t)}</b></span></button>`;
    }).join("");
    if (!solo) sizeLongs();
  }
  // width of one full set of films, so the jump back is invisible
  function sizeLongs() {
    const a = row.children[0], b = row.children[longs.length];
    lset = a && b ? b.offsetLeft - a.offsetLeft : 0; placeLongs();
  }
  function placeLongs() {
    if (!lset) return;
    row.style.transform = `translate3d(${-(((-loff % lset) + lset) % lset)}px,0,0)`;
  }
  lview.addEventListener("pointerdown", (e) => { lmoved = false; if (e.button || !lset) return; ldrag = { x: e.clientX, off: loff, last: e.clientX, t: e.timeStamp }; lvel = 0; });
  addEventListener("pointermove", (e) => {
    if (!ldrag) return;
    const dx = e.clientX - ldrag.x;
    if (Math.abs(dx) > 6) { lmoved = true; lview.classList.add("is-drag"); }
    if (lmoved) { loff = ldrag.off + dx; lvel = (e.clientX - ldrag.last) / Math.max(1, e.timeStamp - ldrag.t); ldrag.last = e.clientX; ldrag.t = e.timeStamp; placeLongs(); }
  });
  const ldrop = () => { ldrag = null; lview.classList.remove("is-drag"); };
  addEventListener("pointerup", ldrop); addEventListener("pointercancel", ldrop);
  // keyboard focus brings the film to the left edge
  row.addEventListener("focusin", (e) => {
    const el = e.target.closest(".lcard");
    if (el && lset && el.matches(":focus-visible")) { loff = -el.offsetLeft + 24; lvel = 0; placeLongs(); }
    lview.scrollLeft = 0;
  });
  row.addEventListener("click", (e) => {
    const el = e.target.closest(".lcard"); if (!el || (lmoved && e.detail !== 0)) return;
    const x = longs[el.dataset.i];
    if (pplay) setPhone(false);
    $("#filmScreen").innerHTML = film(x);
    const v = $("#filmScreen video"); v.controls = true; v.setAttribute("aria-label", x.t);
    film_.showModal(); v.play().catch(() => {});
  });
  $("#filmClose").addEventListener("click", () => film_.close());
  film_.addEventListener("click", (e) => { if (e.target === film_) film_.close(); });
  film_.addEventListener("close", () => { const v = $("#filmScreen video"); if (v) { v.pause(); v.removeAttribute("src"); v.load(); } $("#filmScreen").innerHTML = ""; });

  /* ---------- run only while on screen ---------- */
  let seen = false, last = 0;
  new IntersectionObserver(([e]) => {
    const was = seen; seen = e.isIntersecting;
    if (seen && !was) { last = performance.now(); requestAnimationFrame(tick); }
    if (!seen && pplay) setPhone(false);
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
    if (lset) {
      if (!ldrag) { loff += (lvel - (still ? 0 : .05)) * d; lvel *= Math.pow(.995, d); placeLongs(); }
    }
    requestAnimationFrame(tick);
  }
  function build() {
    closePhone();
    [...tabs.children].forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === cur));
    const f = (x) => cur === "all" || x.b === cur;
    reels = W.reels.filter(f); longs = W.longs.filter(f);
    $("#workReels").hidden = !reels.length; $("#workLongs").hidden = !longs.length;
    off = 0; vel = 0; buildRing(); buildLongs();
  }
  build();
  addEventListener("resize", () => { if (reels.length) measure(); if (longs.length > 1) sizeLongs(); });
})();
