
(() => {
  "use strict";

  /* =========================
     Helpers
  ========================= */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* =========================
     Smooth scroll for same-page anchors
  ========================= */
  function initSmoothScroll() {
    document.addEventListener("click", (e) => {
      const link = e.target.closest("[data-scroll]");
      if (!link) return;

      const href = link.getAttribute("href");
      if (!href || !href.startsWith("#")) return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const doScroll = () =>
        target.scrollIntoView({ behavior: "smooth", block: "start" });

      if (document.body.classList.contains("is-megaOpen")) {
        document.body.classList.remove("is-megaOpen");
        window.setTimeout(doScroll, 260);
      } else {
        doScroll();
      }
    });
  }

  /* =========================
     Service preselect from query
  ========================= */
  function initServicePreselectFromQuery() {
    try {
      const params = new URLSearchParams(window.location.search);
      const service = params.get("service");
      if (!service) return;

      const boxes = $$('input[type="checkbox"][name="services[]"]');
      for (const box of boxes) {
        if (String(box.value) === String(service)) {
          box.checked = true;
          break;
        }
      }
    } catch (err) {
      console.warn("service preselect failed:", err);
    }
  }

  /* =========================
     Reveal on scroll
     Supports: [data-reveal] and .crReveal
  ========================= */
  function initRevealOnScroll() {
    const revealEls = [...$$("[data-reveal]"), ...$$(".crReveal")];
    const uniq = Array.from(new Set(revealEls));
    if (!uniq.length) return;

    if (!("IntersectionObserver" in window)) {
      uniq.forEach((el) => el.classList.add("is-visible", "is-in"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible", "is-in");
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.12 }
    );

    uniq.forEach((el) => io.observe(el));
  }

  /* =========================
     Phone placeholder replace
  ========================= */
  function initPhoneReplace() {
    const PHONE = "8883711720";
    const PHONE_DISPLAY = "(888) 371-1720";

    $$("[data-phone]").forEach((el) => {
      if (el.tagName && el.tagName.toLowerCase() === "a") {
        el.setAttribute("href", `tel:${PHONE}`);
      }
      if ((el.textContent || "").includes("000")) {
        el.textContent = PHONE_DISPLAY;
      }
    });
  }

  /* =========================
     Home page hero form validation
  ========================= */
  function initHomeFormValidation() {
    const form = document.getElementById("quoteForm");
    if (!form) return;

    const status = form.querySelector(".form__status");

    const showError = (name, msg) => {
      const el = form.querySelector(`[data-error-for="${name}"]`);
      if (el) el.textContent = msg || "";
    };

    const setStatus = (msg) => {
      if (!status) return;
      status.hidden = !msg;
      status.textContent = msg || "";
    };

    const isPhoneValid = (v) => String(v || "").replace(/\D/g, "").length >= 10;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      setStatus("");

      const hp = form.querySelector('input[name="company"]');
      if (hp && hp.value.trim().length > 0) {
        setStatus("Thanks! We'll be in touch.");
        form.reset();
        return;
      }

      ["name", "phone", "zip", "service"].forEach((k) => showError(k, ""));

      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const zip = String(data.get("zip") || "").trim();
      const service = String(data.get("service") || "").trim();

      let ok = true;

      if (name.length < 2) {
        showError("name", "Please enter your name.");
        ok = false;
      }
      if (!isPhoneValid(phone)) {
        showError("phone", "Please enter a valid phone number.");
        ok = false;
      }
      if (zip.length < 5) {
        showError("zip", "Please enter a valid ZIP code.");
        ok = false;
      }
      if (!service) {
        showError("service", "Please select a service.");
        ok = false;
      }

      if (!ok) {
        setStatus("Please fix the highlighted fields.");
        return;
      }

      setStatus("Received! We’ll contact you within 1 business day.");
      form.reset();
    });
  }

  /* =========================
     Quote page form validation
  ========================= */
  function initQuotePageValidation() {
    const form = document.getElementById("quotePageForm");
    if (!form) return;

    const status = document.getElementById("qStatus");

    const err = (key, msg) => {
      const el = form.querySelector(`[data-qerr="${key}"]`);
      if (el) el.textContent = msg || "";
    };

    const setStatus = (msg) => {
      if (!status) return;
      status.hidden = !msg;
      status.textContent = msg || "";
    };

    const isPhoneValid = (v) => String(v || "").replace(/\D/g, "").length >= 10;

    const getOtherText = () => {
      const byId = form.querySelector("#svcOtherText");
      if (byId) return (byId.value || "").trim();
      const byName = form.querySelector('[name="service_other"]');
      if (byName) return (byName.value || "").trim();
      if (form.service_other) return (form.service_other.value || "").trim();
      return "";
    };

    form.addEventListener("submit", (e) => {
      const hp = form.querySelector('input[name="company"]');
      if (hp && hp.value.trim()) {
        e.preventDefault();
        return;
      }

      ["firstName", "lastName", "email", "phone", "zip", "services"].forEach(
        (k) => err(k, "")
      );
      setStatus("");

      const anySvc =
        form.querySelectorAll('input[name="services[]"]:checked').length > 0;
      const otherText = getOtherText();

      if (!anySvc && !otherText) {
        e.preventDefault();
        err("services", "Please select at least one service (or type one).");
        setStatus("Please fix the highlighted fields.");
        return;
      }

      const first = (form.firstName?.value || "").trim();
      const last = (form.lastName?.value || "").trim();
      const email = (form.email?.value || "").trim();
      const phone = (form.phone?.value || "").trim();
      const zip = (form.zip?.value || "").trim();

      let ok = true;

      if (first.length < 2) {
        err("firstName", "Please enter your first name.");
        ok = false;
      }
      if (last.length < 2) {
        err("lastName", "Please enter your last name.");
        ok = false;
      }
      if (!email.includes("@")) {
        err("email", "Please enter a valid email.");
        ok = false;
      }
      if (!isPhoneValid(phone)) {
        err("phone", "Please enter a valid phone number.");
        ok = false;
      }
      if (zip.length < 5) {
        err("zip", "Please enter a valid ZIP code.");
        ok = false;
      }

      if (!ok) {
        e.preventDefault();
        setStatus("Please fix the highlighted fields.");
        return;
      }

      if (!form.getAttribute("action")) {
        e.preventDefault();
        setStatus(
          "Form is ready — add a submission endpoint (Formspree/Netlify/server) to receive leads."
        );
      }
    });
  }

  /* =========================
     Multi-service “Other” support
  ========================= */
  function initServiceOtherSupport() {
    const setup = (root, chkSel, inputSel) => {
      const chk = root.querySelector(chkSel);
      const input = root.querySelector(inputSel);
      if (!chk || !input) return;

      const sync = () => {
        input.disabled = !chk.checked;
        if (!chk.checked) input.value = "";
      };

      chk.addEventListener("change", sync);
      sync();
    };

    const quoteForm = document.getElementById("quotePageForm");
    if (quoteForm) setup(document, "#svcOtherChk", "#svcOtherText");

    const homeForm = document.getElementById("quoteForm");
    if (homeForm)
      setup(homeForm, "[data-svc-other-chk]", "[data-svc-other-text]");
  }

  /* =========================
     Footer year
  ========================= */
  function initFooterYear() {
    const y = document.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();
  }

  /* =========================
     Topbar minimize on scroll
  ========================= */
  function initTopbarScrollBehavior() {
    const topbar = document.querySelector(".topbar");
    if (!topbar) return;

    let lastY = window.scrollY || 0;
    let ticking = false;

    const SHOW_AT_TOP_Y = 8;
    const DELTA = 6;

    function update() {
      ticking = false;
      if (document.body.classList.contains("is-megaOpen")) return;

      const y = window.scrollY || 0;
      const diff = y - lastY;

      if (y <= SHOW_AT_TOP_Y) {
        topbar.classList.remove("is-minimal");
        lastY = y;
        return;
      }

      if (Math.abs(diff) < DELTA) return;

      if (diff > 0) topbar.classList.add("is-minimal");
      else topbar.classList.remove("is-minimal");

      lastY = y;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
  }

  /* =========================
     Mega menu
  ========================= */
  function initMegaMenu() {
    const mega = document.querySelector("[data-mega]");
    const toggleBtn = document.querySelector("[data-mega-toggle]");
    if (!mega || !toggleBtn) return;

    if (mega.dataset.megaInit === "1") return;
    mega.dataset.megaInit = "1";

    const tabBtns = $$("[data-mega-tab]", mega);
    const panels = $$("[data-mega-panel]", mega);
    const closeEls = $$("[data-mega-close]", mega);

    const DUR = 260;
    let lastFocus = null;

    const isOpen = () => document.body.classList.contains("is-megaOpen");

    function setActiveTab(key) {
      if (!key) return;

      tabBtns.forEach((btn) => {
        const on = btn.getAttribute("data-mega-tab") === key;
        btn.classList.toggle("is-active", on);
        if (btn.hasAttribute("aria-selected"))
          btn.setAttribute("aria-selected", on ? "true" : "false");
        if (btn.hasAttribute("tabindex")) btn.tabIndex = on ? 0 : -1;
      });

      panels.forEach((p) => {
        const on = p.getAttribute("data-mega-panel") === key;
        p.classList.toggle("is-active", on);
        if (on) p.removeAttribute("hidden");
        else p.setAttribute("hidden", "");
      });
    }

    function moveTab(dir) {
      if (!tabBtns.length) return;
      const idx = Math.max(
        0,
        tabBtns.findIndex((b) => b.classList.contains("is-active"))
      );
      const nextIdx = (idx + dir + tabBtns.length) % tabBtns.length;
      const next = tabBtns[nextIdx];
      setActiveTab(next.dataset.megaTab);
      next.focus?.({ preventScroll: true });
    }

    function onKeyDown(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMega();
        return;
      }

      const isOnTab =
        document.activeElement &&
        document.activeElement.matches("[data-mega-tab]");
      if (!isOnTab) return;

      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        moveTab(+1);
      }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        moveTab(-1);
      }
    }

    function onMegaClick(e) {
      const closeHit = e.target.closest("[data-mega-close]");
      if (closeHit) {
        const href = closeHit.getAttribute("href");
        const isHash = href && href.startsWith("#");
        closeMega();

        if (isHash) {
          const target = document.querySelector(href);
          if (target)
            window.setTimeout(() => {
              target.scrollIntoView({ behavior: "smooth", block: "start" });
            }, DUR);
        }
        return;
      }

      const tab = e.target.closest("[data-mega-tab]");
      if (tab) setActiveTab(tab.dataset.megaTab);
    }

    function openMega() {
      if (isOpen()) return;

      lastFocus = document.activeElement;
      mega.hidden = false;

      requestAnimationFrame(() => {
        document.body.classList.add("is-megaOpen");
        toggleBtn.setAttribute("aria-expanded", "true");
      });

      const current = tabBtns.find((b) => b.classList.contains("is-active"))
        ?.dataset.megaTab;
      const fallback = tabBtns[0]?.dataset.megaTab;
      setActiveTab(current || fallback);

      const active =
        tabBtns.find((b) => b.classList.contains("is-active")) || tabBtns[0];
      active?.focus?.({ preventScroll: true });

      document.addEventListener("keydown", onKeyDown);
      mega.addEventListener("click", onMegaClick);
    }

    function closeMega() {
      document.body.classList.remove("is-megaOpen");
      toggleBtn.setAttribute("aria-expanded", "false");

      window.setTimeout(() => {
        if (!isOpen()) mega.hidden = true;
      }, DUR);

      document.removeEventListener("keydown", onKeyDown);
      mega.removeEventListener("click", onMegaClick);

      lastFocus?.focus?.({ preventScroll: true });
    }

    toggleBtn.addEventListener("click", () => {
      isOpen() ? closeMega() : openMega();
    });

    closeEls.forEach((el) => {
      el.addEventListener("click", () => {
        if (el.tagName && el.tagName.toLowerCase() === "a") return;
        closeMega();
      });
    });

    const initialKey =
      tabBtns.find((b) => b.classList.contains("is-active"))?.dataset.megaTab ||
      tabBtns[0]?.dataset.megaTab;

    setActiveTab(initialKey);
  }

  /* =========================
     Reviews: Stars
  ========================= */
  function initReviewStars(root = document) {
    $$(".crReview", root).forEach((card) => {
      const wrap = card.querySelector(".crStars");
      if (!wrap) return;

      const rating = Math.max(
        0,
        Math.min(5, Number(card.dataset.rating || 5))
      );
      wrap.innerHTML = "";

      for (let i = 1; i <= 5; i++) {
        const s = document.createElement("span");
        s.className = "crStar" + (i <= rating ? " is-on" : "");
        wrap.appendChild(s);
      }
    });
  }

  /* =========================
     Reviews: Manual rail arrows (fallback)
  ========================= */
  function initReviewRailArrows() {
    const rail = document.querySelector(".crReviews__rail");
    const prev = document.querySelector(".crReviews__nav--prev");
    const next = document.querySelector(".crReviews__nav--next");
    if (!rail || !prev || !next) return;

    if (rail.dataset.railInit === "1") return;
    rail.dataset.railInit = "1";

    const step = () => {
      const firstCard = rail.querySelector(".crReview");
      const w = firstCard ? firstCard.getBoundingClientRect().width : 520;
      const gap = 16;
      return Math.round(w + gap);
    };

    prev.addEventListener("click", () =>
      rail.scrollBy({ left: -step(), behavior: "smooth" })
    );
    next.addEventListener("click", () =>
      rail.scrollBy({ left: step(), behavior: "smooth" })
    );
  }

  /* =========================
   Reviews: Infinite marquee (SMOOTH)
   - GPU-friendly translate3d (no scrollLeft RAF jitter)
   - Wheel -> horizontal nudge (updates translate position)
   - Auto-scroll when idle
   - Seamless loop via modulo
   - Pauses on hover/hold
   - Respects marquee lock: marquee.dataset.locked === "1"
========================= */
function initReviewsMarqueeInfiniteScroll() {
  const marquees = document.querySelectorAll(".crMarquee");
  if (!marquees.length) return false;

  const prefersReduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const isMobile = window.matchMedia("(max-width: 980px)").matches;

  // Auto speed (px/sec). Override per marquee: <div class="crMarquee" data-speed="110">
  const DEFAULT_SPEED = isMobile ? 80 : 55; // faster on mobile
  const USER_PAUSE_MS = 1800;

  const getGapPx = (track) => {
    const cs = getComputedStyle(track);
    const g = parseFloat(cs.gap || cs.columnGap || "0");
    return Number.isFinite(g) ? g : 0;
  };

  const measureCycleWidth = (items, gap) => {
    let w = 0;
    items.forEach((el, i) => {
      w += el.getBoundingClientRect().width;
      if (i < items.length - 1) w += gap;
    });
    return w;
  };

  marquees.forEach((marquee) => {
    const track = marquee.querySelector(".crMarquee__track");
    if (!track) return;

    if (marquee.dataset.crInit === "1") return;
    marquee.dataset.crInit = "1";

    // IMPORTANT: we do NOT use native scrollLeft for movement (prevents "end" on left)
    marquee.style.overflow = "hidden";

    // Let the page still scroll vertically; our drag handles horizontal.
    marquee.style.touchAction = "pan-y";

    track.style.willChange = "transform";
    track.style.transform = "translate3d(0,0,0)";

    let userPauseUntil = 0;
    let paused = false;

    const pause = () => (paused = true);
    const play = () => (paused = false);

    marquee.addEventListener("mouseenter", pause, { passive: true });
    marquee.addEventListener("mouseleave", play, { passive: true });

    // Mark originals once
    Array.from(track.children).forEach((el) => {
      if (!el.dataset.marqueeOriginal) el.dataset.marqueeOriginal = "1";
    });

    // --- Translate state ---
    let cycle = 0; // px length of one loop
    let x = 0;     // current offset

    const applyTransform = () => {
      if (!cycle) return;
      // keep x within [0, cycle)
      x = ((x % cycle) + cycle) % cycle;
      track.style.transform = `translate3d(${-x}px,0,0)`;
    };

    // Wheel -> horizontal nudge (desktop). This is smooth & doesn't fight scrollLeft.
    marquee.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        if (!cycle) return;

        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        x = x + delta;
        applyTransform();

        userPauseUntil = performance.now() + USER_PAUSE_MS;
      },
      { passive: false }
    );

    // ✅ Touch/drag: true infinite in BOTH directions
    let dragging = false;
    let startClientX = 0;
    let startX = 0;

    const onPointerDown = (e) => {
      // Only left-click for mouse; touch/pen always ok
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (!cycle) return;

      dragging = true;
      paused = true;
      userPauseUntil = performance.now() + USER_PAUSE_MS;

      startClientX = e.clientX;
      startX = x;

      marquee.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (!dragging || !cycle) return;

      const dx = startClientX - e.clientX; // drag left -> dx positive -> content moves left
      x = startX + dx;
      applyTransform();

      userPauseUntil = performance.now() + USER_PAUSE_MS;
    };

    const onPointerUp = (e) => {
      if (!dragging) return;
      dragging = false;
      paused = false;
      userPauseUntil = performance.now() + USER_PAUSE_MS;

      marquee.releasePointerCapture?.(e.pointerId);
    };

    marquee.addEventListener("pointerdown", onPointerDown, { passive: true });
    marquee.addEventListener("pointermove", onPointerMove, { passive: true });
    marquee.addEventListener("pointerup", onPointerUp, { passive: true });
    marquee.addEventListener("pointercancel", onPointerUp, { passive: true });

    const rebuild = () => {
      // Keep only originals
      const originals = Array.from(track.children).filter(
        (el) => el.dataset.marqueeOriginal === "1"
      );

      track.innerHTML = "";
      originals.forEach((el) => track.appendChild(el));

      track.style.display = "flex";
      track.style.flexWrap = "nowrap";

      const gap = getGapPx(track);
      const cycleWidth = measureCycleWidth(originals, gap);

      if (!cycleWidth || cycleWidth < 10) {
        setTimeout(rebuild, 120);
        return;
      }

      cycle = cycleWidth + gap;

      // Clone enough to cover viewport for seamless looping
      const viewportW = marquee.getBoundingClientRect().width || window.innerWidth || 1200;
      const targetW = viewportW * 2.4 + cycle;

      let currentW = cycleWidth;
      let loops = 0;

      while (currentW < targetW && loops < 40) {
        originals.forEach((el) => {
          const c = el.cloneNode(true);
          c.dataset.marqueeOriginal = "0";
          c.classList.add("is-in", "is-visible");
          track.appendChild(c);
        });
        currentW += cycle;
        loops++;
      }

      if (typeof initReviewStars === "function") initReviewStars(track);

      applyTransform();
    };

    rebuild();

    track.querySelectorAll("img").forEach((img) => {
      if (img.complete) return;
      img.addEventListener("load", rebuild, { once: true });
      img.addEventListener("error", rebuild, { once: true });
    });

    let rt = null;
    window.addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(rebuild, 180);
    });

    // Auto-scroll loop (translate-based) — works on mobile too
    if (!prefersReduce) {
      let last = null;

      const tick = (ts) => {
        if (last == null) last = ts;
        const dt = Math.min(0.05, (ts - last) / 1000);
        last = ts;

        const now = performance.now();
        const userRecently = now < userPauseUntil;
        const locked = marquee.dataset.locked === "1";

        if (!locked && !paused && !userRecently && cycle > 0) {
          const speed = Number(marquee.dataset.speed || DEFAULT_SPEED);
          x += speed * dt;
          applyTransform();
        }

        requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    }
  });

  return true;
}


