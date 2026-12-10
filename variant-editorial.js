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
  const saved = localStorage.getItem("resume-editorial-theme") || "light";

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
      localStorage.setItem("resume-editorial-theme", next);
      apply(next);
    });
  }
}

function renderSidebarMeters() {
  const wrap = document.getElementById("sidebar-meters");
  const profs = window.RESUME_DATA?.proficiencies || [];
  if (!wrap) return;

  wrap.innerHTML = profs
    .map(
      (p) => `
        <div>
          <div class="meter-row-top">
            <span>${esc(p.label)}</span>
            <span class="mono">${p.level}%</span>
          </div>
          <div class="meter-bar" role="progressbar" aria-valuenow="${p.level}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(p.label)}">
            <div class="meter-bar-fill" style="width:${p.level}%"></div>
          </div>
        </div>
      `
    )
    .join("");
}

function renderCompetencies() {
  const grid = document.getElementById("comp-grid");
  const list = window.RESUME_DATA?.competencies || [];
  if (!grid) return;

  grid.innerHTML = list
    .map(
      (c) => `
        <article class="comp-card">
          <h3>${esc(c.title)}</h3>
          <ul class="bullet-list">
            ${c.bullets
              .map((b) => `<li><strong>${esc(b.lead)}:</strong> ${esc(b.text)}</li>`)
              .join("")}
          </ul>
        </article>
      `
    )
    .join("");
}

function initEcosystem() {
  const eco = window.RESUME_DATA?.ecosystem || {};
  const detail = document.getElementById("eco-detail");
  const buttons = document.querySelectorAll("[data-eco]");
  if (!detail || !buttons.length) return;

  function render(key) {
    const node = eco[key];
    if (!node) return;
    buttons.forEach((b) => {
      const active = b.dataset.eco === key;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });

    detail.innerHTML = `
      <div class="eco-detail-top">
        <h3>${esc(node.title)}</h3>
        <span class="eco-detail-role mono">${esc(node.role)}</span>
      </div>
      <p class="eco-detail-desc">${esc(node.description)}</p>
      <ul class="bullet-list">
        ${node.workflows.map((w) => `<li>${esc(w)}</li>`).join("")}
      </ul>
      <div class="chip-row">
        ${node.tools.map((t) => `<span class="ed-tag">${esc(t)}</span>`).join("")}
      </div>
    `;
  }

  buttons.forEach((b) => b.addEventListener("click", () => render(b.dataset.eco)));
  render("operations");
}

function initTools() {
  const listEl = document.getElementById("tools-list");
  const emptyEl = document.getElementById("tools-empty");
  const searchInput = document.getElementById("tool-search");
  const filterBtns = document.querySelectorAll("[data-tool-cat]");
  const toolGroups = window.RESUME_DATA?.toolGroups || [];
  if (!listEl || !searchInput) return;

  let activeCat = "all";
  let query = "";

  function render() {
    const q = query.trim().toLowerCase();
    const visible = toolGroups
      .filter((g) => activeCat === "all" || g.id === activeCat)
      .map((g) => ({
        ...g,
        items: g.items.filter((i) => i.toLowerCase().includes(q))
      }))
      .filter((g) => g.items.length > 0);

    if (!visible.length) {
      listEl.innerHTML = "";
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;
    listEl.innerHTML = visible
      .map(
        (g) => `
          <div>
            <div class="tool-cat-title">${esc(g.label)}</div>
            <div class="chip-row">
              ${g.items.map((t) => `<span class="ed-tag">${esc(t)}</span>`).join("")}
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
      render();
    });
  });

  searchInput.addEventListener("input", (e) => {
    query = e.target.value;
    render();
  });

  render();
}

function initLedger() {
  const ledger = document.getElementById("exp-ledger");
  const countEl = document.getElementById("exp-count");
  const filterBtns = document.querySelectorAll("[data-exp-cat]");
  const roles = window.RESUME_DATA?.workHistory || [];
  if (!ledger) return;

  let activeCat = "all";

  function render() {
    const filtered = roles.filter((r) => activeCat === "all" || r.category === activeCat);
    if (countEl) countEl.textContent = `Showing ${filtered.length} of ${roles.length} roles`;

    ledger.innerHTML = filtered
      .map(
        (r) => `
          <article class="ledger-row">
            <div class="ledger-left">
              <span class="ledger-dates mono">${esc(r.dates)}</span>
              <span class="ledger-badge">${esc(r.categoryLabel)}</span>
            </div>
            <div class="ledger-right">
              <h3>${esc(r.role)}</h3>
              <span class="ledger-client">${esc(r.client)}</span>
              <ul class="bullet-list">
                ${r.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}
              </ul>
            </div>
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
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderSidebarMeters();
  renderCompetencies();
  initEcosystem();
  initTools();
  initLedger();
  initCopyAndPrint();
});
