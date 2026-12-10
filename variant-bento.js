"use strict";

function esc(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function initTheme() {
  const btn = document.getElementById("theme-toggle");
  const root = document.documentElement;
  const saved = localStorage.getItem("resume-bento-theme") || "dark";

  function apply(theme) {
    root.setAttribute("data-theme", theme);
    if (btn) {
      const isDark = theme === "dark";
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    }
  }

  apply(saved);

  if (btn) {
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      localStorage.setItem("resume-bento-theme", next);
      apply(next);
    });
  }
}

function initMobileMenu() {
  const btn = document.getElementById("mobile-menu-btn");
  const drawer = document.getElementById("mobile-drawer");
  if (!btn || !drawer) return;

  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!open));
    drawer.hidden = open;
  });

  drawer.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      btn.setAttribute("aria-expanded", "false");
      drawer.hidden = true;
    });
  });
}

function initCompetencyTabs() {
  const tabBar = document.getElementById("comp-tabs");
  const panel = document.getElementById("comp-panel");
  const list = window.RESUME_DATA?.competencies || [];
  if (!tabBar || !panel || !list.length) return;

  function selectTab(id) {
    const item = list.find((c) => c.id === id) || list[0];
    tabBar.querySelectorAll(".tab-btn").forEach((b) => {
      const active = b.dataset.compId === item.id;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });

    panel.innerHTML = `
      <h3>${esc(item.title)}</h3>
      <ul class="bullet-list">
        ${item.bullets
          .map((b) => `<li><strong>${esc(b.lead)}:</strong> ${esc(b.text)}</li>`)
          .join("")}
      </ul>
    `;
  }

  tabBar.innerHTML = list
    .map(
      (c, idx) =>
        `<button class="tab-btn${idx === 0 ? " is-active" : ""}" type="button" role="tab" aria-selected="${
          idx === 0
        }" data-comp-id="${esc(c.id)}">${esc(c.shortTitle)}</button>`
    )
    .join("");

  tabBar.querySelectorAll(".tab-btn").forEach((b) => {
    b.addEventListener("click", () => selectTab(b.dataset.compId));
  });

  selectTab(list[0].id);
}

function initEcosystem() {
  const eco = window.RESUME_DATA?.ecosystem || {};
  const panel = document.getElementById("eco-panel");
  const buttons = document.querySelectorAll("[data-eco]");
  if (!panel || !buttons.length) return;

  function render(key) {
    const node = eco[key];
    if (!node) return;
    buttons.forEach((b) => {
      const active = b.dataset.eco === key;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });

    panel.innerHTML = `
      <h3>${esc(node.title)}</h3>
      <span class="eco-role mono">${esc(node.role)}</span>
      <p class="eco-desc">${esc(node.description)}</p>
      <ul class="bullet-list">
        ${node.workflows.map((w) => `<li>${esc(w)}</li>`).join("")}
      </ul>
      <div class="chip-row">
        ${node.tools.map((t) => `<span class="tool-chip">${esc(t)}</span>`).join("")}
      </div>
    `;
  }

  buttons.forEach((b) => b.addEventListener("click", () => render(b.dataset.eco)));
  render("operations");
}

function initMetersAndTools() {
  const meterList = document.getElementById("meter-list");
  const profs = window.RESUME_DATA?.proficiencies || [];
  if (meterList) {
    meterList.innerHTML = profs
      .map(
        (p) => `
          <div>
            <div class="meter-head">
              <span>${esc(p.label)}</span>
              <span class="mono">${p.level}%</span>
            </div>
            <div class="meter-track" role="progressbar" aria-valuenow="${p.level}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(p.label)}">
              <div class="meter-fill" style="width:${p.level}%"></div>
            </div>
          </div>
        `
      )
      .join("");
  }

  const groupsEl = document.getElementById("tools-groups");
  const emptyEl = document.getElementById("tools-empty");
  const searchInput = document.getElementById("tool-search");
  const filterBtns = document.querySelectorAll("[data-tool-cat]");
  const toolGroups = window.RESUME_DATA?.toolGroups || [];
  if (!groupsEl || !searchInput) return;

  let activeCat = "all";
  let query = "";

  function renderTools() {
    const q = query.trim().toLowerCase();
    const visible = toolGroups
      .filter((g) => activeCat === "all" || g.id === activeCat)
      .map((g) => ({
        ...g,
        items: g.items.filter((item) => item.toLowerCase().includes(q))
      }))
      .filter((g) => g.items.length > 0);

    if (!visible.length) {
      groupsEl.innerHTML = "";
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;
    groupsEl.innerHTML = visible
      .map(
        (g) => `
          <div>
            <div class="tool-group-label">${esc(g.label)}</div>
            <div class="chip-row">
              ${g.items.map((t) => `<span class="tool-chip">${esc(t)}</span>`).join("")}
            </div>
          </div>
        `
      )
      .join("");
  }

  filterBtns.forEach((b) => {
    b.addEventListener("click", () => {
      activeCat = b.dataset.toolCat;
      filterBtns.forEach((x) => x.classList.toggle("is-active", x === b));
      renderTools();
    });
  });

  searchInput.addEventListener("input", (e) => {
    query = e.target.value;
    renderTools();
  });

  renderTools();
}

function initWorkGrid() {
  const grid = document.getElementById("exp-grid");
  const countEl = document.getElementById("exp-count");
  const filterBtns = document.querySelectorAll("[data-exp-cat]");
  const roles = window.RESUME_DATA?.workHistory || [];
  if (!grid) return;

  let activeCat = "all";

  function render() {
    const filtered = roles.filter((r) => activeCat === "all" || r.category === activeCat);
    if (countEl) countEl.textContent = `Showing ${filtered.length} of ${roles.length} roles`;

    grid.innerHTML = filtered
      .map(
        (r) => `
          <article class="bento-tile exp-card">
            <div class="exp-top">
              <h3>${esc(r.role)}</h3>
              <span class="exp-date mono">${esc(r.dates)}</span>
            </div>
            <div class="exp-meta">
              <span class="exp-client">${esc(r.client)}</span>
              <span class="exp-badge">${esc(r.categoryLabel)}</span>
            </div>
            <ul class="bullet-list">
              ${r.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}
            </ul>
          </article>
        `
      )
      .join("");
  }

  filterBtns.forEach((b) => {
    b.addEventListener("click", () => {
      activeCat = b.dataset.expCat;
      filterBtns.forEach((x) => x.classList.toggle("is-active", x === b));
      render();
    });
  });

  render();
}

function initCopyAndPrint() {
  const toast = document.getElementById("toast");
  const toastMsg = document.getElementById("toast-message");
  let timer = null;

  function showToast(msg) {
    if (!toast || !toastMsg) return;
    toastMsg.textContent = msg;
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  async function copy(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const t = document.createElement("textarea");
        t.value = text;
        t.style.position = "fixed";
        t.style.opacity = "0";
        document.body.appendChild(t);
        t.select();
        document.execCommand("copy");
        document.body.removeChild(t);
      }
      showToast(`Copied ${text}`);
    } catch {
      showToast("Unable to copy automatically");
    }
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => copy(btn.dataset.copy));
  });

  const printBtn = document.getElementById("print-btn");
  if (printBtn) printBtn.addEventListener("click", () => window.print());
  document.querySelectorAll("[data-print-trigger]").forEach((b) => {
    b.addEventListener("click", () => window.print());
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initMobileMenu();
  initCompetencyTabs();
  initEcosystem();
  initMetersAndTools();
  initWorkGrid();
  initCopyAndPrint();
});
