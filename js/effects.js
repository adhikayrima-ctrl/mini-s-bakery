/**
 * Mini's Bakery — Telo3 AI Desktop 3-Phase Scroll Choreography Engine
 * Pure Vanilla ES6+, IntersectionObserver, WAAPI & single-RAF scroll-scrub engine.
 * Every major desktop section supports continuous, bidirectional Entering / Active / Exiting phases.
 * Mobile & reduced-motion viewports preserve static, untouched flow.
 */

(function () {
  "use strict";

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const desktopMotionQuery = window.matchMedia(
    "(min-width: 1020px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
  );
  const mobileMotionQuery = window.matchMedia(
    "(max-width: 1019px) and (prefers-reduced-motion: no-preference)"
  );
  const finePointerQuery = window.matchMedia(
    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)"
  );

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const smoothstep = (t) => t * t * (3 - 2 * t);

  // 1. Telo3 Scene Hue Travel (mountSceneHue)
  function mountSceneHue() {
    if (reducedMotionQuery.matches || !("IntersectionObserver" in window)) return () => {};
    const scenes = Array.from(document.querySelectorAll("[data-scene]"));
    if (!scenes.length) return () => {};

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const bg = entry.target.getAttribute("data-bg");
          if (bg) document.documentElement.style.setProperty("--scene-bg", bg);
        });
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0 }
    );

    scenes.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }

  // 2. Telo3 Active Section Navigation Tracking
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

  // 3. Telo3 Accessible Split-Word Hero Reveal (creative-stack.md pattern)
  function mountHeroWordSplit() {
    const title = document.querySelector(".hero-title");
    if (!title || !desktopMotionQuery.matches || title.dataset.splitDone) return;
    title.dataset.splitDone = "1";

    const fullText = title.textContent.replace(/\s+/g, " ").trim();
    title.setAttribute("aria-label", fullText);

    const originalNodes = Array.from(title.childNodes);
    const fragment = document.createDocumentFragment();
    const inners = [];

    function appendWrappedWords(text, extraClass) {
      const tokens = text.split(/(\s+)/);
      for (const token of tokens) {
        if (!token) continue;
        if (/^\s+$/.test(token)) {
          fragment.appendChild(document.createTextNode(" "));
          continue;
        }
        const clip = document.createElement("span");
        clip.className = "w-clip";
        clip.setAttribute("aria-hidden", "true");

        const inner = document.createElement("span");
        inner.className = extraClass ? `w-inner ${extraClass}` : "w-inner";
        inner.textContent = token;

        clip.appendChild(inner);
        fragment.appendChild(clip);
        inners.push(inner);
      }
    }

    originalNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        appendWrappedWords(node.textContent, "");
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        appendWrappedWords(node.textContent, node.className || "");
      }
    });

    title.replaceChildren(fragment);

    inners.forEach((el, idx) => {
      if (typeof el.animate === "function") {
        el.animate(
          [
            { transform: "translate3d(0, 112%, 0) rotate(2.5deg)" },
            { transform: "translate3d(0, 0%, 0) rotate(0deg)" }
          ],
          {
            duration: 840,
            delay: idx * 55,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            fill: "both"
          }
        );
      }
    });
  }

  // 4. Telo3 Tabular Ledger Counters (Swiss International pattern)
  function mountLedgerCounters() {
    const counters = Array.from(document.querySelectorAll("[data-count-to]"));
    if (!counters.length || reducedMotionQuery.matches || !("IntersectionObserver" in window)) return () => {};

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          io.unobserve(el);

          const target = parseFloat(el.getAttribute("data-count-to")) || 0;
          const decimals = parseInt(el.getAttribute("data-count-decimals") || "0", 10);
          const suffix = el.getAttribute("data-count-suffix") || "";
          const start = performance.now();
          const duration = 850;

          function step(now) {
            const t = clamp01((now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            const val = target * eased;
            const formatted =
              decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString("en-IN");
            el.textContent = `${formatted}${suffix}`;
            if (t < 1) window.requestAnimationFrame(step);
          }

          window.requestAnimationFrame(step);
        });
      },
      { threshold: 0.35 }
    );

    counters.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }

  // 5. Continuous Desktop 3-Phase Scroll Choreography Engine (Entering -> Active -> Exiting)
  function createScrollEngine() {
    const rail = document.getElementById("scrollProgressRail");
    const cue = document.getElementById("scrollExploreCue");

    const heroSection = document.querySelector(".hero");
    const heroCopy = document.querySelector(".hero-copy-col");
    const heroArch = document.querySelector(".hero-arch-plate");
    const heroInset = document.querySelector(".hero-inset-plate");
    const heroLedger = document.querySelector(".hero-ledger");

    const catalogControls = document.querySelector(".catalog-controls");
    const summaryCard = document.querySelector(".summary-card");
    const bulkFormWrap = document.querySelector(".bulk-form-wrap");
    const aboutCopyItems = Array.from(document.querySelectorAll(".about-copy > *"));

    let splitHeads = [];
    let cards = [];
    let mediaClips = [];
    let blocks = [];
    let specItems = [];
    let wipes = [];
    let quotes = [];
    let quoteCards = [];
    let faqItems = [];
    let contactCards = [];
    let depthLayers = [];
    let zoomImages = [];
    let footerWordmark = null;

    let raf = 0;

    function collectTargets() {
      splitHeads = Array.from(document.querySelectorAll("[data-scroll-scene]"));
      cards = Array.from(document.querySelectorAll("[data-scrub-card]"));
      mediaClips = Array.from(document.querySelectorAll("[data-scrub-media]"));
      blocks = Array.from(document.querySelectorAll("[data-scrub-block]"));
      specItems = Array.from(document.querySelectorAll("[data-scrub-list] li"));
      wipes = Array.from(document.querySelectorAll("[data-scrub-wipe]"));
      quotes = Array.from(document.querySelectorAll("[data-scrub-quote]"));
      quoteCards = Array.from(document.querySelectorAll("[data-scrub-quote-card]"));
      faqItems = Array.from(document.querySelectorAll(".faq-item"));
      contactCards = Array.from(document.querySelectorAll(".contact-card"));
      depthLayers = Array.from(document.querySelectorAll("[data-depth]"));
      zoomImages = Array.from(document.querySelectorAll("[data-scroll-zoom] img"));
      footerWordmark = document.querySelector(".footer-wordmark");

      splitHeads.forEach((scene) => {
        scene.querySelectorAll("[data-scroll-x]").forEach((el) => {
          el.style.setProperty("--scroll-x-dir", el.getAttribute("data-scroll-x") || "1");
        });
      });

      cards.forEach((card, i) => {
        // Assign lateral direction for twin hamper wing slides and visual cards
        card.style.setProperty("--dir", i % 2 === 1 ? "-1" : "1");
      });

      quoteCards.forEach((card, i) => {
        card.style.setProperty("--dir", i % 2 === 0 ? "-1" : "1");
      });
    }

    /**
     * Evaluates a target element into bidirectional 3-phase normalized values:
     * - inVal  (0..1): 0 below bottom edge -> 1 as top reaches comfortable active height
     * - outVal (0..1): 0 throughout readable viewport presence -> 1 only once bottom passes upper exit zone
     */
    function threePhase(el, winH, { enterOffset = 0, exitOffset = 0, exitTopRatio = 0.24 } = {}) {
      const r = el.getBoundingClientRect();
      const enterStart = winH * (0.98 + enterOffset);
      const enterEnd = winH * (0.64 + enterOffset * 0.45);
      const rawIn = enterStart > enterEnd ? (enterStart - r.top) / (enterStart - enterEnd) : 1;
      const inVal = smoothstep(clamp01(rawIn));

      const exitStart = winH * (exitTopRatio - exitOffset * 0.03);
      const exitEnd = -winH * 0.08;
      const rawOut = exitStart > exitEnd ? (exitStart - r.bottom) / (exitStart - exitEnd) : 0;
      const outVal = smoothstep(clamp01(rawOut));

      return { inVal, outVal, rect: r };
    }

    function applyPhase(el, inVal, outVal) {
      el.style.setProperty("--in", inVal.toFixed(3));
      el.style.setProperty("--out", outVal.toFixed(3));
    }

    function resetAllToNeutral() {
      const phased = [
        ...splitHeads,
        ...cards,
        ...mediaClips,
        ...blocks,
        ...specItems,
        ...wipes,
        ...quotes,
        ...quoteCards,
        ...faqItems,
        ...contactCards,
        ...aboutCopyItems,
        catalogControls,
        summaryCard,
        bulkFormWrap,
        footerWordmark,
        heroCopy,
        heroArch,
        heroInset,
        heroLedger
      ].filter(Boolean);

      phased.forEach((el) => {
        el.style.setProperty("--in", "1");
        el.style.setProperty("--out", "0");
      });

      if (heroSection) heroSection.style.setProperty("--hero-out", "0");
      depthLayers.forEach((el) => {
        el.style.setProperty("--depth-y", "0px");
        el.style.transform = "";
      });
      zoomImages.forEach((img) => (img.style.transform = ""));
    }

    function tick() {
      raf = 0;
      const winH = window.innerHeight || 900;
      const docEl = document.documentElement;
      const maxScroll = docEl.scrollHeight - winH;
      const scrollY = window.scrollY;
      const docProgress = maxScroll > 0 ? clamp01(scrollY / maxScroll) : 0;

      if (rail) rail.style.transform = `scaleX(${docProgress.toFixed(4)})`;
      if (cue) cue.classList.toggle("is-hidden", scrollY > 90);

      // Mobile & reduced motion: preserve native untouched layout
      if (!desktopMotionQuery.matches) {
        resetAllToNeutral();
        return;
      }

      // 1. Hero Exit Choreography (Entering handled on load; smooth bidirectional Exit on scroll)
      if (heroSection) {
        const hr = heroSection.getBoundingClientRect();
        const heroOut = smoothstep(clamp01(-hr.top / Math.max(360, hr.height * 0.72)));
        heroSection.style.setProperty("--hero-out", heroOut.toFixed(4));
        if (heroCopy) applyPhase(heroCopy, 1, heroOut);
        if (heroArch) applyPhase(heroArch, 1, heroOut);
        if (heroInset) applyPhase(heroInset, 1, heroOut);
        if (heroLedger) applyPhase(heroLedger, 1, heroOut);
      }

      // 2. Bounded Depth & Image Zoom (Hero & About arch frames)
      const mid = winH / 2;
      depthLayers.forEach((el) => {
        if (el === heroArch || el === heroInset) return;
        const r = el.getBoundingClientRect();
        if (r.bottom < -120 || r.top > winH + 120) return;
        const off = (r.top + r.height / 2 - mid) / mid;
        const depth = parseFloat(el.dataset.depth) || 0.14;
        const y = Math.max(-24, Math.min(24, -off * 24 * depth * 2));
        el.style.setProperty("--depth-y", `${y.toFixed(2)}px`);
      });

      zoomImages.forEach((img) => {
        const r = img.getBoundingClientRect();
        if (r.bottom < -80 || r.top > winH + 80) return;
        const dist = Math.abs(r.top + r.height / 2 - mid) / mid;
        const scale = 1 + (1 - Math.min(1, dist)) * 0.035;
        img.style.transform = `scale(${scale.toFixed(4)})`;
      });

      // 3. Split Section Headings (Horizontal opposing entry -> centered active -> smooth exit)
      splitHeads.forEach((scene) => {
        const p = threePhase(scene, winH, { enterOffset: 0.01, exitOffset: 0, exitTopRatio: 0.15 });
        applyPhase(scene, p.inVal, p.outVal);
      });

      // 4. Catalogue Controls & Product Cards + Asymmetric Hampers (Individual stagger & 3D deck)
      if (catalogControls) {
        const p = threePhase(catalogControls, winH, { enterOffset: 0.01, exitOffset: 0 });
        applyPhase(catalogControls, p.inVal, p.outVal);
      }

      cards.forEach((card) => {
        const idx = parseInt(card.getAttribute("data-scrub-card") || "0", 10);
        const col = idx === 0 ? 0 : idx % 3;
        const p = threePhase(card, winH, { enterOffset: col * 0.055, exitOffset: col * 0.5 });
        applyPhase(card, p.inVal, p.outVal);
      });

      mediaClips.forEach((media) => {
        const p = threePhase(media, winH, { enterOffset: 0.02, exitOffset: 0 });
        applyPhase(media, p.inVal, p.outVal);
      });

      // 5. Customised Cake Studio (Cascading form blocks + Sticky Slip)
      blocks.forEach((block) => {
        const step = parseInt(block.getAttribute("data-scrub-block") || "0", 10);
        const p = threePhase(block, winH, { enterOffset: step * 0.035, exitOffset: step * 0.4 });
        applyPhase(block, p.inVal, p.outVal);
      });

      if (summaryCard) {
        const customSection = document.getElementById("custom-cake");
        if (customSection) {
          const sr = customSection.getBoundingClientRect();
          const enterEnd = winH * 0.68;
          const enterIn = smoothstep(clamp01((winH * 0.98 - sr.top) / (winH * 0.98 - enterEnd)));
          const secOut = smoothstep(clamp01((winH * 0.34 - sr.bottom) / (winH * 0.34)));
          applyPhase(summaryCard, enterIn, secOut);
        }
      }

      // 6. Bulk Orders & Business Collabs (Line-by-line Spec Cascade + Curtain Form)
      specItems.forEach((li, i) => {
        const p = threePhase(li, winH, { enterOffset: i * 0.045, exitOffset: i * 0.45 });
        applyPhase(li, p.inVal, p.outVal);
      });

      if (bulkFormWrap) {
        const p = threePhase(bulkFormWrap, winH, { enterOffset: 0.02, exitOffset: 0 });
        applyPhase(bulkFormWrap, p.inVal, p.outVal);
      }

      // 7. About Us Story (Arch Doorway Wipe + Editorial Typography Cascade)
      wipes.forEach((w) => {
        const p = threePhase(w, winH, { enterOffset: 0.02, exitOffset: 0 });
        applyPhase(w, p.inVal, p.outVal);
      });

      aboutCopyItems.forEach((el, i) => {
        const p = threePhase(el, winH, { enterOffset: i * 0.04, exitOffset: i * 0.4 });
        applyPhase(el, p.inVal, p.outVal);
      });

      quotes.forEach((q) => {
        const p = threePhase(q, winH, { enterOffset: 0.03, exitOffset: 0 });
        applyPhase(q, p.inVal, p.outVal);
      });

      // 8. Testimonials (Counter-tilted 2x2 diagonal spread)
      quoteCards.forEach((card, i) => {
        const col = i % 2;
        const p = threePhase(card, winH, { enterOffset: col * 0.06, exitOffset: col * 0.5 });
        applyPhase(card, p.inVal, p.outVal);
      });

      // 9. FAQ Piano-Key Cascade
      faqItems.forEach((item, i) => {
        const p = threePhase(item, winH, { enterOffset: (i % 5) * 0.03, exitOffset: (i % 5) * 0.35 });
        applyPhase(item, p.inVal, p.outVal);
      });

      // 10. Colophon Contact Cards & Wordmark (Complete arrival cleanly near maxScroll)
      const bottomArrival = maxScroll > 0 ? smoothstep(clamp01((scrollY - (maxScroll - 280)) / 190)) : 1;
      contactCards.forEach((card, i) => {
        const p = threePhase(card, winH, { enterOffset: i * 0.04, exitOffset: 0 });
        applyPhase(card, Math.max(p.inVal, bottomArrival), 0);
      });

      if (footerWordmark) {
        const p = threePhase(footerWordmark, winH, { enterOffset: 0.05, exitOffset: 0 });
        applyPhase(footerWordmark, Math.max(p.inVal, bottomArrival), 0);
      }
    }

    function schedule() {
      if (!raf) raf = window.requestAnimationFrame(tick);
    }

    collectTargets();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    desktopMotionQuery.addEventListener("change", () => {
      mountHeroWordSplit();
      schedule();
    });
    tick();

    return {
      refresh() {
        collectTargets();
        tick();
      }
    };
  }

  // 6. Soft Local Pointer Spotlight & Subtle Lead Card Tilt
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
      const nx = clamp01((latest.x - rect.left) / rect.width);
      const ny = clamp01((latest.y - rect.top) / rect.height);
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

  // 7. Subtle Magnetic CTA Pull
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
      if (!desktopMotionQuery.matches) return;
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

  let scrollEngine = null;
  let mobileChoreo = null;

  // 8. Lightweight Mobile Choreography (IntersectionObserver, GPU-only, <=1019px)
  function mountMobileChoreography() {
    let io = null;
    let els = [];
    const selector = [
      ".hero-ledger > div",
      "[data-scroll-scene] .section-title",
      "[data-scroll-scene] .section-subtitle",
      ".catalog-controls",
      "#productGrid .product-card",
      "#hamperGrid .hamper-card",
      "[data-scrub-block]",
      ".summary-card",
      "[data-scrub-list] li",
      ".bulk-form-wrap",
      ".about-image",
      ".about-copy > *",
      "[data-scrub-quote-card]",
      ".faq-item",
      ".newsletter-box",
      ".contact-card",
      ".footer-wordmark"
    ].join(", ");

    function teardown() {
      if (io) {
        io.disconnect();
        io = null;
      }
      els.forEach((el) => {
        el.removeAttribute("data-m-state");
        el.style.removeProperty("--m-delay");
      });
      els = [];
    }

    function setup() {
      teardown();
      if (!mobileMotionQuery.matches || !("IntersectionObserver" in window)) return;

      const winH = window.innerHeight || 844;
      els = Array.from(document.querySelectorAll(selector));

      // Group siblings per container for gentle 0..120ms stagger
      const counts = new WeakMap();
      els.forEach((el) => {
        const parent = el.parentElement || document.body;
        const idx = counts.get(parent) || 0;
        counts.set(parent, idx + 1);
        el.style.setProperty("--m-delay", `${(idx % 4) * 45}ms`);

        const r = el.getBoundingClientRect();
        if (r.top < winH * 0.96 && r.bottom > 0) {
          el.setAttribute("data-m-state", "active");
        } else if (r.bottom <= 0) {
          el.setAttribute("data-m-state", "exit");
        } else {
          el.setAttribute("data-m-state", "enter");
        }
      });

      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const target = entry.target;
            if (entry.isIntersecting) {
              target.setAttribute("data-m-state", "active");
            } else if (entry.boundingClientRect.bottom <= 16) {
              target.setAttribute("data-m-state", "exit");
            } else {
              target.setAttribute("data-m-state", "enter");
            }
          });
        },
        { rootMargin: "0px 0px -4% 0px", threshold: [0.02, 0.14] }
      );

      els.forEach((el) => io.observe(el));
    }

    setup();
    mobileMotionQuery.addEventListener("change", setup);

    // Center tapped category pill gently on horizontal mobile rail
    document.addEventListener("click", (e) => {
      if (!window.matchMedia("(max-width: 680px)").matches) return;
      const pill = e.target.closest(".pill-btn");
      if (pill && pill.scrollIntoView) {
        pill.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    });

    return {
      refresh() {
        setup();
      },
      destroy() {
        mobileMotionQuery.removeEventListener("change", setup);
        teardown();
      }
    };
  }

  window.BAKERY_FX = {
    refreshScrollTargets: () => {
      if (scrollEngine) scrollEngine.refresh();
      if (mobileChoreo) mobileChoreo.refresh();
    },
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
    mountHeroWordSplit();
    mountSceneHue();
    mountActiveNav();
    mountLedgerCounters();
    scrollEngine = createScrollEngine();
    mobileChoreo = mountMobileChoreography();
    window.BAKERY_FX.mountPointerFields(document);
    document.querySelectorAll("[data-magnetic]").forEach((el) => mountMagnetic(el));
  });
})();