/* =========================
   Reviews: Optional "Read more" modal with pause lock
   Requirements (HTML):
     - A modal container with id="crModal" and a content div id="crModalContent"
     - Close targets with [data-cr-close]
     - Buttons on cards with [data-review-more]
   If modal doesn't exist, this safely does nothing.
========================= */
function initReviewModalAndPauseMarquee() {
  const modal = document.getElementById("crModal");
  const modalContent = document.getElementById("crModalContent");
  if (!modal || !modalContent) return;

  const setLocked = (on) => {
    $$(".crMarquee").forEach((m) => {
      m.dataset.locked = on ? "1" : "0";
      m.classList.toggle("is-paused", !!on);
    });
  };

  const open = (card) => {
    const clone = card.cloneNode(true);
    clone.classList.add("is-expanded", "is-in", "is-visible");
    modalContent.innerHTML = "";
    modalContent.appendChild(clone);

    if (typeof initReviewStars === "function") initReviewStars(modalContent);

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    setLocked(true);
  };

  const close = () => {
    modal.hidden = true;
    modalContent.innerHTML = "";
    document.body.style.overflow = "";
    setLocked(false);
  };

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-review-more]");
    if (btn) {
      const card = btn.closest(".crReview");
      if (card) open(card);
      return;
    }
    if (e.target.closest("[data-cr-close]")) close();
  });

  document.addEventListener("keydown", (e) => {
    if (!modal.hidden && e.key === "Escape") close();
  });
}

  /* =========================
     Init
  ========================= */
  function init() {
    initSmoothScroll();
    initServicePreselectFromQuery();
    initPhoneReplace();
    initHomeFormValidation();
    initQuotePageValidation();
    initServiceOtherSupport();
    initFooterYear();
    initTopbarScrollBehavior();
    initMegaMenu();

    // Reviews base
    initReviewStars(document);
    initRevealOnScroll();

    // Optional modal (if you add modal markup)
    initReviewModalAndPauseMarquee();

    // Prefer marquee; fallback to rail arrows
    const hasMarquee = initReviewsMarqueeInfiniteScroll();
    if (!hasMarquee) initReviewRailArrows();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
