/* =========================
   Minimal JS
   - mega menu overlay
   - smooth scroll
   - reveal on scroll
   - form validation (basic)
   - phone placeholder replace
========================= */

(() => {
  /* =========================
     Smooth scroll for same-page anchors
  ========================= */
  document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-scroll]");
    if (!link) return;

    const href = link.getAttribute("href");
    if (!href || !href.startsWith("#")) return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  
//   Our Services - service preselect option
  document.addEventListener("DOMContentLoaded", function () {
  try {
    var params = new URLSearchParams(window.location.search);
    var service = params.get("service");
    if (!service) return;

    var boxes = document.querySelectorAll('input[type="checkbox"][name="services[]"]');
    for (var i = 0; i < boxes.length; i++) {
      if (boxes[i].value === service) {
        boxes[i].checked = true;
        break;
      }
    }
  } catch (err) {
    console.warn("service preselect failed:", err);
  }
});

  /* =========================
     Reveal on scroll
  ========================= */
  const revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* =========================
     Phone placeholder replace
  ========================= */
  const PHONE = "888371720"; // change this
  const PHONE_DISPLAY = "(888) 371-1720"; // change this

  document.querySelectorAll("[data-phone]").forEach((el) => {
    if (el.tagName.toLowerCase() === "a") {
      el.setAttribute("href", `tel:${PHONE}`);
    }
    if (el.textContent.includes("000")) {
      el.textContent = PHONE_DISPLAY;
    }
  });

  /* =========================
     Mega Menu (overlay)
  ========================= */
  const openBtn = document.querySelector("[data-mega-open]");
  const mega = document.querySelector("[data-mega]");

  if (openBtn && mega) {
    const closeEls = mega.querySelectorAll("[data-mega-close]");
    const tabButtons = mega.querySelectorAll("[data-mega-tab]");
    const panels = mega.querySelectorAll("[data-mega-panel]");
    let lastFocused = null;

    const lockScroll = (locked) => {
      document.documentElement.style.overflow = locked ? "hidden" : "";
    };

    const activateTab = (key) => {
      tabButtons.forEach((b) =>
        b.classList.toggle("is-active", b.dataset.megaTab === key)
      );
      panels.forEach((p) =>
        p.classList.toggle("is-active", p.dataset.megaPanel === key)
      );
    };

    const setOpen = (isOpen) => {
      if (isOpen) {
        lastFocused = document.activeElement;

        mega.hidden = false;
        openBtn.setAttribute("aria-expanded", "true");
        lockScroll(true);

        // Default to current active section if present
        const current = mega.querySelector(".mega__section.is-active");
        if (current?.dataset?.megaTab) activateTab(current.dataset.megaTab);

        const focusTarget =
          mega.querySelector(".mega__close") || mega.querySelector("a,button");
        if (focusTarget) focusTarget.focus();
        return;
      }

      mega.hidden = true;
      openBtn.setAttribute("aria-expanded", "false");
      lockScroll(false);

      if (lastFocused?.focus) lastFocused.focus();
    };

    // Open / close
    openBtn.addEventListener("click", () => setOpen(true));
    closeEls.forEach((el) => el.addEventListener("click", () => setOpen(false)));

    // Tab switching
    tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => activateTab(btn.dataset.megaTab));
    });

    // ESC closes
    document.addEventListener("keydown", (e) => {
      if (!mega.hidden && e.key === "Escape") setOpen(false);
    });

    // Focus trap
    document.addEventListener("keydown", (e) => {
      if (mega.hidden || e.key !== "Tab") return;

      const focusables = mega.querySelectorAll(
        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables.length) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  /* =========================
     Form validation (hero/index form)
  ========================= */
  const form = document.getElementById("quoteForm");

  if (form) {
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

    const isPhoneValid = (v) => (v || "").replace(/\D/g, "").length >= 10;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      setStatus("");

      // Honeypot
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

      // Wire up to your backend here:
      // await fetch("/api/quote", { method: "POST", body: data });

      setStatus("Received! We’ll contact you within 1 business day.");
      form.reset();
    });
  }
})();

/* =========================
   Quote page form validation
========================= */
(() => {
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

  const isPhoneValid = (v) => (v || "").replace(/\D/g, "").length >= 10;

  form.addEventListener("submit", (e) => {
    // Honeypot
    const hp = form.querySelector('input[name="company"]');
    if (hp && hp.value.trim()) {
      e.preventDefault();
      return;
    }

    // Clear errors/status
    ["firstName", "lastName", "email", "phone", "zip", "services"].forEach((k) =>
      err(k, "")
    );
    setStatus("");

    // Services validation: at least one checkbox OR "other" text
    const anySvc =
      form.querySelectorAll('input[name="services[]"]:checked').length > 0;
    const otherText = (form.service_other?.value || "").trim();

    if (!anySvc && !otherText) {
      e.preventDefault();
      err("services", "Please select at least one service (or type one).");
      setStatus("Please fix the highlighted fields.");
      return;
    }

    const first = form.firstName.value.trim();
    const last = form.lastName.value.trim();
    const email = form.email.value.trim();
    const phone = form.phone.value.trim();
    const zip = form.zip.value.trim();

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

    // If you have action="" (no backend), stop submit and show message
    if (!form.getAttribute("action")) {
      e.preventDefault();
      setStatus(
        "Form is ready — add a submission endpoint (Formspree/Netlify/server) to receive leads."
      );
    }
  });
})();

