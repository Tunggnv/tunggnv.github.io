(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const printBtn = document.getElementById("printBtn");
  const toast = document.getElementById("toast");

  /* ------------------------------------------------------------------------
     1. Theme Management (Light / Dark with localStorage)
     ------------------------------------------------------------------------ */
  const STORAGE_KEY = "tungnv-cv-theme";

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối"
      );
    }
  }

  const savedTheme = (() => {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  })();

  if (savedTheme === "dark" || savedTheme === "light") {
    applyTheme(savedTheme);
  } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    applyTheme("dark");
  } else {
    applyTheme("light");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage restrictions in private mode
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Print / Save PDF
     ------------------------------------------------------------------------ */
  if (printBtn) {
    printBtn.addEventListener("click", () => {
      clearSkillHighlight();
      window.print();
    });
  }

  /* ------------------------------------------------------------------------
     3. Click-to-Copy Contact Info with Toast Feedback
     ------------------------------------------------------------------------ */
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      const label = btn.getAttribute("data-label") || "thông tin";
      if (!value) return;
      try {
        await copyText(value);
        showToast(`Đã sao chép ${label}: ${value}`);
      } catch {
        showToast("Không thể sao chép tự động, vui lòng sao chép thủ công.");
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. Interactive Skill-to-Experience Cross-Highlighting
     ------------------------------------------------------------------------ */
  const skillTags = Array.from(document.querySelectorAll(".skill-tag[data-filter]"));
  const timelineItems = Array.from(document.querySelectorAll(".timeline-item[data-tags]"));
  const pillarCards = Array.from(document.querySelectorAll(".pillar-card[data-tags]"));
  const filterBar = document.getElementById("filterBar");
  const filterLabel = document.getElementById("filterLabel");
  const clearFilterBtn = document.getElementById("clearFilterBtn");

  let activeFilter = null;

  function clearSkillHighlight() {
    activeFilter = null;
    skillTags.forEach((tag) => tag.classList.remove("is-active"));
    timelineItems.forEach((item) => item.classList.remove("is-highlighted", "is-dimmed"));
    pillarCards.forEach((card) => card.classList.remove("is-highlighted", "is-dimmed"));
    if (filterBar) filterBar.hidden = true;
  }

  function applySkillHighlight(filterKey, labelText, clickedBtn) {
    if (activeFilter === filterKey && clickedBtn.classList.contains("is-active")) {
      clearSkillHighlight();
      return;
    }

    activeFilter = filterKey;
    skillTags.forEach((tag) => {
      tag.classList.toggle("is-active", tag === clickedBtn);
    });

    let firstMatchedEl = null;

    timelineItems.forEach((item) => {
      const tags = (item.getAttribute("data-tags") || "").split(/\s+/);
      const matched = tags.includes(filterKey);
      item.classList.toggle("is-highlighted", matched);
      item.classList.toggle("is-dimmed", !matched);
      if (matched && !firstMatchedEl) firstMatchedEl = item;
    });

    pillarCards.forEach((card) => {
      const tags = (card.getAttribute("data-tags") || "").split(/\s+/);
      const matched = tags.includes(filterKey);
      card.classList.toggle("is-highlighted", matched);
      card.classList.toggle("is-dimmed", !matched);
    });

    if (filterBar && filterLabel) {
      filterLabel.textContent = labelText;
      filterBar.hidden = false;
    }

    if (window.innerWidth <= 900 && firstMatchedEl) {
      firstMatchedEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  skillTags.forEach((tag) => {
    tag.addEventListener("click", () => {
      const key = tag.getAttribute("data-filter");
      if (!key) return;
      applySkillHighlight(key, tag.textContent.trim(), tag);
    });
  });

  if (clearFilterBtn) {
    clearFilterBtn.addEventListener("click", clearSkillHighlight);
  }

  /* ------------------------------------------------------------------------
     5. Active Nav Scroll-Spy & Subtle Scroll Reveal
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const navLens = document.getElementById("navLens");
  const navContainer = document.querySelector(".nav-links");
  let navLockUntil = 0;

  function moveNavLensTo(linkEl) {
    if (!navLens || !navContainer || !linkEl) return;
    if (window.getComputedStyle(navContainer).display === "none") return;
    const x = linkEl.offsetLeft - 4;
    const w = linkEl.offsetWidth;
    navLens.style.width = `${w}px`;
    navLens.style.transform = `translate3d(${x}px, 0, 0)`;
    navLens.classList.add("is-ready");
  }

  function syncNavLensToActive() {
    const activeLink = navLinks.find((l) => l.classList.contains("active")) || navLinks[0];
    if (activeLink) moveNavLensTo(activeLink);
  }

  function setActiveNavById(id) {
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
    });
    syncNavLensToActive();
  }

  navLinks.forEach((link) => {
    link.addEventListener("mouseenter", () => moveNavLensTo(link));
    link.addEventListener("click", () => {
      const targetId = (link.getAttribute("href") || "").replace(/^#/, "");
      if (targetId) {
        setActiveNavById(targetId);
        navLockUntil = Date.now() + 700;
      }
    });
  });

  if (navContainer) {
    navContainer.addEventListener("mouseleave", syncNavLensToActive);
  }

  function updateActiveNav() {
    if (Date.now() < navLockUntil) return;

    const isStacked = window.innerWidth <= 900;
    const candidateIds = isStacked
      ? ["profile", "experience", "skills", "education"]
      : ["profile", "experience", "education"];

    const scrollTop = window.scrollY;
    const viewportOffset = 140;
    let currentId = "profile";

    candidateIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const docTop = el.getBoundingClientRect().top + scrollTop;
      if (docTop <= scrollTop + viewportOffset) {
        currentId = id;
      }
    });

    setActiveNavById(currentId);
  }

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  window.addEventListener("resize", updateActiveNav, { passive: true });
  updateActiveNav();

  // Progressive scroll reveal with generous rootMargin
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-animate");
    const revealEls = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px 80px 0px" }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     6. Certificate Hover Preview Popover & Fullscreen Lightbox Modal
     ------------------------------------------------------------------------ */
  const certItems = Array.from(document.querySelectorAll(".cert-item[data-cert]"));
  const certPopover = document.getElementById("certPopover");
  const certPopoverImg = document.getElementById("certPopoverImg");
  const certPopoverTitle = document.getElementById("certPopoverTitle");
  const certPopoverMeta = document.getElementById("certPopoverMeta");

  const certModal = document.getElementById("certModal");
  const certModalImg = document.getElementById("certModalImg");
  const certModalTitle = document.getElementById("certModalTitle");
  const certModalMeta = document.getElementById("certModalMeta");
  const certModalClose = document.getElementById("certModalClose");

  let activeCertAnchor = null;
  let lastFocusedEl = null;

  function canUseHoverPopover() {
    return (
      window.innerWidth > 900 &&
      window.matchMedia &&
      window.matchMedia("(hover: hover)").matches
    );
  }

  function positionCertPopover(anchor) {
    if (!certPopover || !anchor) return;
    const rect = anchor.getBoundingClientRect();
    const isPortrait = anchor.getAttribute("data-cert-ratio") === "portrait";
    const popW = certPopover.offsetWidth || (isPortrait ? 340 : 440);
    const popH = certPopover.offsetHeight || (isPortrait ? 470 : 350);
    const gap = 16;

    let left = rect.right + gap;
    if (left + popW > window.innerWidth - 16) {
      left = Math.max(16, rect.left - popW - gap);
    }

    let top = rect.top + rect.height / 2 - popH / 2;
    const minTop = 76;
    const maxTop = Math.max(minTop, window.innerHeight - popH - 16);
    top = Math.min(Math.max(top, minTop), maxTop);

    certPopover.style.left = `${Math.round(left)}px`;
    certPopover.style.top = `${Math.round(top)}px`;
  }

  function showCertPopover(item) {
    if (!certPopover || !certPopoverImg || !canUseHoverPopover()) return;
    if (certModal && !certModal.hidden) return;

    const src = item.getAttribute("data-cert");
    const title = item.getAttribute("data-cert-title") || "";
    const meta = item.getAttribute("data-cert-meta") || "";
    const isPortrait = item.getAttribute("data-cert-ratio") === "portrait";
    if (!src) return;

    activeCertAnchor = item;
    certPopover.classList.toggle("is-portrait", isPortrait);
    if (certPopoverTitle) certPopoverTitle.textContent = title;
    if (certPopoverMeta) certPopoverMeta.textContent = meta;
    certPopoverImg.alt = `Chứng chỉ ${title}`;

    if (certPopoverImg.getAttribute("src") !== src) {
      certPopoverImg.src = src;
    }

    positionCertPopover(item);
    certPopover.classList.add("is-visible");
    certPopover.setAttribute("aria-hidden", "false");
  }

  function hideCertPopover() {
    if (!certPopover) return;
    activeCertAnchor = null;
    certPopover.classList.remove("is-visible");
    certPopover.setAttribute("aria-hidden", "true");
  }

  if (certPopoverImg) {
    certPopoverImg.addEventListener("load", () => {
      if (activeCertAnchor && certPopover && certPopover.classList.contains("is-visible")) {
        positionCertPopover(activeCertAnchor);
      }
    });
  }

  function openCertModal(item) {
    if (!certModal || !certModalImg) return;
    const src = item.getAttribute("data-cert");
    const title = item.getAttribute("data-cert-title") || "";
    const meta = item.getAttribute("data-cert-meta") || "";
    if (!src) return;

    hideCertPopover();
    lastFocusedEl = document.activeElement;

    certModalImg.src = src;
    certModalImg.alt = `Chứng chỉ ${title}`;
    if (certModalTitle) certModalTitle.textContent = title;
    if (certModalMeta) certModalMeta.textContent = meta;

    certModal.hidden = false;
    document.body.style.overflow = "hidden";
    if (certModalClose) certModalClose.focus();
  }

  function closeCertModal() {
    if (!certModal || certModal.hidden) return;
    certModal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  certItems.forEach((item) => {
    item.addEventListener("mouseenter", () => showCertPopover(item));
    item.addEventListener("mouseleave", hideCertPopover);
    item.addEventListener("focus", () => showCertPopover(item));
    item.addEventListener("blur", hideCertPopover);
    item.addEventListener("click", () => openCertModal(item));
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openCertModal(item);
      }
    });
  });

  if (certModalClose) {
    certModalClose.addEventListener("click", closeCertModal);
  }

  if (certModal) {
    certModal.addEventListener("click", (e) => {
      if (e.target === certModal) closeCertModal();
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCertModal();
      hideCertPopover();
    }
  });

  window.addEventListener("scroll", hideCertPopover, { passive: true });
  window.addEventListener("resize", hideCertPopover, { passive: true });

  /* ------------------------------------------------------------------------
     7. Liquid Glass Specular Pointer Sheen & Initial Lens Sync
     ------------------------------------------------------------------------ */
  window.addEventListener("load", syncNavLensToActive);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncNavLensToActive);
  }

  const canHoverPointer =
    !prefersReducedMotion &&
    window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (canHoverPointer) {
    const glassSurfaces = document.querySelectorAll(".hero-card, .panel, .job-card");
    glassSurfaces.forEach((surface) => {
      surface.addEventListener("pointermove", (e) => {
        const rect = surface.getBoundingClientRect();
        surface.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
        surface.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
        surface.classList.add("is-pointer-active");
      });
      surface.addEventListener("pointerleave", () => {
        surface.classList.remove("is-pointer-active");
      });
    });
  }
})();
