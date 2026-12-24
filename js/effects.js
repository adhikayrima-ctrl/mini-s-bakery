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

  // 5. Telo3 Native Smooth Scroll Interpolator + Layout-Free Desktop Group Choreography Engine
  function createScrollEngine() {
    const rail = document.getElementById("scrollProgressRail");
    const cue = document.getElementById("scrollExploreCue");

    const heroSection = document.querySelector(".hero");
    const heroCopy = document.querySelector(".hero-copy-col");
    const heroArch = document.querySelector(".hero-arch-plate");
    const heroInset = document.querySelector(".hero-inset-plate");
    const heroLedger = document.querySelector(".hero-ledger");
    const customSection = document.getElementById("custom-cake");

    const catalogControls = document.querySelector(".catalog-controls");
    const summaryCard = document.querySelector(".summary-card");
    const bulkFormWrap = document.querySelector(".bulk-form-wrap");
    const aboutCopyItems = Array.from(document.querySelectorAll(".about-copy > *"));
    const aboutLedgerCols = Array.from(document.querySelectorAll(".about-ledger > div"));

    let splitHeads = [];
    let cards = [];
    let mediaClips = [];
    let hamperIncludes = [];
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

    // Pre-measured transform-invariant document geometry cache (zero per-frame reflow)
    const geoCache = new WeakMap();
    let docHeight = document.documentElement.scrollHeight;
    let winH = window.innerHeight || 900;
    let maxScroll = Math.max(0, docHeight - winH);

    // Lenis-inspired exponential smooth scroll state
    let targetY = window.scrollY;
    let currentY = window.scrollY;
    let lastWrittenScrollY = window.scrollY;
    let raf = 0;
    let lastTime = 0;
    let needsMeasure = true;

    function docOffsetTop(el) {
      let top = 0;
      let cur = el;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        top += cur.offsetTop;
        cur = cur.offsetParent;
      }
      return top;
    }

    function recordGeo(el) {
      if (!el) return;
      geoCache.set(el, {
        top: docOffsetTop(el),
        height: el.offsetHeight || 0
      });
    }

    function collectTargets() {
      splitHeads = Array.from(document.querySelectorAll("[data-scroll-scene]"));
      cards = Array.from(document.querySelectorAll("[data-scrub-card]"));
      mediaClips = Array.from(document.querySelectorAll("[data-scrub-media]"));
      hamperIncludes = Array.from(document.querySelectorAll(".hamper-includes li"));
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

      const gridCards = Array.from(document.querySelectorAll("#productGrid [data-scrub-card]"));
      gridCards.forEach((card) => {
        const idx = parseInt(card.getAttribute("data-scrub-card") || "0", 10);
        if (card.classList.contains("product-card--lead")) {
          card.style.setProperty("--col-dir", "0");
        } else {
          const secIdx = gridCards[0]?.classList.contains("product-card--lead") ? idx - 1 : idx;
          const col = ((secIdx % 3) + 3) % 3;
          card.style.setProperty("--col-dir", col === 0 ? "-1" : col === 2 ? "1" : "0");
        }
      });

      const twinHampers = Array.from(document.querySelectorAll(".hamper-card:not(.hamper-card--lead)"));
      twinHampers.forEach((card, i) => {
        card.style.setProperty("--dir", i % 2 === 0 ? "-1" : "1");
      });

      quoteCards.forEach((card, i) => {
        card.style.setProperty("--dir", i % 2 === 0 ? "-1" : "1");
      });

      measureGeometry();
    }

    function measureGeometry() {
      winH = window.innerHeight || 900;
      docHeight = document.documentElement.scrollHeight;
      maxScroll = Math.max(0, docHeight - winH);
      targetY = Math.min(targetY, maxScroll);
      currentY = Math.min(currentY, maxScroll);

      [
        heroSection,
        customSection,
        catalogControls,
        summaryCard,
        bulkFormWrap,
        footerWordmark,
        ...splitHeads,
        ...cards,
        ...mediaClips,
        ...hamperIncludes,
        ...blocks,
        ...specItems,
        ...wipes,
        ...quotes,
        ...quoteCards,
        ...faqItems,
        ...contactCards,
        ...aboutCopyItems,
        ...aboutLedgerCols,
        ...depthLayers,
        ...zoomImages
      ]
        .filter(Boolean)
        .forEach(recordGeo);

      needsMeasure = false;
    }

    /**
     * Evaluates a cached target against rendered scroll position y (zero reflow per frame).
     */
    function threePhaseCached(el, y, { enterOffset = 0, exitOffset = 0, exitTopRatio = 0.2 } = {}) {
      const g = geoCache.get(el);
      if (!g) return { inVal: 1, outVal: 0 };

      const top = g.top - y;
      const bottom = top + g.height;

      const enterStart = winH * (0.99 + enterOffset);
      const enterEnd = winH * (0.62 + enterOffset * 0.42);
      const rawIn = enterStart > enterEnd ? (enterStart - top) / (enterStart - enterEnd) : 1;
      const inVal = smoothstep(clamp01(rawIn));

      const exitStart = winH * (exitTopRatio - exitOffset * 0.03);
      const exitEnd = -winH * 0.08;
      const rawOut = exitStart > exitEnd ? (exitStart - bottom) / (exitStart - exitEnd) : 0;
      const outVal = smoothstep(clamp01(rawOut));

      return { inVal, outVal };
    }

    function applyPhase(el, inVal, outVal) {
      el.style.setProperty("--in", inVal.toFixed(3));
      el.style.setProperty("--out", outVal.toFixed(3));
      const bodyLag = clamp01((inVal - 0.16) / 0.84);
      el.style.setProperty("--in-body", (bodyLag * bodyLag * (3 - 2 * bodyLag)).toFixed(3));
    }

    function resetAllToNeutral() {
      document.documentElement.classList.remove("has-smooth-scroll");
      const phased = [
        ...splitHeads,
        ...cards,
        ...mediaClips,
        ...hamperIncludes,
        ...blocks,
        ...specItems,
        ...wipes,
        ...quotes,
        ...quoteCards,
        ...faqItems,
        ...contactCards,
        ...aboutCopyItems,
        ...aboutLedgerCols,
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
        el.style.setProperty("--in-body", "1");
      });

      if (heroSection) heroSection.style.setProperty("--hero-out", "0");
      depthLayers.forEach((el) => {
        el.style.setProperty("--depth-y", "0px");
        el.style.transform = "";
      });
      zoomImages.forEach((img) => (img.style.transform = ""));
    }

    function renderAtScroll(y) {
      const docProgress = maxScroll > 0 ? clamp01(y / maxScroll) : 0;

      if (rail) rail.style.transform = `scaleX(${docProgress.toFixed(4)})`;
      if (cue) cue.classList.toggle("is-hidden", y > 85);

      // Mobile & reduced motion: keep desktop engine neutral
      if (!desktopMotionQuery.matches) {
        resetAllToNeutral();
        return;
      }

      document.documentElement.classList.add("has-smooth-scroll");
      if (needsMeasure) measureGeometry();

      // 1. Hero -> Catalogue Coordinated Cross-Exit
      if (heroSection) {
        const hg = geoCache.get(heroSection) || { top: 0, height: 660 };
        const hrTop = hg.top - y;
        const heroOut = smoothstep(clamp01(-hrTop / Math.max(360, hg.height * 0.72)));
        heroSection.style.setProperty("--hero-out", heroOut.toFixed(4));
        if (heroCopy) applyPhase(heroCopy, 1, heroOut);
        if (heroArch) applyPhase(heroArch, 1, heroOut);
        if (heroInset) applyPhase(heroInset, 1, heroOut);
        if (heroLedger) applyPhase(heroLedger, 1, heroOut);
      }

      // 2. Bounded Optical Depth & Breath Zoom (Hero & About arch frames)
      const mid = winH / 2;
      depthLayers.forEach((el) => {
        if (el === heroArch || el === heroInset) return;
        const g = geoCache.get(el);
        if (!g) return;
        const rTop = g.top - y;
        const rBot = rTop + g.height;
        if (rBot < -140 || rTop > winH + 140) return;
        const off = (rTop + g.height / 2 - mid) / mid;
        const depth = parseFloat(el.dataset.depth) || 0.14;
        const dy = Math.max(-26, Math.min(26, -off * 26 * depth * 2));
        el.style.setProperty("--depth-y", `${dy.toFixed(2)}px`);
      });

      zoomImages.forEach((img) => {
        const g = geoCache.get(img);
        if (!g) return;
        const rTop = g.top - y;
        const rBot = rTop + g.height;
        if (rBot < -100 || rTop > winH + 100) return;
        const dist = Math.abs(rTop + g.height / 2 - mid) / mid;
        const scale = 1 + (1 - Math.min(1, dist)) * 0.04;
        img.style.transform = `scale(${scale.toFixed(4)})`;
      });

      // 3. Section Split Headers (Opposing horizontal glide across entrance & exit)
      splitHeads.forEach((scene) => {
        const p = threePhaseCached(scene, y, { enterOffset: 0.015, exitOffset: 0, exitTopRatio: 0.15 });
        applyPhase(scene, p.inVal, p.outVal);
      });

      // 4. Catalogue Controls & Sculptural 3-Column / Wing Cards
      if (catalogControls) {
        const p = threePhaseCached(catalogControls, y, { enterOffset: 0.01, exitOffset: 0, exitTopRatio: 0.18 });
        applyPhase(catalogControls, p.inVal, p.outVal);
      }

      cards.forEach((card) => {
        const idx = parseInt(card.getAttribute("data-scrub-card") || "0", 10);
        const isProductGrid = Boolean(card.closest("#productGrid"));
        const col = isProductGrid ? (idx === 0 ? 0 : (idx - 1) % 3) : idx % 2;
        const p = threePhaseCached(card, y, {
          enterOffset: col * 0.055,
          exitOffset: col * 0.45,
          exitTopRatio: 0.22
        });
        applyPhase(card, p.inVal, p.outVal);
      });

      mediaClips.forEach((media) => {
        const p = threePhaseCached(media, y, { enterOffset: 0.02, exitOffset: 0, exitTopRatio: 0.22 });
        applyPhase(media, p.inVal, p.outVal);
      });

      hamperIncludes.forEach((li, i) => {
        const p = threePhaseCached(li, y, { enterOffset: 0.03 + (i % 5) * 0.025, exitOffset: 0 });
        applyPhase(li, p.inVal, p.outVal);
      });

      // 5. Custom Cake Studio (Alternating fold blocks + Atelier Slip counterweight)
      blocks.forEach((block) => {
        const step = parseInt(block.getAttribute("data-scrub-block") || "0", 10);
        const p = threePhaseCached(block, y, { enterOffset: step * 0.04, exitOffset: step * 0.4 });
        applyPhase(block, p.inVal, p.outVal);
      });

      if (summaryCard && customSection) {
        const sg = geoCache.get(customSection);
        if (sg) {
          const srTop = sg.top - y;
          const srBottom = srTop + sg.height;
          const enterEnd = winH * 0.66;
          const enterIn = smoothstep(clamp01((winH * 0.99 - srTop) / (winH * 0.99 - enterEnd)));
          const secOut = smoothstep(clamp01((winH * 0.36 - srBottom) / (winH * 0.36)));
          applyPhase(summaryCard, enterIn, secOut);
        }
      }

      // 6. Bulk Orders & Collabs (Clip-wipe spec rows + perspective vault form)
      specItems.forEach((li, i) => {
        const p = threePhaseCached(li, y, { enterOffset: i * 0.05, exitOffset: i * 0.4 });
        applyPhase(li, p.inVal, p.outVal);
      });

      if (bulkFormWrap) {
        const p = threePhaseCached(bulkFormWrap, y, { enterOffset: 0.025, exitOffset: 0 });
        applyPhase(bulkFormWrap, p.inVal, p.outVal);
      }

      // 7. About Story (Arch Portal + Line Cascade + 3-Beat Ledger Pillars)
      wipes.forEach((w) => {
        const p = threePhaseCached(w, y, { enterOffset: 0.02, exitOffset: 0 });
        applyPhase(w, p.inVal, p.outVal);
      });

      aboutCopyItems.forEach((el, i) => {
        const p = threePhaseCached(el, y, { enterOffset: i * 0.045, exitOffset: i * 0.4 });
        applyPhase(el, p.inVal, p.outVal);
      });

      aboutLedgerCols.forEach((col, i) => {
        const p = threePhaseCached(col, y, { enterOffset: 0.04 + i * 0.05, exitOffset: i * 0.35 });
        applyPhase(col, p.inVal, p.outVal);
      });

      quotes.forEach((q) => {
        const p = threePhaseCached(q, y, { enterOffset: 0.03, exitOffset: 0 });
        applyPhase(q, p.inVal, p.outVal);
      });

      // 8. Testimonials (Counter-Stepped Broadsheet Plates)
      quoteCards.forEach((card, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const p = threePhaseCached(card, y, { enterOffset: col * 0.06 + row * 0.02, exitOffset: col * 0.45 });
        applyPhase(card, p.inVal, p.outVal);
      });

      // 9. FAQs Spine-Fold Rows
      faqItems.forEach((item, i) => {
        const p = threePhaseCached(item, y, { enterOffset: (i % 5) * 0.035, exitOffset: (i % 5) * 0.35 });
        applyPhase(item, p.inVal, p.outVal);
      });

      // 10. Colophon Contact Cards & Wordmark (Complete arrival cleanly near maxScroll)
      const bottomArrival = maxScroll > 0 ? smoothstep(clamp01((y - (maxScroll - 280)) / 190)) : 1;
      contactCards.forEach((card, i) => {
        const p = threePhaseCached(card, y, { enterOffset: i * 0.045, exitOffset: 0 });
        applyPhase(card, Math.max(p.inVal, bottomArrival), 0);
      });

      if (footerWordmark) {
        const p = threePhaseCached(footerWordmark, y, { enterOffset: 0.05, exitOffset: 0 });
        applyPhase(footerWordmark, Math.max(p.inVal, bottomArrival), 0);
      }
    }

    function frame(now) {
      raf = 0;
      if (!desktopMotionQuery.matches) {
        lastTime = 0;
        renderAtScroll(window.scrollY);
        return;
      }

      const dt = lastTime ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 1 / 60;
      lastTime = now;

      const diff = targetY - currentY;
      // Exponential lerp with crisp acceleration & natural glide deceleration
      const alpha = 1 - Math.exp(-9.8 * dt);

      if (Math.abs(diff) > 0.35) {
        currentY += diff * alpha;
        lastWrittenScrollY = currentY;
        window.scrollTo({ top: currentY, behavior: "instant" });
        lastWrittenScrollY = window.scrollY;
        renderAtScroll(currentY);
        raf = window.requestAnimationFrame(frame);
      } else {
        currentY = targetY;
        lastTime = 0;
        if (Math.abs(window.scrollY - currentY) > 0.5) {
          window.scrollTo({ top: currentY, behavior: "instant" });
        }
        lastWrittenScrollY = window.scrollY;
        renderAtScroll(window.scrollY);
      }
    }

    function kick() {
      if (!raf) {
        lastTime = 0;
        raf = window.requestAnimationFrame(frame);
      }
    }

    // Native wheel handler: smooth interpolation on desktop, never hijacks drawers/modals/inputs
    function onWheel(e) {
      if (!desktopMotionQuery.matches || e.ctrlKey) return;
      if (e.target && e.target.closest) {
        if (e.target.closest(".drawer.open, .modal.open, textarea, select")) return;
      }
      e.preventDefault();

      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 24;
      else if (e.deltaMode === 2) delta *= winH * 0.85;

      // Sync target smoothly if user previously scrolled via scrollbar/keyboard
      if (!raf && Math.abs(window.scrollY - currentY) > 2) {
        currentY = targetY = window.scrollY;
      }

      targetY = Math.max(0, Math.min(maxScroll, targetY + delta));
      kick();
    }

    // Smoothly interpolate desktop hash anchor links using the same engine
    function onAnchorClick(e) {
      if (!desktopMotionQuery.matches) return;
      const link = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!link) return;
      const href = link.getAttribute("href");
      if (!href || href === "#") return;
      const targetEl = href === "#top" ? document.body : document.querySelector(href);
      if (!targetEl) return;

      e.preventDefault();
      measureGeometry();
      const offset = href === "#top" ? 0 : Math.max(0, docOffsetTop(targetEl) - 72);
      targetY = Math.min(maxScroll, offset);
      kick();
    }

    // External native scroll (scrollbar drag, keyboard PageDown/Arrows/Home/End, scrollIntoView)
    function onNativeScroll() {
      if (raf && Math.abs(window.scrollY - lastWrittenScrollY) <= 3) {
        return;
      }
      if (!raf && Math.abs(window.scrollY - lastWrittenScrollY) <= 2) {
        return;
      }
      if (raf) {
        window.cancelAnimationFrame(raf);
        raf = 0;
        lastTime = 0;
      }
      currentY = targetY = lastWrittenScrollY = window.scrollY;
      renderAtScroll(currentY);
    }

    // Keyboard scroll keys immediately hand control back to native scroll positioning
    function onKeyDown(e) {
      if (!desktopMotionQuery.matches) return;
      const tag = e.target && e.target.tagName;
      if (tag && /^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(e.key)) {
        if (raf) {
          window.cancelAnimationFrame(raf);
          raf = 0;
          lastTime = 0;
        }
        currentY = targetY = lastWrittenScrollY = window.scrollY;
      }
    }

    function onResize() {
      measureGeometry();
      currentY = targetY = lastWrittenScrollY = window.scrollY;
      renderAtScroll(currentY);
    }

    collectTargets();
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onNativeScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("click", onAnchorClick);
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(() => {
        needsMeasure = true;
        if (!raf) renderAtScroll(window.scrollY);
      });
      ro.observe(document.body);
    }
    desktopMotionQuery.addEventListener("change", () => {
      mountHeroWordSplit();
      currentY = targetY = window.scrollY;
      measureGeometry();
      renderAtScroll(currentY);
    });
    renderAtScroll(window.scrollY);

    return {
      refresh() {
        collectTargets();
        renderAtScroll(window.scrollY);
      },
      debugState() {
        return {
          currentY: Math.round(currentY * 10) / 10,
          targetY: Math.round(targetY * 10) / 10,
          isAnimating: Boolean(raf),
          maxScroll,
          smoothScrollActive: document.documentElement.classList.contains("has-smooth-scroll")
        };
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
      "#hamperGrid",
      "[data-scrub-block]",
      ".summary-card",
      "[data-scrub-list] li",
      ".bulk-form-wrap",
      ".about-image",
      ".about-copy > *",
      "#testimonialGrid",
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
    getScrollDebug: () => (scrollEngine ? scrollEngine.debugState() : null),
    mountPointerFields: (root = document) => {
      root.querySelectorAll("[data-fx]").forEach((surface) => {
        if (!surface.dataset.fxMounted) {
          surface.dataset.fxMounted = "1";
          mountPointerField(surface);
        }
      });
    }
  };

  // 0. Artisan Bakery Preloader Curtain (non-blocking, reduced-motion aware)
  function mountBakeryLoader() {
    const loader = document.getElementById("bakeryLoader");
    if (!loader) return;
    if (reducedMotionQuery.matches) {
      loader.classList.add("is-hidden");
      loader.setAttribute("aria-hidden", "true");
      return;
    }

    const minDisplayMs = 680;
    const maxWaitMs = 1400;
    let dismissed = false;

    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      loader.classList.add("is-leaving");
      loader.setAttribute("aria-hidden", "true");
      window.setTimeout(() => {
        loader.classList.add("is-hidden");
      }, 500);
    };

    const scheduleDismiss = () => {
      const elapsed = performance.now();
      const remaining = Math.max(0, minDisplayMs - elapsed);
      window.setTimeout(dismiss, remaining);
    };

    if (document.readyState === "complete") {
      scheduleDismiss();
    } else {
      window.addEventListener("load", scheduleDismiss, { once: true });
      window.setTimeout(dismiss, maxWaitMs);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    mountBakeryLoader();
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
