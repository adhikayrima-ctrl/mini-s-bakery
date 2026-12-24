/**
 * Mini's Bakery — Native Motion & Scroll Choreography Module
 * Pure Vanilla ES6+, Web Animations API (WAAPI), IntersectionObserver, and requestAnimationFrame.
 * Adapted from Telo3 AI motion-easing, scroll-scenes, cinematic-systems & cursor-choreography patterns.
 * Resting state stays visible in CSS; WAAPI handles smooth entrance choreography.
 */

(function () {
  "use strict";

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointerQuery = window.matchMedia(
    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
  );

  // 1. Semantic Scroll Reveal Controller (Telo3 mountReveal + stagger + clip-path wipes via WAAPI)
  function createRevealController() {
    let io = null;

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
            { clipPath: "inset(10% 0 0 0)", opacity: 0.78, transform: "translateY(12px)" },
            { clipPath: "inset(0 0 0 0)", opacity: 1, transform: "translateY(0)" }
          ],
          {
            duration: 820,
            delay: delayMs,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            fill: "both"
          }
        );
        const img = el.querySelector("img");
        if (img) {
          img.animate(
            [{ transform: "scale(1.05)" }, { transform: "scale(1)" }],
            {
              duration: 900,
              delay: delayMs,
              easing: "cubic-bezier(0.19, 1, 0.22, 1)",
              fill: "both"
            }
          );
        }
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

      const isCard = el.classList.contains("product-card") || el.classList.contains("hamper-card") || el.classList.contains("testimonial-card");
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

  // 2. Top Header Reading Progress Rail
  function mountScrollProgress() {
    const rail = document.getElementById("scrollProgressRail");
    if (!rail) return () => {};

    let raf = 0;
    const update = () => {
      raf = 0;
      const docEl = document.documentElement;
      const maxScroll = docEl.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      rail.style.transform = `scaleX(${progress.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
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

  // 4. Bounded Parallax Depth & Subtle Scroll-Driven Showcase Scale
  function mountScrollDepth(root = document, maxOffset = 20) {
    const layers = Array.from(root.querySelectorAll("[data-depth]"));
    const zoomTargets = Array.from(root.querySelectorAll("[data-scroll-zoom] img"));
    if (!layers.length && !zoomTargets.length) return () => {};

    let raf = 0;

    const reset = () => {
      layers.forEach((el) => {
        el.style.transform = "";
      });
      zoomTargets.forEach((img) => {
        img.style.transform = "";
      });
    };

    const tick = () => {
      raf = 0;
      if (!finePointerQuery.matches || window.innerWidth < 1020) {
        reset();
        return;
      }
      const mid = window.innerHeight / 2;

      layers.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > window.innerHeight + 120) return;
        const offset = (rect.top + rect.height / 2 - mid) / mid;
        const depth = parseFloat(el.dataset.depth) || 0.14;
        const y = Math.max(-maxOffset, Math.min(maxOffset, -offset * maxOffset * depth * 2));
        el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      });

      zoomTargets.forEach((img) => {
        const rect = img.getBoundingClientRect();
        if (rect.bottom < -80 || rect.top > window.innerHeight + 80) return;
        const dist = Math.abs(rect.top + rect.height / 2 - mid) / mid;
        const scale = 1 + Math.max(0, 1 - Math.min(1, dist)) * 0.025;
        img.style.transform = `scale(${scale.toFixed(4)})`;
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
      reset();
    };
  }

  // 5. Soft Local Pointer Spotlight (Telo3 mountPointerField)
  function mountPointerField(surface) {
    if (!surface) return () => {};
    const controller = new AbortController();
    const opts = { passive: true, signal: controller.signal };
    let raf = 0;
    let latest = null;

    const reset = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      latest = null;
      surface.style.setProperty("--fx-x", "50%");
      surface.style.setProperty("--fx-y", "50%");
      surface.style.setProperty("--fx-active", "0");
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
    mountScrollProgress();
    mountActiveNav();
    mountScrollDepth(document);
    window.BAKERY_FX.mountPointerFields(document);
    document.querySelectorAll("[data-magnetic]").forEach((el) => mountMagnetic(el));
    revealCtrl.observe(document);
  });
})();
