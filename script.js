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
  let navLockUntil = 0;

  function setActiveNavById(id) {
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const targetId = (link.getAttribute("href") || "").replace(/^#/, "");
      if (targetId) {
        setActiveNavById(targetId);
        navLockUntil = Date.now() + 700;
      }
    });
  });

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
})();
