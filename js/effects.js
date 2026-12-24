/**
 * Mini's Bakery — Telo3 AI Scroll-to-Explore & Custom Cursor Engine
 * Pure Vanilla ES6+, Web Animations API (WAAPI), IntersectionObserver & requestAnimationFrame.
 * Zero external libraries; full prefers-reduced-motion and touch-device fallbacks.
 */

(function () {
  "use strict";

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointerQuery = window.matchMedia(
    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)"
  );

  // 1. Telo3 Custom Cursor Core (Dot + Velocity-Stretched Ring + Contextual Labels)
  function mountCursorCore() {
    if (!finePointerQuery.matches) return () => {};

    const doc = document;
    const html = doc.documentElement;
    const ctrl = new AbortController();
    const sig = { passive: true, signal: ctrl.signal };

    const layer = doc.createElement("div");
    layer.className = "bakery-cursor-layer";
    layer.setAttribute("aria-hidden", "true");

    const ring = doc.createElement("div");
    ring.className = "bakery-cursor-ring";
    const labelEl = doc.createElement("span");
    labelEl.className = "bakery-cursor-label";
    ring.appendChild(labelEl);

    const dot = doc.createElement("div");
    dot.className = "bakery-cursor-dot";

    layer.append(ring, dot);
    doc.body.appendChild(layer);
    html.classList.add("has-bakery-cursor");

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let dx = tx;
    let dy = ty;
    let rx = tx;
    let ry = ty;
    let px = tx;
    let py = ty;
    let angle = 0;
    let press = 0;
    let raf = 0;
    let seen = false;
    let disposed = false;

    const nativeSelector = "input, textarea, select, [contenteditable], .modal.open";

    function frame() {
      raf = 0;
      if (disposed) return;

      dx += (tx - dx) * 0.42;
      dy += (ty - dy) * 0.42;
      rx += (tx - rx) * 0.18;
      ry += (ty - ry) * 0.18;

      const vx = tx - px;
      const vy = ty - py;
      px = tx;
      py = ty;

      const speed = Math.min(1, Math.hypot(vx, vy) / 42);
      if (speed > 0.025) {
        const targetAngle = (Math.atan2(vy, vx) * 180) / Math.PI;
        const delta = ((targetAngle - angle + 540) % 360) - 180;
        angle += delta * 0.22;
      }

      press = Math.max(0, press - 0.09);
      const isMorph = ring.classList.contains("is-labeled");
      const stretch = isMorph ? 1 : 1 + speed * 0.35;

      dot.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(1 - press * 0.35).toFixed(3)})`;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${angle.toFixed(1)}deg) scale(${(stretch - press * 0.2).toFixed(3)}, ${(1 / stretch + press * 0.08).toFixed(3)})`;

      if (Math.hypot(tx - rx, ty - ry) > 0.4 || speed > 0.02 || press > 0) {
        raf = window.requestAnimationFrame(frame);
      }
    }

    function kick() {
      if (!raf && !disposed) raf = window.requestAnimationFrame(frame);
    }

    function onMove(e) {
      if (e.pointerType === "touch") {
        layer.classList.remove("is-visible");
        return;
      }
      if (e.target && e.target.closest && e.target.closest(nativeSelector)) {
        layer.classList.remove("is-visible");
        return;
      }
      tx = e.clientX;
      ty = e.clientY;
      if (!seen) {
        seen = true;
        dx = rx = px = tx;
        dy = ry = py = ty;
      }
      layer.classList.add("is-visible");
      kick();
    }

    function onOver(e) {
      const t = e.target;
      if (t && t.closest && t.closest(nativeSelector)) {
        layer.classList.remove("is-visible");
        ring.classList.remove("is-labeled", "is-interactive");
        labelEl.textContent = "";
        return;
      }

      const cursorEl = t && t.closest ? t.closest("[data-cursor]") : null;
      const customLabel = cursorEl ? cursorEl.getAttribute("data-cursor") : "";

      if (customLabel) {
        ring.classList.add("is-labeled");
        ring.classList.remove("is-interactive");
        labelEl.textContent = customLabel;
      } else if (t && t.closest && t.closest("a, button, summary, label.addon-chip, .faq-trigger")) {
        ring.classList.remove("is-labeled");
        ring.classList.add("is-interactive");
        labelEl.textContent = "";
      } else {
        ring.classList.remove("is-labeled", "is-interactive");
        labelEl.textContent = "";
      }
      kick();
    }

    function onDown() {
      press = 1;
      kick();
    }

    function hide() {
      layer.classList.remove("is-visible");
    }

    function cleanup() {
      if (disposed) return;
      disposed = true;
      ctrl.abort();
      if (raf) window.cancelAnimationFrame(raf);
      html.classList.remove("has-bakery-cursor");
      layer.remove();
    }

    doc.addEventListener("pointermove", onMove, sig);
    doc.addEventListener("pointerover", onOver, sig);
    doc.addEventListener("pointerdown", onDown, sig);
    doc.addEventListener("pointerleave", hide, sig);
    window.addEventListener("blur", hide, { signal: ctrl.signal });
    finePointerQuery.addEventListener("change", () => {
      if (!finePointerQuery.matches) cleanup();
    }, { signal: ctrl.signal });

    return cleanup;
  }

  // 2. Semantic Scroll Reveal Controller (Words Split + Curtain Wipe + Staggered Cards via WAAPI)
  function createRevealController() {
    let io = null;

    function animateWords(el, delayMs) {
      const originalText = el.textContent;
      if (!originalText.trim()) return;
      el.setAttribute("aria-label", originalText);

      const frag = document.createDocumentFragment();
      const inners = [];

      originalText.split(/(\s+)/).forEach((token) => {
        if (/^\s+$/.test(token)) {
          frag.appendChild(document.createTextNode(token));
          return;
        }
        const clip = document.createElement("span");
        clip.className = "w-clip";
        const inner = document.createElement("span");
        inner.className = "w-inner";
        inner.textContent = token;
        clip.appendChild(inner);
        frag.appendChild(clip);
        inners.push(inner);
      });

      el.replaceChildren(frag);
      inners.forEach((inner, i) => {
        inner.animate(
          [
            { opacity: 0, transform: "translateY(105%) rotate(1.5deg)" },
            { opacity: 1, transform: "translateY(0) rotate(0deg)" }
          ],
          {
            duration: 680,
            delay: delayMs + Math.min(i * 42, 260),
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            fill: "both"
          }
        );
      });

      // Restore clean plain text node after animation settles so DOM remains crisp
      window.setTimeout(() => {
        if (el.isConnected) el.textContent = originalText;
      }, delayMs + Math.min(inners.length * 42, 260) + 720);
    }

    function animateElement(el, delayMs) {
      if (el.dataset.fxRevealed) return;
      el.dataset.fxRevealed = "1";
      el.classList.add("is-in");

      if (reducedMotionQuery.matches || typeof el.animate !== "function") return;

      const revealMode = el.getAttribute("data-reveal");
      const wipeMode = el.getAttribute("data-wipe");

      if (wipeMode !== null) {
        el.animate(
          [
            { clipPath: "inset(12% 0 0 0)", opacity: 0.78, transform: "translateY(12px)" },
            { clipPath: "inset(0 0 0 0)", opacity: 1, transform: "translateY(0)" }
          ],
          {
            duration: 840,
            delay: delayMs,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            fill: "both"
          }
        );
        const img = el.querySelector("img");
        if (img) {
          img.animate(
            [{ transform: "scale(1.06)" }, { transform: "scale(1)" }],
            {
              duration: 940,
              delay: delayMs,
              easing: "cubic-bezier(0.19, 1, 0.22, 1)",
              fill: "both"
            }
          );
        }
        return;
      }

      if (revealMode === "words") {
        animateWords(el, delayMs);
        return;
      }

      if (revealMode === "rise") {
        const children = Array.from(el.children);
        if (children.length) {
          children.forEach((child, i) => {
            child.animate(
              [
                { opacity: 0, transform: "translateY(12px)" },
                { opacity: 1, transform: "translateY(0)" }
              ],
              {
                duration: 540,
                delay: delayMs + Math.min(i * 65, 240),
                easing: "cubic-bezier(0.16, 1, 0.3, 1)",
                fill: "both"
              }
            );
          });
          return;
        }
      }

      const isCard =
        el.classList.contains("product-card") ||
        el.classList.contains("hamper-card") ||
        el.classList.contains("testimonial-card");

      el.animate(
        isCard
          ? [
              { opacity: 0, transform: "translateY(18px) scale(0.985)" },
              { opacity: 1, transform: "translateY(0) scale(1)" }
            ]
          : [
              { opacity: 0, transform: "translateY(16px)" },
              { opacity: 1, transform: "translateY(0)" }
            ],
        {
          duration: isCard ? 660 : 620,
          delay: delayMs,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
          fill: "both"
        }
      );
    }

    function showAll(root = document) {
      root.querySelectorAll("[data-reveal], [data-wipe]").forEach((el) => {
        el.dataset.fxRevealed = "1";
        el.classList.add("is-in");
      });
    }

    function observe(root = document) {
      const targets = Array.from(root.querySelectorAll("[data-reveal], [data-wipe]"));
      if (!targets.length) return;

      if (reducedMotionQuery.matches || !("IntersectionObserver" in window)) {
        showAll(root);
        return;
      }

      if (!io) {
        io = new IntersectionObserver(
          (entries) => {
            const perParent = new Map();
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              const parent = entry.target.parentElement || document.body;
              if (!perParent.has(parent)) perParent.set(parent, []);
              perParent.get(parent).push(entry.target);
              io.unobserve(entry.target);
            });

            perParent.forEach((els) => {
              els.forEach((el, idx) => {
                animateElement(el, Math.min(idx * 55, 220));
              });
            });
          },
          { threshold: 0.08, rootMargin: "0px 0px -3% 0px" }
        );
      }

      targets.forEach((el) => {
        if (!el.dataset.fxRevealed) {
          io.observe(el);
        }
      });
    }

    reducedMotionQuery.addEventListener("change", () => {
      if (reducedMotionQuery.matches) showAll(document);
    });

    return { observe, showAll };
  }

  // 3. Active Section Navigation Tracking
  function mountActiveNav() {
    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    if (!navLinks.length || !("IntersectionObserver" in window)) return () => {};

    const sections = navLinks
      .map((link) => {
        const id = link.getAttribute("href").slice(1);
        return { link, el: document.getElementById(id) };
      })
      .filter((item) => item.el);

    const clearAll = () => navLinks.forEach((l) => l.classList.remove("is-active"));

    const onScrollTop = () => {
      if (window.scrollY < 180) clearAll();
    };
    window.addEventListener("scroll", onScrollTop, { passive: true });

    const io = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 180) {
          clearAll();
          return;
        }
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          clearAll();
          const match = sections.find((s) => s.el === entry.target);
          if (match) match.link.classList.add("is-active");
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach((s) => io.observe(s.el));
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScrollTop);
    };
  }

  // 4. Unified Scroll Choreography Engine (Progress Rail + Scroll Cue + Parallax + Typography Drift)
  function mountScrollChoreography(root = document, maxOffset = 20) {
    const rail = document.getElementById("scrollProgressRail");
    const cue = document.getElementById("scrollExploreCue");
    const layers = Array.from(root.querySelectorAll("[data-depth]"));
    const zoomTargets = Array.from(root.querySelectorAll("[data-scroll-zoom] img"));
    const scenes = Array.from(root.querySelectorAll("[data-scroll-scene]"));

    scenes.forEach((scene) => {
      scene.querySelectorAll("[data-scroll-x]").forEach((el) => {
        el.style.setProperty("--scroll-x-dir", el.getAttribute("data-scroll-x") || "1");
      });
    });

    let raf = 0;

    const resetTransforms = () => {
      layers.forEach((el) => {
        el.style.transform = "";
      });
      zoomTargets.forEach((img) => {
        img.style.transform = "";
      });
      scenes.forEach((scene) => {
        scene.style.setProperty("--scroll-p", "0.5");
      });
    };

    const tick = () => {
      raf = 0;
      const winH = window.innerHeight;
      const docEl = document.documentElement;
      const maxScroll = docEl.scrollHeight - winH;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;

      if (rail) {
        rail.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      if (cue) {
        cue.classList.toggle("is-hidden", window.scrollY > 110);
      }

      if (!finePointerQuery.matches || window.innerWidth < 1020) {
        resetTransforms();
        return;
      }

      const mid = winH / 2;

      layers.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > winH + 120) return;
        const offset = (rect.top + rect.height / 2 - mid) / mid;
        const depth = parseFloat(el.dataset.depth) || 0.14;
        const y = Math.max(-maxOffset, Math.min(maxOffset, -offset * maxOffset * depth * 2));
        el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      });

      zoomTargets.forEach((img) => {
        const rect = img.getBoundingClientRect();
        if (rect.bottom < -80 || rect.top > winH + 80) return;
        const dist = Math.abs(rect.top + rect.height / 2 - mid) / mid;
        const scale = 1 + Math.max(0, 1 - Math.min(1, dist)) * 0.025;
        img.style.transform = `scale(${scale.toFixed(4)})`;
      });

      scenes.forEach((scene) => {
        const rect = scene.getBoundingClientRect();
        if (rect.bottom < -60 || rect.top > winH + 60) return;
        const p = Math.min(1, Math.max(0, (winH - rect.top) / (winH + rect.height)));
        scene.style.setProperty("--scroll-p", p.toFixed(3));
      });
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    finePointerQuery.addEventListener("change", onScroll);
    tick();

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      resetTransforms();
    };
  }

  // 5. Soft Local Pointer Spotlight & Subtle Lead Card Tilt (Telo3 mountPointerField)
  function mountPointerField(surface) {
    if (!surface) return () => {};
    const controller = new AbortController();
    const opts = { passive: true, signal: controller.signal };
    const isTilt = surface.hasAttribute("data-tilt");
    let raf = 0;
    let latest = null;

    const reset = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      latest = null;
      surface.style.setProperty("--fx-x", "50%");
      surface.style.setProperty("--fx-y", "50%");
      surface.style.setProperty("--fx-active", "0");
      if (isTilt) {
        surface.style.setProperty("--fx-rx", "0deg");
        surface.style.setProperty("--fx-ry", "0deg");
      }
    };

    const paint = () => {
      raf = 0;
      if (!latest || !finePointerQuery.matches) {
        reset();
        return;
      }
      const rect = surface.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(0, Math.min(1, (latest.x - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (latest.y - rect.top) / rect.height));
      surface.style.setProperty("--fx-x", `${(nx * 100).toFixed(1)}%`);
      surface.style.setProperty("--fx-y", `${(ny * 100).toFixed(1)}%`);
      surface.style.setProperty("--fx-active", "1");
      if (isTilt) {
        surface.style.setProperty("--fx-rx", `${(-(ny - 0.5) * 4.2).toFixed(2)}deg`);
        surface.style.setProperty("--fx-ry", `${((nx - 0.5) * 4.2).toFixed(2)}deg`);
      }
    };

    surface.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch" || !finePointerQuery.matches) {
          reset();
          return;
        }
        latest = { x: e.clientX, y: e.clientY };
        if (!raf) raf = window.requestAnimationFrame(paint);
      },
      opts
    );

    ["pointerleave", "pointercancel", "focusin"].forEach((ev) => {
      surface.addEventListener(ev, reset, opts);
    });
    finePointerQuery.addEventListener("change", reset, { signal: controller.signal });
    reset();

    return () => {
      controller.abort();
      reset();
    };
  }

  // 6. Subtle Magnetic CTA Pull (Hit area stays stable)
  function mountMagnetic(el, { strength = 0.2, radius = 84 } = {}) {
    if (!el) return () => {};
    const visual = el.querySelector("[data-magnetic-visual]") || el;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;

    const loop = () => {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      visual.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      if (Math.hypot(tx - cx, ty - cy) > 0.15) {
        raf = window.requestAnimationFrame(loop);
      } else {
        raf = 0;
        if (tx === 0 && ty === 0) visual.style.transform = "";
      }
    };

    const onMove = (e) => {
      if (!finePointerQuery.matches) return;
      const r = el.getBoundingClientRect();
      const mx = e.clientX - (r.left + r.width / 2);
      const my = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(mx, my) < radius) {
        tx = mx * strength;
        ty = my * strength;
      } else {
        tx = 0;
        ty = 0;
      }
      if (!raf) raf = window.requestAnimationFrame(loop);
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      if (!raf) raf = window.requestAnimationFrame(loop);
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave, { passive: true });

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      visual.style.transform = "";
    };
  }

  // Initialize all native motion modules
  const revealCtrl = createRevealController();

  window.BAKERY_FX = {
    observeReveals: (root) => revealCtrl.observe(root),
    mountPointerFields: (root = document) => {
      root.querySelectorAll("[data-fx]").forEach((surface) => {
        if (!surface.dataset.fxMounted) {
          surface.dataset.fxMounted = "1";
          mountPointerField(surface);
        }
      });
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    mountCursorCore();
    mountActiveNav();
    mountScrollChoreography(document);
    window.BAKERY_FX.mountPointerFields(document);
    document.querySelectorAll("[data-magnetic]").forEach((el) => mountMagnetic(el));
    revealCtrl.observe(document);
  });
})();
