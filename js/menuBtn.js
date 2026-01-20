/* =========================
   Minimal JS
   - mega menu overlay (safe: won't double-init)
   - smooth scroll
   - reveal on scroll
   - form validation (basic)
   - phone placeholder replace
========================= */

(() => {
  // =========================
  // Mega Menu (SAFE GUARD)
  // =========================
  document.addEventListener("DOMContentLoaded", () => {
    const mega = document.querySelector("[data-mega]");
    const toggle = document.querySelector("[data-mega-toggle]");
    if (!mega || !toggle) return;

    // If menuBtn.js already initialized it, do nothing here
    if (mega.dataset.megaInit === "1") return;

    // Otherwise, allow this fallback controller to initialize
    mega.dataset.megaInit = "1";

    const closeEls = mega.querySelectorAll("[data-mega-close]");
    const DUR = 360;

    function openMega() {
      mega.hidden = false;
      requestAnimationFrame(() => {
        document.body.classList.add("is-megaOpen");
        toggle.setAttribute("aria-expanded", "true");
      });
    }

    function closeMega() {
      document.body.classList.remove("is-megaOpen");
      toggle.setAttribute("aria-expanded", "false");
      window.setTimeout(() => {
        if (!document.body.classList.contains("is-megaOpen")) {
          mega.hidden = true;
        }
      }, DUR);
    }

    toggle.addEventListener("click", () => {
      document.body.classList.contains("is-megaOpen")
        ? closeMega()
        : openMega();
    });

    closeEls.forEach((el) => el.addEventListener("click", closeMega));

    document.addEventListener("keydown", (e) => {
      if (
        e.key === "Escape" &&
        document.body.classList.contains("is-megaOpen")
      ) {
        closeMega();
      }
    });
  });

  // =========================
  // Smooth scroll for same-page anchors
  // =========================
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

  // =========================
  // Our Services - service preselect option
  // =========================
  document.addEventListener("DOMContentLoaded", () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const service = params.get("service");
      if (!service) return;

      const boxes = document.querySelectorAll(
        'input[type="checkbox"][name="services[]"]'
      );
      for (let i = 0; i < boxes.length; i++) {
        if (boxes[i].value === service) {
          boxes[i].checked = true;
          break;
        }
      }
    } catch (err) {
      console.warn("service preselect failed:", err);
    }
  });

  // =========================
  // Reveal on scroll
  // =========================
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

  // =========================
  // Phone placeholder replace
  // =========================
  const PHONE = "888371720"; // change this
  const PHONE_DISPLAY = "(888) 371-1720"; // change this

  document.querySelectorAll("[data-phone]").forEach((el) => {
    if (el.tagName.toLowerCase() === "a")
      el.setAttribute("href", `tel:${PHONE}`);
    if (el.textContent.includes("000")) el.textContent = PHONE_DISPLAY;
  });

  // =========================
  // Form validation (hero/index form)
  // =========================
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
      if (name.length < 2)
        showError("name", "Please enter your name."), (ok = false);
      if (!isPhoneValid(phone))
        showError("phone", "Please enter a valid phone number."), (ok = false);
      if (zip.length < 5)
        showError("zip", "Please enter a valid ZIP code."), (ok = false);
      if (!service)
        showError("service", "Please select a service."), (ok = false);

      if (!ok) return setStatus("Please fix the highlighted fields.");

      setStatus("Received! We’ll contact you within 1 business day.");
      form.reset();
    });
  }
})();

// =========================
// Quote page form validation
// =========================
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
    const hp = form.querySelector('input[name="company"]');
    if (hp && hp.value.trim()) return e.preventDefault();

    [
      "firstName",
      "lastName",
      "email",
      "phone",
      "zip",
      "services"
    ].forEach((k) => err(k, ""));
    setStatus("");

    const anySvc =
      form.querySelectorAll('input[name="services[]"]:checked').length > 0;
    const otherText = (form.service_other?.value || "").trim();
    if (!anySvc && !otherText) {
      e.preventDefault();
      err("services", "Please select at least one service (or type one).");
      return setStatus("Please fix the highlighted fields.");
    }

    const first = form.firstName.value.trim();
    const last = form.lastName.value.trim();
    const email = form.email.value.trim();
    const phone = form.phone.value.trim();
    const zip = form.zip.value.trim();

    let ok = true;
    if (first.length < 2)
      err("firstName", "Please enter your first name."), (ok = false);
    if (last.length < 2)
      err("lastName", "Please enter your last name."), (ok = false);
    if (!email.includes("@"))
      err("email", "Please enter a valid email."), (ok = false);
    if (!isPhoneValid(phone))
      err("phone", "Please enter a valid phone number."), (ok = false);
    if (zip.length < 5)
      err("zip", "Please enter a valid ZIP code."), (ok = false);

    if (!ok) {
      e.preventDefault();
      return setStatus("Please fix the highlighted fields.");
    }

    if (!form.getAttribute("action")) {
      e.preventDefault();
      setStatus(
        "Form is ready — add a submission endpoint (Formspree/Netlify/server) to receive leads."
      );
    }
  });
})();

// =========================
// Multi-service checkboxes + "Other" field support
// =========================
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

  const quoteForm = document.getElementById("quotePageForm");
  if (quoteForm) setupServiceOther(document, "#svcOtherChk", "#svcOtherText");

  const homeForm = document.getElementById("quoteForm");
  if (homeForm)
    setupServiceOther(
      homeForm,
      "[data-svc-other-chk]",
      "[data-svc-other-text]"
    );
})();

// =========================
// Footer year
// =========================
(() => {
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();

// =========================
// Topbar minimal on scroll (unchanged behavior)
// =========================
(() => {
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
})();