/* =========================
   Multi-service checkboxes + "Other" field support
   (index + quote page)
========================= */
(() => {
  const setupServiceOther = (root, chkSel, inputSel) => {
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

  // Quote page IDs
  const quoteForm = document.getElementById("quotePageForm");
  if (quoteForm) {
    setupServiceOther(document, "#svcOtherChk", "#svcOtherText");
  }

  // Index hero form data-attrs
  const homeForm = document.getElementById("quoteForm");
  if (homeForm) {
    setupServiceOther(homeForm, "[data-svc-other-chk]", "[data-svc-other-text]");
  }
})();

/* =========================
   Footer year
========================= */
(() => {
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();















(() => {
  const toggleBtn = document.querySelector("[data-mega-toggle]");
  const mega = document.querySelector("[data-mega]");
  if (!toggleBtn || !mega) return;

  const closeTargets = mega.querySelectorAll("[data-mega-close]");
  let lastFocus = null;

  function setOpen(isOpen) {
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
    toggleBtn.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");

    mega.hidden = !isOpen;
    document.body.classList.toggle("is-megaOpen", isOpen);

    // scroll lock
    document.documentElement.style.overflow = isOpen ? "hidden" : "";
    document.body.style.overflow = isOpen ? "hidden" : "";

    if (isOpen) {
      lastFocus = document.activeElement;
      // focus first focusable element inside menu
      const first = mega.querySelector(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (first) first.focus({ preventScroll: true });
    } else {
      // return focus to button
      if (lastFocus && typeof lastFocus.focus === "function") {
        lastFocus.focus({ preventScroll: true });
      } else {
        toggleBtn.focus({ preventScroll: true });
      }
    }
  }

  function isOpen() {
    return toggleBtn.getAttribute("aria-expanded") === "true";
  }

  function openMenu() { setOpen(true); }
  function closeMenu() { setOpen(false); }
  function toggleMenu() { setOpen(!isOpen()); }

  // Toggle button click
  toggleBtn.addEventListener("click", toggleMenu);

  // Backdrop + any [data-mega-close] click closes
  closeTargets.forEach((el) => el.addEventListener("click", closeMenu));

  // Escape closes
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) closeMenu();
  });

  // Basic focus trap (keeps tab inside the menu)
  mega.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;

    const focusables = mega.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
})();



document.querySelector("#megaNav .mega__sections")
  .addEventListener("click", (e) => {
    const btn = e.target.closest(".mega__section[data-mega-tab]");
    if (!btn) return;

    const mega = btn.closest(".mega");
    const key = btn.getAttribute("data-mega-tab");

    mega.querySelectorAll(".mega__section").forEach(b => {
      b.classList.toggle("is-active", b === btn);
    });

    mega.querySelectorAll(".mega__tab").forEach(p => {
      p.classList.toggle("is-active", p.getAttribute("data-mega-panel") === key);
    });
  }, true); // <-- capture phase

(() => {
  const topbar = document.querySelector(".topbar");
  if (!topbar) return;

  let lastY = window.scrollY || 0;
  let ticking = false;

  const SHOW_AT_TOP_Y = 8;     // when near top, always show full header
  const DELTA = 6;             // ignore tiny scroll jitters

  function update() {
    ticking = false;

    // If mega menu is open, keep header stable/full (your existing fixed rule)
    if (document.body.classList.contains("is-megaOpen")) return;

    const y = window.scrollY || 0;
    const diff = y - lastY;

    // Always full when near the top
    if (y <= SHOW_AT_TOP_Y) {
      topbar.classList.remove("is-minimal");
      lastY = y;
      return;
    }

    // Ignore tiny movements
    if (Math.abs(diff) < DELTA) return;

    if (diff > 0) {
      // scrolling down -> minimal
      topbar.classList.add("is-minimal");
    } else {
      // scrolling up -> full
      topbar.classList.remove("is-minimal");
    }

    lastY = y;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      ting = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
})();










// <script>
// document.addEventListener("DOMContentLoaded", () => {
//   const params = new URLSearchParams(window.location.search);
//   const service = params.get("service");
//   if (!service) return;

//   // Find the matching checkbox by value and check it
//   const checkbox = document.querySelector(
//     `input[type="checkbox"][name="services[]"][value="${CSS.escape(service)}"]`
//   );
//   if (checkbox) checkbox.checked = true;

//   // Optional: scroll to the form
//   const form = checkbox?.closest("form");
//   if (form) form.scrollIntoView({ behavior: "smooth", block: "start" });
// });
// </script>



// <script>
// document.addEventListener("DOMContentLoaded", () => {
// //   const params = new URLSearchParams(window.location.search);
// //   const service = params.get("service");
// //   if (!service) return;

// //   const cb = document.querySelector(
// //     `input[type="checkbox"][name="services[]"][value="${CSS.escape(service)}"]`
// //   );
// //   if (cb) cb.checked = true;
// });
// </script>