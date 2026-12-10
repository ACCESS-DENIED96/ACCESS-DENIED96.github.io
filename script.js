"use strict";

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function initTheme() {
  const toggleBtn = document.getElementById("theme-toggle");
  const root = document.documentElement;
  const saved = localStorage.getItem("resume-theme");
  const systemDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initialTheme = saved || (systemDark ? "dark" : "light");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (toggleBtn) {
      const isDark = theme === "dark";
      toggleBtn.setAttribute("aria-pressed", String(isDark));
      toggleBtn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    }
  }

  applyTheme(initialTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      localStorage.setItem("resume-theme", next);
      applyTheme(next);
    });
  }
}

function initMobileMenu() {
  const menuBtn = document.getElementById("mobile-menu-btn");
  const drawer = document.getElementById("mobile-drawer");
  if (!menuBtn || !drawer) return;

  function setDrawer(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    drawer.hidden = !open;
  }

  menuBtn.addEventListener("click", () => {
    const isOpen = menuBtn.getAttribute("aria-expanded") === "true";
    setDrawer(!isOpen);
  });

  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setDrawer(false));
  });
}

function initEcosystem() {
  const buttons = document.querySelectorAll("[data-eco]");
  const panel = document.getElementById("eco-detail-panel");
  const ecosystemData = window.RESUME_DATA?.ecosystem || {};
  if (!buttons.length || !panel) return;

  function renderNode(key) {
    const data = ecosystemData[key];
    if (!data) return;

    buttons.forEach((btn) => {
      const active = btn.dataset.eco === key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    const workflowItems = data.workflows.map((w) => `<li>${escapeHtml(w)}</li>`).join("");
    const toolItems = data.tools.map((t) => `<span class="tool-pill">${escapeHtml(t)}</span>`).join("");

    panel.innerHTML = `
      <div class="eco-detail-header">
        <h3>${escapeHtml(data.title)}</h3>
        <span class="eco-detail-role">${escapeHtml(data.role)}</span>
      </div>
      <p class="eco-detail-desc">${escapeHtml(data.description)}</p>
      <div class="eco-detail-columns">
        <div>
          <p class="eco-sublabel">Core Workflows</p>
          <ul class="bullet-list">${workflowItems}</ul>
        </div>
        <div>
          <p class="eco-sublabel">Connected Stack</p>
          <div class="chip-row">${toolItems}</div>
        </div>
      </div>
    `;
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => renderNode(btn.dataset.eco));
  });

  renderNode("operations");
}

function initToolsExplorer() {
  const groupsContainer = document.getElementById("tools-groups");
  const emptyState = document.getElementById("tools-empty");
  const searchInput = document.getElementById("tool-search");
  const filterButtons = document.querySelectorAll("[data-tool-cat]");
  const toolGroups = window.RESUME_DATA?.toolGroups || [];
  if (!groupsContainer || !searchInput) return;

  let activeCategory = "all";
  let searchQuery = "";

  function renderTools() {
    const q = searchQuery.trim().toLowerCase();
    const visibleGroups = toolGroups
      .filter((g) => activeCategory === "all" || g.id === activeCategory)
      .map((g) => ({
        ...g,
        items: g.items.filter((item) => item.toLowerCase().includes(q))
      }))
      .filter((g) => g.items.length > 0);

    if (visibleGroups.length === 0) {
      groupsContainer.innerHTML = "";
      if (emptyState) emptyState.hidden = false;
      return;
    }

    if (emptyState) emptyState.hidden = true;
    groupsContainer.innerHTML = visibleGroups
      .map(
        (g) => `
          <div class="tool-group">
            <h4 class="tool-group-title">${escapeHtml(g.label)}</h4>
            <div class="chip-row">
              ${g.items.map((item) => `<span class="tool-pill">${escapeHtml(item)}</span>`).join("")}
            </div>
          </div>
        `
      )
      .join("");
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.toolCat;
      filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderTools();
    });
  });

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderTools();
  });

  renderTools();
}

function initExperienceTimeline() {
  const timeline = document.getElementById("experience-timeline");
  const countEl = document.getElementById("exp-count");
  const filterButtons = document.querySelectorAll("[data-exp-cat]");
  const workHistory = window.RESUME_DATA?.workHistory || [];
  if (!timeline) return;

  let activeCategory = "all";

  function renderTimeline() {
    const filtered = workHistory.filter(
      (item) => activeCategory === "all" || item.category === activeCategory
    );

    if (countEl) {
      countEl.textContent = `Showing ${filtered.length} of ${workHistory.length} roles`;
    }

    timeline.innerHTML = filtered
      .map(
        (item) => `
          <article class="timeline-item">
            <span class="timeline-dot" aria-hidden="true"></span>
            <div class="card timeline-card">
              <div class="exp-header">
                <h3 class="exp-role">${escapeHtml(item.role)}</h3>
                <span class="exp-date">${escapeHtml(item.dates)}</span>
              </div>
              <div class="exp-meta">
                <span class="exp-client">${escapeHtml(item.client)}</span>
                <span class="exp-tag">${escapeHtml(item.categoryLabel)}</span>
              </div>
              <ul class="bullet-list">
                ${item.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
              </ul>
            </div>
          </article>
        `
      )
      .join("");
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.expCat;
      filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderTimeline();
    });
  });

  renderTimeline();
}

function initCopyAndPrint() {
  const toast = document.getElementById("toast");
  const toastMsg = document.getElementById("toast-message");
  let toastTimer = null;

  function showToast(message) {
    if (!toast || !toastMsg) return;
    toastMsg.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement("textarea");
        temp.value = text;
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      showToast(`Copied ${text}`);
    } catch {
      showToast("Unable to copy automatically");
    }
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => copyText(btn.dataset.copy));
  });

  const printBtn = document.getElementById("print-btn");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  document.querySelectorAll("[data-print-trigger]").forEach((btn) => {
    btn.addEventListener("click", () => window.print());
  });
}

function initScrollAnimations() {
  const revealEls = document.querySelectorAll(".reveal");
  const profCard = document.querySelector(".proficiency-card");

  if (!("IntersectionObserver" in window)) return;

  revealEls.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.95) {
      el.classList.add("is-hidden-init");
    } else {
      el.classList.add("is-visible");
    }
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("is-hidden-init");
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );

  revealEls.forEach((el) => {
    if (!el.classList.contains("is-visible")) {
      observer.observe(el);
    }
  });

  if (profCard) {
    profCard.classList.add("animate-bars");
    const barObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          profCard.classList.add("bars-visible");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.2 }
    );
    barObserver.observe(profCard);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initMobileMenu();
  initEcosystem();
  initToolsExplorer();
  initExperienceTimeline();
  initCopyAndPrint();
  initScrollAnimations();
});
