/* =========================
   GOOGLE REVIEWS RENDERER
   Reads JSON path from:
   <section id="reviews" data-reviews-src="...">
========================= */

(function () {
  const section = document.getElementById("reviews");
  if (!section) return;

  const CONFIG = {
    jsonUrl: section.dataset.reviewsSrc || "data/google-reviews.json",
    fallbackGoogleUrl: section.dataset.googleUrl || "",
    maxCards: 6,
    maxChars: 320
  };

  const elGrid = document.getElementById("reviews-grid");
  const elSummary = document.getElementById("reviews-summary");
  const elSkeleton = document.getElementById("reviews-skeleton");
  const elError = document.getElementById("reviews-error");
  const elGoogleLink = document.getElementById("reviews-google-link");
  const elGoogleLink2 = document.getElementById("reviews-google-link-2");

  if (!elGrid || !elSkeleton || !elError) return;

  const escapeHtml = (s) =>
    String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");

  const formatDate = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  const clampText = (text, maxChars) => {
    const t = (text || "").trim();
    if (t.length <= maxChars) return { short: t, clamped: false };
    const cut = t.slice(0, maxChars);
    const lastSpace = cut.lastIndexOf(" ");
    const short =
      (lastSpace > 120 ? cut.slice(0, lastSpace) : cut).trim() + "…";
    return { short, clamped: true };
  };

  const starSvg = (filled) => `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="${filled ? "currentColor" : "rgba(255,255,255,0.22)"}"
        d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2
           9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
    </svg>
  `;

  const buildStars = (rating) => {
    const r = Math.max(0, Math.min(5, Number(rating) || 0));
    const full = Math.round(r);
    let html = "";
    for (let i = 1; i <= 5; i++) html += starSvg(i <= full);
    return html;
  };

  const renderSummary = (avg, count) => {
    const a = typeof avg === "number" ? avg.toFixed(1) : "";
    const c = typeof count === "number" ? count.toLocaleString() : "";
    if (!a || !c) return "";
    return `<span><span class="rv-gold">${a}★</span> ${c} reviews</span>`;
  };

  const renderCard = (r) => {
    const name = escapeHtml(r.author_name || "Customer");
    const avatar = r.profile_photo_url || "";
    const rating = Number(r.rating || 0);
    const date = formatDate(r.time || r.date);
    const textRaw = (r.text || "").trim();
    const { short, clamped } = clampText(textRaw, CONFIG.maxChars);
    const url = r.google_review_url || r.url || "";

    return `
      <article class="review-card">
        <div class="review-top">
          <div class="review-author">
            <img class="review-avatar" src="${escapeHtml(
              avatar
            )}" alt="" loading="lazy"
                 onerror="this.style.display='none';" />
            <div style="min-width:0;">
              <div class="review-name" title="${name}">${name}</div>
              <div class="review-date">${escapeHtml(date)}</div>
            </div>
          </div>

          <div class="review-stars" aria-label="${rating} out of 5 stars" title="${rating} / 5">
            <span style="color: var(--brand-gold); display:inline-flex; gap:4px;">
              ${buildStars(rating)}
            </span>
          </div>
        </div>

        <p class="review-text">${escapeHtml(short)}</p>

        ${
          url
            ? `<a class="review-more" href="${escapeHtml(
                url
              )}" target="_blank" rel="noopener">
                 ${clamped ? "Read more" : "View on Google"}
               </a>`
            : ``
        }
      </article>
    `;
  };

  const showError = (googleUrl) => {
    elSkeleton.hidden = true;
    elGrid.hidden = true;
    elError.hidden = false;

    const url = googleUrl || CONFIG.fallbackGoogleUrl || "#";
    if (url && url !== "#") {
      elGoogleLink.href = url;
      elGoogleLink2.href = url;
    }
  };

  const showSuccess = () => {
    elSkeleton.hidden = true;
    elError.hidden = true;
    elGrid.hidden = false;
  };

  async function run() {
    try {
      const res = await fetch(CONFIG.jsonUrl, { cache: "no-store" });

      // Helpful debugging:
      console.log("[reviews] fetching:", CONFIG.jsonUrl, "status:", res.status);

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      // If a server returns HTML for 404, JSON parse will fail (caught below)
      const data = await res.json();

      const googleUrl = data.google_url || CONFIG.fallbackGoogleUrl || "";
      if (googleUrl) {
        elGoogleLink.href = googleUrl;
        elGoogleLink2.href = googleUrl;
      }

      elSummary.innerHTML = renderSummary(data.rating, data.user_ratings_total);

      const reviews = Array.isArray(data.reviews) ? data.reviews : [];
      if (!reviews.length) return showError(googleUrl);

      reviews.sort((a, b) => {
        const ta = new Date(a.time || a.date || 0).getTime() || 0;
        const tb = new Date(b.time || b.date || 0).getTime() || 0;
        return tb - ta;
      });

      elGrid.innerHTML = reviews
        .slice(0, CONFIG.maxCards)
        .map(renderCard)
        .join("");
      showSuccess();
    } catch (e) {
      console.error("[reviews] failed:", e);
      showError(CONFIG.fallbackGoogleUrl);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
