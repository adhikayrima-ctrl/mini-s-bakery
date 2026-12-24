/**
 * Mini's Bakery — Main Application Logic
 * Handles Catalogue, Search/Filter, Wishlist, Bag, Coupons,
 * Custom Cake Calculator, Bulk/Collab Forms, WhatsApp Ordering & Persistence.
 */

(function () {
  "use strict";

  const CFG = window.BAKERY_CONFIG || {};
  const DATA = window.BAKERY_DATA || {};

  const STORAGE_KEYS = {
    cart: "minis_bakery_cart_v1",
    wishlist: "minis_bakery_wishlist_v1",
    coupon: "minis_bakery_coupon_v1"
  };

  const ICONS = {
    heartOutline:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    heartFilled:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    star:
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    plus:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>'
  };

  const mobileQuery = window.matchMedia("(max-width: 768px)");

  // Application State
  const state = {
    category: "all",
    search: "",
    sort: "featured",
    showAllMobile: false,
    cakeStep: 0,
    bulkStep: 0,
    cart: loadJSON(STORAGE_KEYS.cart, []),
    wishlist: loadJSON(STORAGE_KEYS.wishlist, []),
    appliedCoupon: loadJSON(STORAGE_KEYS.coupon, null)
  };

  // Helpers
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  function formatMoney(amount) {
    const sym = CFG.currencySymbol || "₹";
    return `${sym}${Number(amount || 0).toLocaleString("en-IN")}`;
  }

  function showToast(message) {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = "toast toast--enter";
    toast.textContent = message;
    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.remove("toast--enter");
    });

    setTimeout(() => {
      toast.classList.add("toast--enter");
      setTimeout(() => toast.remove(), 360);
    }, 2800);
  }

  function bumpBadge(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add("bump");
    setTimeout(() => el.classList.remove("bump"), 220);
  }

  function buildWhatsAppUrl(text) {
    const num = (CFG.whatsappNumber || "").replace(/\D/g, "");
    return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
  }

  function openOrderConfirmation(messageText) {
    const waUrl = buildWhatsAppUrl(messageText);
    const preview = document.getElementById("confirmPreview");
    const waLink = document.getElementById("confirmWaLink");
    if (preview) preview.textContent = messageText;
    if (waLink) waLink.href = waUrl;
    openModal("confirmModal");
    window.open(waUrl, "_blank", "noopener");
  }

  // Initialization
  document.addEventListener("DOMContentLoaded", () => {
    bindConfigDetails();
    initNavigation();
    renderCategories();
    renderProducts();
    renderHampers();
    initCustomCakeBuilder();
    initBulkAndCollabForms();
    renderTestimonials();
    renderFaqs();
    initNewsletter();
    initDrawersAndModals();
    initCheckout();
    initMobileAppFeatures();
    updateCartUI();
    updateWishlistUI();
    if (window.BAKERY_FX) {
      window.BAKERY_FX.refreshScrollTargets();
      window.BAKERY_FX.mountPointerFields(document);
    }
    setMinDates();
  });

  function bindConfigDetails() {
    document.querySelectorAll("[data-config]").forEach((el) => {
      const key = el.getAttribute("data-config");
      if (CFG[key]) el.textContent = CFG[key];
    });
    const yearEl = document.getElementById("currentYear");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    const phoneLink = document.getElementById("contactPhoneLink");
    if (phoneLink) phoneLink.href = `tel:${(CFG.displayPhone || "").replace(/\s+/g, "")}`;

    const emailLink = document.getElementById("contactEmailLink");
    if (emailLink) emailLink.href = `mailto:${CFG.email || ""}`;

    const socialMap = { socialIg: "instagram", socialFb: "facebook", socialPin: "pinterest" };
    Object.entries(socialMap).forEach(([id, key]) => {
      const link = document.getElementById(id);
      if (link && CFG.social && CFG.social[key]) link.href = CFG.social[key];
    });

    const waHref = buildWhatsAppUrl(`Hi ${CFG.businessName}! I'd like to enquire about an order.`);
    ["floatingWaBtn", "mobileWaHeaderBtn", "mobileWaDrawerBtn"].forEach((id) => {
      const link = document.getElementById(id);
      if (link) link.href = waHref;
    });
  }

  function setMinDates() {
    const today = new Date().toISOString().split("T")[0];
    ["cakeDate", "bulkDate", "custDate"].forEach((id) => {
      const input = document.getElementById(id);
      if (input) input.min = today;
    });
  }

  // Navigation & Header
  function initNavigation() {
    const header = document.getElementById("siteHeader");
    window.addEventListener(
      "scroll",
      () => {
        if (header) header.classList.toggle("scrolled", window.scrollY > 20);
      },
      { passive: true }
    );

    const mobileNav = document.getElementById("mobileNav");
    const openBtn = document.getElementById("openMobileNavBtn");
    if (openBtn && mobileNav) {
      openBtn.addEventListener("click", () => {
        mobileNav.classList.add("open");
        mobileNav.setAttribute("aria-hidden", "false");
      });
    }
    document.querySelectorAll("[data-close-mobile]").forEach((el) => {
      el.addEventListener("click", () => {
        if (mobileNav) {
          mobileNav.classList.remove("open");
          mobileNav.setAttribute("aria-hidden", "true");
        }
      });
    });

    const searchBtn = document.getElementById("openSearchBtn");
    const searchInput = document.getElementById("searchInput");
    if (searchBtn && searchInput) {
      searchBtn.addEventListener("click", () => {
        document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" });
        setTimeout(() => searchInput.focus(), 350);
      });
    }
  }

  // Catalogue: Categories, Search, Sort & Products
  function renderCategories() {
    const wrap = document.getElementById("categoryPills");
    if (!wrap || !DATA.categories) return;
    wrap.innerHTML = DATA.categories
      .map(
        (cat) =>
          `<button type="button" class="pill-btn ${state.category === cat.id ? "active" : ""}" data-cat="${cat.id}" role="tab" aria-selected="${state.category === cat.id}">${cat.label}</button>`
      )
      .join("");

    wrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      state.category = btn.getAttribute("data-cat");
      wrap.querySelectorAll(".pill-btn").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderProducts();
    });

    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.search = e.target.value.trim().toLowerCase();
        renderProducts();
      });
    }

    const sortSelect = document.getElementById("sortSelect");
    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        state.sort = e.target.value;
        renderProducts();
      });
    }
  }

  function getFilteredProducts() {
    let list = [...(DATA.products || [])];
    if (state.category !== "all") {
      list = list.filter((p) => p.category === state.category);
    }
    if (state.search) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(state.search) ||
          p.description.toLowerCase().includes(state.search) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(state.search))
      );
    }
    if (state.sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (state.sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (state.sort === "rating") list.sort((a, b) => b.rating - a.rating);
    return list;
  }

  function renderProducts() {
    const grid = document.getElementById("productGrid");
    if (!grid) return;
    const products = getFilteredProducts();
    const viewAllWrap = document.getElementById("mobileViewAllWrap");
    const viewAllBtn = document.getElementById("toggleAllProductsBtn");

    if (products.length === 0) {
      if (viewAllWrap) viewAllWrap.hidden = true;
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
        <p style="font-size:1.05rem;font-weight:600;margin-bottom:6px;margin-inline:auto;">No treats matched your search.</p>
        <p style="font-size:0.9rem;margin-inline:auto;">Try clearing your search or switching to "All Treats".</p>
      </div>`;
      return;
    }

    const isMobileCurated = mobileQuery.matches && state.category === "all" && !state.search;
    const visibleProducts =
      isMobileCurated && !state.showAllMobile && products.length > 4 ? products.slice(0, 4) : products;

    if (viewAllWrap && viewAllBtn) {
      const showToggle = isMobileCurated && products.length > 4;
      viewAllWrap.hidden = !showToggle;
      viewAllBtn.textContent = state.showAllMobile
        ? "Show Featured 4 Treats"
        : `View All ${products.length} Treats`;
    }

    grid.innerHTML = visibleProducts
      .map((p, idx) => {
        const wished = state.wishlist.includes(p.id);
        const isLead = state.category === "all" && !state.search && idx === 0;
        return `
          <article class="product-card ${isLead ? "product-card--lead" : ""}" data-scrub-card="${idx}" ${isLead ? "data-fx data-tilt" : ""}>
            <div class="product-media" data-scrub-media ${isLead ? "" : "data-fx"}>
              <div class="fx-light" aria-hidden="true"></div>
              <img src="${p.image}" alt="${p.name}" loading="lazy" data-detail="${p.id}" />
              ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
              <button type="button" class="wishlist-toggle ${wished ? "active" : ""}" data-wish="${p.id}" aria-label="Toggle wishlist for ${p.name}" aria-pressed="${wished}">
                ${wished ? ICONS.heartFilled : ICONS.heartOutline}
              </button>
            </div>
            <div class="product-body">
              <div class="product-meta">
                <span><span class="meta-weight">${p.weight}</span>${p.egglessAvailable ? '<span class="meta-eggless"> · Eggless Ready</span>' : ""}</span>
                <span class="product-rating">${ICONS.star} ${p.rating} (${p.reviews})</span>
              </div>
              <h3 class="product-title" data-detail="${p.id}">${p.name}</h3>
              <p class="product-desc">${p.description}</p>
              <button type="button" class="mobile-detail-trigger" data-detail="${p.id}">View details &amp; notes</button>
              <div class="product-footer">
                <div class="product-price">
                  ${formatMoney(p.price)}
                  ${p.originalPrice ? `<del>${formatMoney(p.originalPrice)}</del>` : ""}
                </div>
                <button type="button" class="btn btn--primary btn--sm" data-add-cart="${p.id}">Add to Bag</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    if (window.BAKERY_FX) {
      window.BAKERY_FX.refreshScrollTargets();
      window.BAKERY_FX.mountPointerFields(grid);
    }
  }

  function openProductDetail(productId) {
    const p = (DATA.products || []).find((item) => item.id === productId);
    const body = document.getElementById("productDetailBody");
    const titleEl = document.getElementById("detailModalTitle");
    if (!p || !body) return;

    const wished = state.wishlist.includes(p.id);
    if (titleEl) titleEl.textContent = p.name;
    body.innerHTML = `
      <div class="detail-sheet-media">
        <img src="${p.image}" alt="${p.name}" />
      </div>
      <div class="detail-sheet-meta">
        <span>${p.weight}${p.egglessAvailable ? " · 100% Eggless Ready" : ""}</span>
        <span class="product-rating">${ICONS.star} ${p.rating} (${p.reviews} reviews)</span>
      </div>
      <p class="detail-sheet-desc">${p.description}</p>
      <div class="detail-sheet-price">
        <strong>${formatMoney(p.price)}</strong>
        ${p.originalPrice ? `<del>${formatMoney(p.originalPrice)}</del>` : ""}
      </div>
      <div class="detail-sheet-actions">
        <button type="button" class="btn btn--outline" data-wish-detail="${p.id}">
          ${wished ? "Saved in Wishlist" : "Save to Wishlist"}
        </button>
        <button type="button" class="btn btn--primary" data-add-detail="${p.id}">Add to Bag</button>
      </div>
    `;

    body.querySelector("[data-add-detail]")?.addEventListener("click", () => {
      addToCart(p);
      closeModal("productDetailModal");
    });

    body.querySelector("[data-wish-detail]")?.addEventListener("click", (ev) => {
      toggleWishlist(p.id);
      const nowWished = state.wishlist.includes(p.id);
      ev.currentTarget.textContent = nowWished ? "Saved in Wishlist" : "Save to Wishlist";
    });

    openModal("productDetailModal");
  }

  // Event delegation for product grid & wishlist
  document.addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-add-cart]");
    if (addBtn) {
      const id = addBtn.getAttribute("data-add-cart");
      const product = (DATA.products || []).find((p) => p.id === id);
      if (product) addToCart(product);
      return;
    }

    const wishBtn = e.target.closest("[data-wish]");
    if (wishBtn) {
      const id = wishBtn.getAttribute("data-wish");
      toggleWishlist(id);
      return;
    }

    const detailEl = e.target.closest("[data-detail]");
    if (detailEl && mobileQuery.matches) {
      const id = detailEl.getAttribute("data-detail");
      if (id) openProductDetail(id);
    }
  });

  // Wishlist Logic
  function toggleWishlist(productId) {
    const idx = state.wishlist.indexOf(productId);
    if (idx > -1) {
      state.wishlist.splice(idx, 1);
      showToast("Removed from wishlist");
    } else {
      state.wishlist.push(productId);
      showToast("Saved to wishlist");
    }
    saveJSON(STORAGE_KEYS.wishlist, state.wishlist);
    updateWishlistUI();
    renderProducts();
    bumpBadge("wishlistCount");
  }

  function updateWishlistUI() {
    const countEl = document.getElementById("wishlistCount");
    const mobileCountEl = document.getElementById("mobileWishlistCount");
    if (countEl) countEl.textContent = state.wishlist.length;
    if (mobileCountEl) {
      mobileCountEl.textContent = state.wishlist.length;
      mobileCountEl.hidden = state.wishlist.length === 0;
    }

    const body = document.getElementById("wishlistItems");
    if (!body) return;

    if (state.wishlist.length === 0) {
      body.innerHTML = `<div class="empty-state">Your wishlist is empty. Tap the heart icon on any treat to save it for later.</div>`;
      return;
    }

    body.innerHTML = state.wishlist
      .map((id) => {
        const p = (DATA.products || []).find((item) => item.id === id);
        if (!p) return "";
        return `
          <div class="drawer-item">
            <img src="${p.image}" alt="${p.name}" />
            <div>
              <strong style="display:block;font-size:0.95rem;color:var(--ink-cacao);">${p.name}</strong>
              <span class="tabular" style="font-size:0.84rem;color:var(--ink-muted);">${formatMoney(p.price)} · ${p.weight}</span>
              <div style="display:flex;gap:8px;margin-top:8px;">
                <button type="button" class="btn btn--primary btn--sm" data-move-cart="${p.id}">Move to Bag</button>
                <button type="button" class="btn btn--outline btn--sm" data-wish="${p.id}">Remove</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    body.querySelectorAll("[data-move-cart]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-move-cart");
        const p = (DATA.products || []).find((item) => item.id === id);
        if (p) {
          addToCart(p);
          toggleWishlist(id);
        }
      });
    });
  }

  // Cart & Coupon Logic
  function addToCart(item) {
    const existing = state.cart.find((c) => c.id === item.id);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        id: item.id,
        name: item.name,
        price: item.price,
        weight: item.weight || "",
        image: item.image || "assets/images/cake-strawberry-velvet.jpg",
        customDetails: item.customDetails || null,
        qty: 1
      });
    }
    saveJSON(STORAGE_KEYS.cart, state.cart);
    updateCartUI();
    bumpBadge("cartCount");
    showToast(`Added "${item.name}" to your bag`);
  }

  function changeQty(index, delta) {
    if (!state.cart[index]) return;
    state.cart[index].qty += delta;
    if (state.cart[index].qty <= 0) {
      state.cart.splice(index, 1);
    }
    saveJSON(STORAGE_KEYS.cart, state.cart);
    updateCartUI();
  }

  function calculateCartTotals(fulfilmentMethod = "Local Delivery") {
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    let discount = 0;
    let freeShipByCoupon = false;
    let couponNote = "";

    if (state.appliedCoupon && CFG.coupons && CFG.coupons[state.appliedCoupon]) {
      const c = CFG.coupons[state.appliedCoupon];
      if (subtotal >= c.minOrder) {
        if (c.type === "percent") discount = Math.round((subtotal * c.value) / 100);
        else if (c.type === "flat") discount = c.value;
        else if (c.type === "freeship") freeShipByCoupon = true;
        couponNote = c.code;
      }
    }

    const afterDiscount = Math.max(0, subtotal - discount);
    const threshold = CFG.freeDeliveryThreshold ?? 999;
    const baseFee = CFG.deliveryFee ?? 79;
    const isPickup = fulfilmentMethod === "Studio Pickup";
    const deliveryFee =
      subtotal === 0 || isPickup || freeShipByCoupon || afterDiscount >= threshold ? 0 : baseFee;

    return {
      subtotal,
      discount,
      deliveryFee,
      total: afterDiscount + deliveryFee,
      couponNote
    };
  }

  function updateCartUI() {
    const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const countEl = document.getElementById("cartCount");
    const mobileCountEl = document.getElementById("mobileCartCount");
    if (countEl) countEl.textContent = totalQty;
    if (mobileCountEl) {
      mobileCountEl.textContent = totalQty;
      mobileCountEl.hidden = totalQty === 0;
    }

    const body = document.getElementById("cartItems");
    const totalsEl = document.getElementById("cartTotals");
    const hintsEl = document.getElementById("couponHints");
    const checkoutBtn = document.getElementById("openCheckoutBtn");

    if (hintsEl && CFG.coupons) {
      hintsEl.innerHTML = Object.values(CFG.coupons)
        .map(
          (c) =>
            `<button type="button" class="coupon-chip" data-use-coupon="${c.code}" title="${c.description}">${c.code}</button>`
        )
        .join("");
    }

    if (!body) return;

    if (state.cart.length === 0) {
      body.innerHTML = `<div class="empty-state">Your bakery bag is empty. Explore our menu or design a custom cake.</div>`;
      if (totalsEl) totalsEl.innerHTML = "";
      if (checkoutBtn) checkoutBtn.disabled = true;
      return;
    }

    if (checkoutBtn) checkoutBtn.disabled = false;

    body.innerHTML = state.cart
      .map(
        (item, idx) => `
        <div class="drawer-item">
          <img src="${item.image}" alt="${item.name}" />
          <div>
            <strong style="display:block;font-size:0.94rem;color:var(--ink-cacao);">${item.name}</strong>
            <span style="font-size:0.8rem;color:var(--ink-muted);">${item.weight}</span>
            ${item.customDetails ? `<p style="font-size:0.76rem;color:var(--ink-body);margin-top:3px;">${item.customDetails}</p>` : ""}
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">
              <div class="qty-controls">
                <button type="button" data-qty-dec="${idx}" aria-label="Decrease quantity">−</button>
                <span>${item.qty}</span>
                <button type="button" data-qty-inc="${idx}" aria-label="Increase quantity">+</button>
              </div>
              <strong class="tabular" style="color:var(--ink-cacao);">${formatMoney(item.price * item.qty)}</strong>
            </div>
          </div>
        </div>
      `
      )
      .join("");

    const totals = calculateCartTotals();
    if (totalsEl) {
      totalsEl.innerHTML = `
        <div class="totals-line"><span>Subtotal</span><span>${formatMoney(totals.subtotal)}</span></div>
        ${totals.discount > 0 ? `<div class="totals-line" style="color:var(--success);"><span>Coupon (${totals.couponNote})</span><span>−${formatMoney(totals.discount)}</span></div>` : ""}
        <div class="totals-line"><span>Delivery</span><span>${totals.deliveryFee === 0 ? "FREE" : formatMoney(totals.deliveryFee)}</span></div>
        <div class="totals-line grand"><span>Total</span><span>${formatMoney(totals.total)}</span></div>
      `;
    }
  }

  document.addEventListener("click", (e) => {
    const dec = e.target.closest("[data-qty-dec]");
    if (dec) changeQty(Number(dec.getAttribute("data-qty-dec")), -1);

    const inc = e.target.closest("[data-qty-inc]");
    if (inc) changeQty(Number(inc.getAttribute("data-qty-inc")), 1);

    const chip = e.target.closest("[data-use-coupon]");
    if (chip) {
      const code = chip.getAttribute("data-use-coupon");
      const input = document.getElementById("couponInput");
      if (input) input.value = code;
      applyCoupon(code);
    }
  });

  function applyCoupon(rawCode) {
    const code = (rawCode || "").trim().toUpperCase();
    if (!code) {
      state.appliedCoupon = null;
      saveJSON(STORAGE_KEYS.coupon, null);
      updateCartUI();
      return;
    }
    const coupon = CFG.coupons && CFG.coupons[code];
    if (!coupon) {
      showToast("Invalid coupon code");
      return;
    }
    const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
    if (subtotal < coupon.minOrder) {
      showToast(`Add ${formatMoney(coupon.minOrder - subtotal)} more to use ${coupon.code}`);
      return;
    }
    state.appliedCoupon = coupon.code;
    saveJSON(STORAGE_KEYS.coupon, coupon.code);
    updateCartUI();
    showToast(`Coupon ${coupon.code} applied`);
  }

  // Asymmetric Gift Hampers (First item leads horizontally)
  function renderHampers() {
    const grid = document.getElementById("hamperGrid");
    if (!grid || !DATA.hampers) return;
    grid.innerHTML = DATA.hampers
      .map(
        (h, index) => `
        <article class="hamper-card ${index === 0 ? "hamper-card--lead" : ""}" data-scrub-card="${index}" ${index === 0 ? "data-fx data-tilt" : ""}>
          <div class="hamper-media" data-scrub-media ${index === 0 ? "" : "data-fx"}>
            <div class="fx-light" aria-hidden="true"></div>
            <img src="${h.image}" alt="${h.title}" loading="lazy" />
          </div>
          <div class="hamper-body">
            <h3>${h.title}</h3>
            <p class="hamper-sub">${h.subtitle}</p>
            <ul class="hamper-includes">
              ${h.includes.map((inc) => `<li>${inc}</li>`).join("")}
            </ul>
            <div class="hamper-footer">
              <strong class="hamper-price">${formatMoney(h.price)}</strong>
              <button type="button" class="btn btn--primary btn--sm" data-add-hamper="${h.id}">Add Hamper</button>
            </div>
          </div>
        </article>
      `
      )
      .join("");

    grid.querySelectorAll("[data-add-hamper]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-add-hamper");
        const hamper = DATA.hampers.find((h) => h.id === id);
        if (hamper) {
          addToCart({
            id: hamper.id,
            name: hamper.title,
            price: hamper.price,
            weight: "Curated Gift Hamper",
            image: hamper.image
          });
        }
      });
    });

    if (window.BAKERY_FX) {
      window.BAKERY_FX.refreshScrollTargets();
      window.BAKERY_FX.mountPointerFields(grid);
    }
  }

  // Custom Cake Price Calculator
  function initCustomCakeBuilder() {
    const pricing = CFG.customCakePricing;
    if (!pricing) return;

    const populate = (id, items, priceKey) => {
      const sel = document.getElementById(id);
      if (!sel) return;
      sel.innerHTML = items
        .map((item) => {
          const val = item[priceKey];
          const suffix = val > 0 ? ` (+${formatMoney(val)})` : priceKey === "basePrice" ? ` (${formatMoney(val)})` : "";
          return `<option value="${item.id}">${item.label}${suffix}</option>`;
        })
        .join("");
    };

    populate("cakeSize", pricing.sizes, "basePrice");
    populate("cakeTier", pricing.tiers, "extra");
    populate("cakeFlavour", pricing.flavours, "extra");
    populate("cakeDietary", pricing.dietary, "extra");
    populate("cakeFrosting", pricing.frostings, "extra");

    const addonsWrap = document.getElementById("cakeAddons");
    if (addonsWrap) {
      addonsWrap.innerHTML = pricing.addons
        .map(
          (a) => `
          <label class="addon-chip">
            <input type="checkbox" value="${a.id}" />
            <span>${a.label} (+${formatMoney(a.price)})</span>
          </label>
        `
        )
        .join("");
    }

    const form = document.getElementById("customCakeForm");
    if (form) {
      form.addEventListener("change", updateCustomCakeSummary);
      form.addEventListener("input", updateCustomCakeSummary);
    }

    document.getElementById("addCustomCakeBtn")?.addEventListener("click", () => {
      const cake = getCustomCakeConfig(true);
      if (!cake) return;
      addToCart({
        id: `custom-${Date.now()}`,
        name: `Custom Cake (${cake.flavour.label})`,
        price: cake.total,
        weight: cake.size.label,
        image: "assets/images/cake-strawberry-velvet.jpg",
        customDetails: cake.summaryText
      });
      openDrawer("cartDrawer");
    });

    document.getElementById("whatsappCustomCakeBtn")?.addEventListener("click", () => {
      const cake = getCustomCakeConfig(true);
      if (!cake) return;
      const msg = [
        `*Custom Cake Order — ${CFG.businessName}*`,
        `• Size: ${cake.size.label}`,
        `• Shape/Tier: ${cake.tier.label}`,
        `• Flavour: ${cake.flavour.label}`,
        `• Dietary: ${cake.dietary.label}`,
        `• Frosting: ${cake.frosting.label}`,
        `• Add-ons: ${cake.addons.length ? cake.addons.map((a) => a.label).join(", ") : "None"}`,
        `• Celebration Date: ${cake.date}`,
        cake.message ? `• Message on Cake: "${cake.message}"` : null,
        cake.theme ? `• Design Theme: ${cake.theme}` : null,
        `• *Estimated Price: ${formatMoney(cake.total)}*`
      ]
        .filter(Boolean)
        .join("\n");
      openOrderConfirmation(msg);
    });

    updateCustomCakeSummary();
  }

  function getCustomCakeConfig(validate = false) {
    const pricing = CFG.customCakePricing;
    const size = pricing.sizes.find((s) => s.id === document.getElementById("cakeSize")?.value) || pricing.sizes[0];
    const tier = pricing.tiers.find((t) => t.id === document.getElementById("cakeTier")?.value) || pricing.tiers[0];
    const flavour = pricing.flavours.find((f) => f.id === document.getElementById("cakeFlavour")?.value) || pricing.flavours[0];
    const dietary = pricing.dietary.find((d) => d.id === document.getElementById("cakeDietary")?.value) || pricing.dietary[0];
    const frosting = pricing.frostings.find((f) => f.id === document.getElementById("cakeFrosting")?.value) || pricing.frostings[0];

    const checkedIds = Array.from(document.querySelectorAll("#cakeAddons input:checked")).map((cb) => cb.value);
    const addons = pricing.addons.filter((a) => checkedIds.includes(a.id));

    const dateInput = document.getElementById("cakeDate");
    const dateErr = document.getElementById("cakeDateError");
    const dateVal = dateInput ? dateInput.value : "";

    if (validate) {
      if (!dateVal) {
        if (dateInput) dateInput.classList.add("invalid");
        if (dateErr) dateErr.textContent = "Please choose a celebration date.";
        dateInput?.focus();
        return null;
      }
      if (dateInput) dateInput.classList.remove("invalid");
      if (dateErr) dateErr.textContent = "";
    }

    const addonsTotal = addons.reduce((s, a) => s + a.price, 0);
    const total = size.basePrice + tier.extra + flavour.extra + dietary.extra + frosting.extra + addonsTotal;
    const message = document.getElementById("cakeMessage")?.value.trim() || "";
    const theme = document.getElementById("cakeTheme")?.value.trim() || "";

    return {
      size,
      tier,
      flavour,
      dietary,
      frosting,
      addons,
      addonsTotal,
      total,
      date: dateVal,
      message,
      theme,
      summaryText: `${tier.label} · ${dietary.label} · ${frosting.label}${dateVal ? ` · Date: ${dateVal}` : ""}`
    };
  }

  function updateCustomCakeSummary() {
    const cake = getCustomCakeConfig(false);
    const listEl = document.getElementById("cakeSummaryList");
    const totalEl = document.getElementById("cakeTotalPrice");
    if (!listEl || !totalEl) return;

    listEl.innerHTML = `
      <div class="summary-row"><span>Base (${cake.size.label})</span><span>${formatMoney(cake.size.basePrice)}</span></div>
      <div class="summary-row"><span>${cake.tier.label}</span><span>${cake.tier.extra ? `+${formatMoney(cake.tier.extra)}` : "Included"}</span></div>
      <div class="summary-row"><span>${cake.flavour.label}</span><span>${cake.flavour.extra ? `+${formatMoney(cake.flavour.extra)}` : "Included"}</span></div>
      <div class="summary-row"><span>${cake.dietary.label}</span><span>${cake.dietary.extra ? `+${formatMoney(cake.dietary.extra)}` : "Included"}</span></div>
      <div class="summary-row"><span>${cake.frosting.label}</span><span>${cake.frosting.extra ? `+${formatMoney(cake.frosting.extra)}` : "Included"}</span></div>
      ${cake.addons.length ? `<div class="summary-row"><span>Add-ons (${cake.addons.length})</span><span>+${formatMoney(cake.addonsTotal)}</span></div>` : ""}
    `;
    totalEl.textContent = formatMoney(cake.total);
    const mobileVal = document.getElementById("cakeMobilePriceVal");
    if (mobileVal) mobileVal.textContent = formatMoney(cake.total);
  }

  // Form Validation Utility
  function validateForm(form) {
    let valid = true;
    const fields = form.querySelectorAll("input[required], textarea[required], select[required]");
    fields.forEach((field) => {
      const group = field.closest(".form-group");
      if (group && group.style.display === "none") return;

      const errEl = group ? group.querySelector(".field-error") : null;
      const val = field.value.trim();
      let msg = "";

      if (!val) {
        msg = "This field is required.";
      } else if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        msg = "Please enter a valid email address.";
      } else if (field.type === "tel" && val.replace(/\D/g, "").length < 8) {
        msg = "Please enter a valid phone number.";
      } else if (field.type === "number" && field.min && Number(val) < Number(field.min)) {
        msg = `Minimum quantity is ${field.min}.`;
      }

      if (msg) {
        valid = false;
        field.classList.add("invalid");
        if (errEl) errEl.textContent = msg;
      } else {
        field.classList.remove("invalid");
        if (errEl) errEl.textContent = "";
      }
    });
    return valid;
  }

  // Bulk Orders & Business Collaboration
  function initBulkAndCollabForms() {
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        document.querySelectorAll("[data-tab]").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === target));
      });
    });

    const bulkForm = document.getElementById("bulkOrderForm");
    if (bulkForm) {
      bulkForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validateForm(bulkForm)) {
          const invalidGroup = bulkForm.querySelector(".invalid")?.closest("[data-step-part]");
          if (invalidGroup && typeof window.__setBulkStep === "function") {
            window.__setBulkStep(parseInt(invalidGroup.getAttribute("data-step-part"), 10) || 0);
          }
          return;
        }
        const msg = [
          `*Bulk / Event Order Enquiry — ${CFG.businessName}*`,
          `• Name: ${document.getElementById("bulkName").value.trim()}`,
          `• Phone: ${document.getElementById("bulkPhone").value.trim()}`,
          `• Event Type: ${document.getElementById("bulkEventType").value}`,
          `• Estimated Boxes/Guests: ${document.getElementById("bulkQty").value}`,
          `• Event Date: ${document.getElementById("bulkDate").value}`,
          `• Budget: ${document.getElementById("bulkBudget").value.trim() || "Flexible"}`,
          `• Details: ${document.getElementById("bulkNotes").value.trim()}`
        ].join("\n");
        openOrderConfirmation(msg);
      });
    }

    const collabForm = document.getElementById("collabForm");
    if (collabForm) {
      collabForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validateForm(collabForm)) {
          const invalidGroup = collabForm.querySelector(".invalid")?.closest("[data-step-part]");
          if (invalidGroup && typeof window.__setBulkStep === "function") {
            window.__setBulkStep(parseInt(invalidGroup.getAttribute("data-step-part"), 10) || 0);
          }
          return;
        }
        const msg = [
          `*Business Collaboration Proposal — ${CFG.businessName}*`,
          `• Contact: ${document.getElementById("collabName").value.trim()}`,
          `• Brand/Business: ${document.getElementById("collabBusiness").value.trim()}`,
          `• Email: ${document.getElementById("collabEmail").value.trim()}`,
          `• Phone: ${document.getElementById("collabPhone").value.trim()}`,
          `• Partnership Type: ${document.getElementById("collabType").value}`,
          `• Proposal: ${document.getElementById("collabNotes").value.trim()}`
        ].join("\n");
        openOrderConfirmation(msg);
      });
    }
  }

  // Drawers & Modals
  function openDrawer(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
  }

  function closeDrawer(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
  }

  function initDrawersAndModals() {
    document.getElementById("openCartBtn")?.addEventListener("click", () => openDrawer("cartDrawer"));
    document.getElementById("openWishlistBtn")?.addEventListener("click", () => openDrawer("wishlistDrawer"));

    document.querySelectorAll("[data-close-drawer]").forEach((el) => {
      el.addEventListener("click", () => closeDrawer(el.getAttribute("data-close-drawer")));
    });

    document.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", () => closeModal(el.getAttribute("data-close-modal")));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".drawer.open").forEach((d) => closeDrawer(d.id));
        document.querySelectorAll(".modal.open").forEach((m) => closeModal(m.id));
      }
    });

    document.getElementById("clearWishlistBtn")?.addEventListener("click", () => {
      state.wishlist = [];
      saveJSON(STORAGE_KEYS.wishlist, state.wishlist);
      updateWishlistUI();
      renderProducts();
      showToast("Wishlist cleared");
    });

    document.getElementById("applyCouponBtn")?.addEventListener("click", () => {
      const code = document.getElementById("couponInput")?.value;
      applyCoupon(code);
    });

    document.getElementById("copyOrderBtn")?.addEventListener("click", async () => {
      const text = document.getElementById("confirmPreview")?.textContent || "";
      try {
        await navigator.clipboard.writeText(text);
        showToast("Order text copied");
      } catch {
        showToast("Please copy the text manually");
      }
    });
  }

  // Checkout Flow
  function initCheckout() {
    const methodSel = document.getElementById("custMethod");
    const addrGroup = document.getElementById("addressGroup");
    const summaryBox = document.getElementById("checkoutSummaryBox");

    const refreshSummary = () => {
      const method = methodSel ? methodSel.value : "Local Delivery";
      if (addrGroup) addrGroup.style.display = method === "Studio Pickup" ? "none" : "flex";
      const t = calculateCartTotals(method);
      if (summaryBox) {
        summaryBox.innerHTML = `
          <strong>Order Summary (${state.cart.reduce((s, i) => s + i.qty, 0)} items)</strong><br/>
          Subtotal: ${formatMoney(t.subtotal)} · Discount: −${formatMoney(t.discount)} · Delivery: ${t.deliveryFee === 0 ? "FREE" : formatMoney(t.deliveryFee)}<br/>
          <strong style="font-size:1.05rem;color:var(--ink-cacao);">Grand Total: ${formatMoney(t.total)}</strong>
        `;
      }
    };

    document.getElementById("openCheckoutBtn")?.addEventListener("click", () => {
      if (state.cart.length === 0) return;
      closeDrawer("cartDrawer");
      refreshSummary();
      openModal("checkoutModal");
    });

    methodSel?.addEventListener("change", refreshSummary);

    const form = document.getElementById("checkoutForm");
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validateForm(form)) return;

      const method = methodSel.value;
      const totals = calculateCartTotals(method);
      const itemLines = state.cart
        .map(
          (i, idx) =>
            `${idx + 1}. ${i.name} (${i.weight}) × ${i.qty} = ${formatMoney(i.price * i.qty)}${i.customDetails ? `\n   _${i.customDetails}_` : ""}`
        )
        .join("\n");

      const msg = [
        `*New Order — ${CFG.businessName}*`,
        ``,
        `*Items:*`,
        itemLines,
        ``,
        `Subtotal: ${formatMoney(totals.subtotal)}`,
        totals.discount > 0 ? `Coupon (${totals.couponNote}): -${formatMoney(totals.discount)}` : null,
        `Delivery: ${totals.deliveryFee === 0 ? "FREE" : formatMoney(totals.deliveryFee)}`,
        `*Grand Total: ${formatMoney(totals.total)}*`,
        ``,
        `*Customer Details:*`,
        `• Name: ${document.getElementById("custName").value.trim()}`,
        `• Phone: ${document.getElementById("custPhone").value.trim()}`,
        `• Email: ${document.getElementById("custEmail").value.trim()}`,
        `• Method: ${method}`,
        `• Date: ${document.getElementById("custDate").value} (${document.getElementById("custSlot").value})`,
        method !== "Studio Pickup" ? `• Address: ${document.getElementById("custAddress").value.trim()}` : null,
        document.getElementById("custNotes").value.trim() ? `• Notes: ${document.getElementById("custNotes").value.trim()}` : null
      ]
        .filter((l) => l !== null)
        .join("\n");

      closeModal("checkoutModal");
      openOrderConfirmation(msg);
    });
  }

  // Testimonials, FAQs & Newsletter
  function renderTestimonials() {
    const grid = document.getElementById("testimonialGrid");
    if (!grid || !DATA.testimonials) return;
    grid.innerHTML = DATA.testimonials
      .map(
        (t, index) => `
        <article class="testimonial-card" data-scrub-quote-card="${index}">
          <div>
            <div class="stars" aria-label="${t.rating} out of 5 stars">${ICONS.star.repeat(t.rating)}</div>
            <p class="testimonial-quote" style="margin-top:14px;">“${t.quote}”</p>
          </div>
          <div class="testimonial-author">
            <strong>${t.name}</strong>
            <span>${t.role}</span>
          </div>
        </article>
      `
      )
      .join("");
  }

  function renderFaqs() {
    const list = document.getElementById("faqList");
    if (!list || !DATA.faqs) return;
    const openFirst = !mobileQuery.matches;
    list.innerHTML = DATA.faqs
      .map(
        (f, i) => `
        <div class="faq-item ${openFirst && i === 0 ? "open" : ""}">
          <button type="button" class="faq-trigger" aria-expanded="${openFirst && i === 0 ? "true" : "false"}">
            <span>${f.q}</span>
            <span class="faq-icon">${ICONS.plus}</span>
          </button>
          <div class="faq-answer" style="${openFirst && i === 0 ? "max-height:220px;" : ""}">
            <p>${f.a}</p>
          </div>
        </div>
      `
      )
      .join("");

    list.addEventListener("click", (e) => {
      const btn = e.target.closest(".faq-trigger");
      if (!btn) return;
      const item = btn.closest(".faq-item");
      const ans = item.querySelector(".faq-answer");
      const isOpen = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
      ans.style.maxHeight = isOpen ? `${ans.scrollHeight}px` : "0";
    });
  }

  function initNewsletter() {
    const form = document.getElementById("newsletterForm");
    const emailInput = document.getElementById("newsletterEmail");
    const msgEl = document.getElementById("newsletterMsg");
    if (!form || !emailInput || !msgEl) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = emailInput.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        msgEl.textContent = "Please enter a valid email address.";
        return;
      }
      msgEl.textContent = `Welcome to the Sweet Club, ${email}. Use code MINI10 at checkout.`;
      emailInput.value = "";
      showToast("Subscribed to Mini's Sweet Club");
    });
  }

  // Mobile App Architecture Controllers (Curated Grid, Steppers, Story Accordion & Bottom Tab Bar)
  function initMobileAppFeatures() {
    document.getElementById("toggleAllProductsBtn")?.addEventListener("click", () => {
      state.showAllMobile = !state.showAllMobile;
      renderProducts();
      if (!state.showAllMobile) {
        document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    // Bottom Navigation Dock Drawers & Active Tracking
    document.getElementById("mobileOpenWishlistBtn")?.addEventListener("click", () => openDrawer("wishlistDrawer"));
    document.getElementById("mobileOpenCartBtn")?.addEventListener("click", () => openDrawer("cartDrawer"));

    const tabLinks = Array.from(document.querySelectorAll("#mobileBottomNav [data-mobile-tab]"));
    const setActiveBottomTab = (tabName) => {
      tabLinks.forEach((t) => t.classList.toggle("is-active", t.getAttribute("data-mobile-tab") === tabName));
    };

    const mobileSections = [
      { id: "catalogue", tab: "menu" },
      { id: "custom-cake", tab: "custom" }
    ];

    window.addEventListener(
      "scroll",
      () => {
        if (!mobileQuery.matches) return;
        const y = window.scrollY;
        if (y < 320) {
          setActiveBottomTab("home");
          return;
        }
        const catTop = document.getElementById("catalogue")?.offsetTop || 800;
        const customTop = document.getElementById("custom-cake")?.offsetTop || 2000;
        const hampersTop = document.getElementById("hampers")?.offsetTop || 3000;
        if (y + 180 >= customTop && y + 180 < hampersTop) {
          setActiveBottomTab("custom");
        } else if (y + 180 >= catTop && y + 180 < customTop) {
          setActiveBottomTab("menu");
        } else {
          setActiveBottomTab("home");
        }
      },
      { passive: true }
    );

    // Custom Cake 3-Step Progressive Flow
    const customSection = document.getElementById("custom-cake");
    const cakeSteps = Array.from(document.querySelectorAll("#cakeMobileStepper [data-cake-step]"));
    const cakeBlocks = Array.from(document.querySelectorAll("#customCakeForm [data-scrub-block]"));
    const cakeSummary = customSection?.querySelector(".summary-card");
    const cakePrev = document.getElementById("cakePrevBtn");
    const cakeNext = document.getElementById("cakeNextBtn");

    function setCakeStep(idx) {
      state.cakeStep = Math.max(0, Math.min(2, idx));
      cakeSteps.forEach((btn, i) => {
        const active = i === state.cakeStep;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", String(active));
      });
      cakeBlocks.forEach((blk, i) => blk.classList.toggle("is-mobile-step-active", i === state.cakeStep));
      if (cakeSummary) cakeSummary.classList.toggle("is-mobile-step-active", state.cakeStep === 2);
      if (cakePrev) cakePrev.hidden = state.cakeStep === 0;
      if (cakeNext) {
        cakeNext.hidden = state.cakeStep === 2;
        cakeNext.textContent = state.cakeStep === 0 ? "Next: Finish & Date" : "Next: Toppers & Total";
      }
    }

    cakeSteps.forEach((btn) => {
      btn.addEventListener("click", () => setCakeStep(parseInt(btn.getAttribute("data-cake-step"), 10) || 0));
    });
    cakePrev?.addEventListener("click", () => setCakeStep(state.cakeStep - 1));
    cakeNext?.addEventListener("click", () => {
      if (state.cakeStep === 1) {
        const dateEl = document.getElementById("cakeDate");
        const errEl = document.getElementById("cakeDateError");
        if (dateEl && !dateEl.value) {
          dateEl.classList.add("invalid");
          if (errEl) errEl.textContent = "Please choose a celebration date.";
          dateEl.focus();
          return;
        }
        if (dateEl) dateEl.classList.remove("invalid");
        if (errEl) errEl.textContent = "";
      }
      setCakeStep(state.cakeStep + 1);
    });
    setCakeStep(0);

    // Bulk & Collab 2-Step Progressive Flow
    const bulkWrap = document.querySelector(".bulk-form-wrap");
    const bulkSteps = Array.from(document.querySelectorAll("#bulkMobileStepper [data-bulk-step]"));
    const bulkPrev = document.getElementById("bulkPrevBtn");
    const bulkNext = document.getElementById("bulkNextBtn");

    function setBulkStep(idx) {
      state.bulkStep = Math.max(0, Math.min(1, idx));
      if (bulkWrap) bulkWrap.setAttribute("data-active-step", String(state.bulkStep));
      bulkSteps.forEach((btn, i) => {
        const active = i === state.bulkStep;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", String(active));
      });
      if (bulkPrev) bulkPrev.hidden = state.bulkStep === 0;
      if (bulkNext) bulkNext.hidden = state.bulkStep === 1;
    }

    window.__setBulkStep = setBulkStep;
    bulkSteps.forEach((btn) => {
      btn.addEventListener("click", () => setBulkStep(parseInt(btn.getAttribute("data-bulk-step"), 10) || 0));
    });
    bulkPrev?.addEventListener("click", () => setBulkStep(0));
    bulkNext?.addEventListener("click", () => setBulkStep(1));
    setBulkStep(0);

    // Story Accordion Toggle
    const storyBtn = document.getElementById("toggleStoryBtn");
    const storyBody = document.getElementById("aboutStoryBody");
    if (storyBtn && storyBody) {
      storyBtn.addEventListener("click", () => {
        const expanded = storyBody.classList.toggle("is-expanded");
        storyBtn.setAttribute("aria-expanded", String(expanded));
        storyBtn.textContent = expanded ? "Show Less" : "Read Chef Mini’s Story";
      });
    }

    mobileQuery.addEventListener("change", () => {
      renderProducts();
      renderFaqs();
    });
  }
})();
