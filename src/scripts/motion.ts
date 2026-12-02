/**
 * Site-wide motion: scroll reveals, card spotlights, magnetic buttons and
 * count-up numbers. Everything is progressive: without JS (or with
 * prefers-reduced-motion) content is simply shown in its final state.
 */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function initReveals() {
  const els = document.querySelectorAll<HTMLElement>("[data-reveal]");
  if (!els.length) return;
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-revealed"));
    return;
  }
  document.documentElement.classList.add("motion-ready");
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-revealed");
        io.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  els.forEach((el) => {
    // Already on screen at load: reveal on the next frame so the transition runs.
    io.observe(el);
  });
}

function initSpotlights() {
  document.addEventListener(
    "pointermove",
    (e) => {
      const target = (e.target as Element | null)?.closest?.<HTMLElement>(".spotlight");
      if (!target) return;
      const r = target.getBoundingClientRect();
      target.style.setProperty("--mx", `${e.clientX - r.left}px`);
      target.style.setProperty("--my", `${e.clientY - r.top}px`);
    },
    { passive: true },
  );
}

function initMagnetic() {
  if (reduceMotion.matches || !window.matchMedia("(pointer: fine)").matches) return;
  document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
    const strength = Number(el.dataset.magnetic) || 0.25;
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * strength;
      const y = (e.clientY - (r.top + r.height / 2)) * strength;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  });
}

function initParallax() {
  const els = document.querySelectorAll<HTMLElement>("[data-parallax]");
  if (!els.length || reduceMotion.matches) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      const depth = Number(el.dataset.parallax) || 0.1;
      const offset = (r.top + r.height / 2 - vh / 2) * -depth;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    });
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();
}

function initCounters() {
  const els = document.querySelectorAll<HTMLElement>("[data-count]");
  if (!els.length) return;
  const run = (el: HTMLElement) => {
    const end = Number(el.dataset.count);
    if (reduceMotion.matches || !Number.isFinite(end)) {
      el.textContent = el.dataset.count ?? "";
      return;
    }
    const duration = 1400;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = String(Math.round(end * eased));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (!("IntersectionObserver" in window)) {
    els.forEach(run);
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        run(entry.target as HTMLElement);
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.5 },
  );
  els.forEach((el) => io.observe(el));
}

/** Copy buttons: `<button data-copy="text">` or `data-copy-target="#id"`. */
function initCopyButtons() {
  document.addEventListener("click", async (e) => {
    const btn = (e.target as Element | null)?.closest?.<HTMLButtonElement>("[data-copy],[data-copy-target]");
    if (!btn) return;
    let text = btn.dataset.copy ?? "";
    if (!text && btn.dataset.copyTarget) {
      text = document.querySelector(btn.dataset.copyTarget)?.textContent ?? "";
    }
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text.trimEnd());
      btn.dataset.copied = "true";
      setTimeout(() => delete btn.dataset.copied, 1500);
    } catch {
      // clipboard unavailable: the text stays selectable
    }
  });
}

initReveals();
initSpotlights();
initMagnetic();
initParallax();
initCounters();
initCopyButtons();
