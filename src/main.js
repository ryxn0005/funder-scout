import {
  assessOpportunity,
  buildChatAnswer,
  formatDate,
  marysHouseProfile,
  normalizeImportedOpportunities,
  opportunities,
  rankedOpportunities
} from "./lib/funderScout.js";

const state = {
  opportunities,
  onlineStatus: "Using seeded demo data. Run npm run fetch:opportunities to load online leads.",
  onlineGeneratedAt: "",
  selectedId: "nsw-womens-safety",
  query: "",
  type: "all",
  page: 0,
  chat: [
    {
      role: "assistant",
      text: "Ask about eligibility, required documents, deadlines, fit score, or similar opportunities."
    }
  ],
  explainOpen: false,
  reportOpen: false
};

const app = document.querySelector("#app");

function getVisibleOpportunities() {
  const query = state.query.trim().toLowerCase();
  return rankedOpportunities(state.opportunities).filter((item) => {
    const typeMatch = state.type === "all" || item.type === state.type;
    const text = `${item.name} ${item.funder} ${item.summary} ${item.causeAreas.join(" ")}`.toLowerCase();
    return typeMatch && (!query || text.includes(query));
  });
}

function selectedOpportunity() {
  return state.opportunities.find((item) => item.id === state.selectedId) || state.opportunities[0];
}

function getOpportunityWindow(items) {
  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(state.page, totalPages - 1);

  return {
    page,
    pageSize,
    totalPages,
    start: page * pageSize,
    items: items.slice(page * pageSize, page * pageSize + pageSize)
  };
}

function render() {
  const items = getVisibleOpportunities();
  const window = getOpportunityWindow(items);
  const selected = selectedOpportunity();
  const selectedAssessment = assessOpportunity(selected, marysHouseProfile);

  app.innerHTML = `
    <header class="topbar">
      <div>
        <p class="eyebrow">Hackathon prototype</p>
        <h1>Funder Scout</h1>
      </div>
      <button class="primary" data-action="report">Prospect report</button>
    </header>

    <main class="shell">
      <section class="profile-panel">
        <p class="eyebrow">Organisation profile</p>
        <h2>${marysHouseProfile.name}</h2>
        <p>${marysHouseProfile.status} supporting women and children escaping domestic and family violence across NSW.</p>
        <div class="tag-list">
          ${marysHouseProfile.causes.map((tag) => `<span>${tag}</span>`).join("")}
        </div>
        <div class="source-block">
          ${marysHouseProfile.sources.map((source) => `<a href="${source.url}" target="_blank" rel="noreferrer">${source.label}</a>`).join("")}
        </div>
      </section>

      <section class="dashboard">
        <div class="data-status">
          <strong>Data source:</strong> ${state.onlineStatus}
          ${state.onlineGeneratedAt ? `<span>Generated ${new Date(state.onlineGeneratedAt).toLocaleString("en-AU")}</span>` : ""}
        </div>
        <div class="toolbar">
          <label>
            <span>Search opportunities</span>
            <input id="search" value="${state.query}" placeholder="women's safety, housing, philanthropist..." />
          </label>
          <label>
            <span>Type</span>
            <select id="type">
              ${["all", "grant", "foundation", "corporate", "philanthropist"].map((type) => `<option value="${type}" ${state.type === type ? "selected" : ""}>${type}</option>`).join("")}
            </select>
          </label>
        </div>

        <div class="cards">
          ${window.items.map(renderCard).join("")}
        </div>
        <div class="pager">
          <button class="secondary" data-action="prev-page" ${window.page === 0 ? "disabled" : ""}>Previous</button>
          <span>Window ${window.page + 1} of ${window.totalPages} · showing ${items.length ? window.start + 1 : 0}-${Math.min(window.start + window.pageSize, items.length)} of ${items.length}</span>
          <button class="secondary" data-action="next-page" ${window.page >= window.totalPages - 1 ? "disabled" : ""}>Next</button>
        </div>
      </section>

      <aside class="detail">
        ${renderDetail(selected, selectedAssessment)}
      </aside>
    </main>

    ${state.explainOpen ? renderExplain(selected, selectedAssessment) : ""}
    ${state.reportOpen ? renderReport() : ""}
  `;

  bindEvents();
}

function renderCard(item) {
  const assessment = item.assessment;
  return `
    <article class="card ${state.selectedId === item.id ? "selected" : ""}" data-id="${item.id}">
      <div class="card-head">
        <span class="type">${item.type}</span>
        <strong>${assessment.score}/100</strong>
      </div>
      <h3>${item.name}</h3>
      <p>${item.funder}</p>
      <p class="muted">${item.summary}</p>
      <div class="meta-row">
        <span>${assessment.eligibility}</span>
        <span>${formatDate(item.deadline)}</span>
      </div>
    </article>
  `;
}

function renderDetail(item, assessment) {
  return `
    <div class="detail-head">
      <div>
        <p class="eyebrow">${item.type}</p>
        <h2>${item.name}</h2>
        <p>${item.funder}</p>
      </div>
      <div class="score">${assessment.score}</div>
    </div>
    <div class="notice">AI-assisted research only. Human verification required before applying or contacting a donor.</div>
    <dl class="facts">
      <div><dt>Amount</dt><dd>${item.amount}</dd></div>
      <div><dt>Deadline</dt><dd>${formatDate(item.deadline)}</dd></div>
      <div><dt>Eligibility</dt><dd>${assessment.eligibility}</dd></div>
      <div><dt>Documents</dt><dd>${item.requiredDocuments.join(", ")}</dd></div>
      <div><dt>Focus areas</dt><dd>${item.causeAreas.join(", ")}</dd></div>
      <div><dt>Beneficiaries</dt><dd>${item.beneficiaries.join(", ")}</dd></div>
      <div><dt>Location</dt><dd>${item.location.join(", ")}</dd></div>
      <div><dt>Purpose</dt><dd>${item.fundingPurpose.join(", ")}</dd></div>
    </dl>
    <button class="secondary" data-action="explain">Explain score</button>
    <section>
      <h3>Recommendation</h3>
      <p>${assessment.recommendation}</p>
      <h3>Eligibility criteria found</h3>
      <ul>${(item.eligibilityCriteria || ["Verify eligibility on source page."]).map((criterion) => `<li>${criterion}</li>`).join("")}</ul>
      <h3>Application process</h3>
      <ul>${(item.applicationProcess || ["Open source page to confirm application steps."]).map((step) => `<li>${step}</li>`).join("")}</ul>
      <h3>Source excerpt</h3>
      <p>${item.sourceExcerpt || item.summary}</p>
      <h3>Giving history</h3>
      ${item.givingHistory.length ? item.givingHistory.map((row) => `<p>${row.year}: ${row.recipient}, ${row.amount}, ${row.cause}</p>`).join("") : "<p>No giving history found in seeded demo data.</p>"}
      <h3>How to connect</h3>
      <ul>${item.signals.map((signal) => `<li>${signal}</li>`).join("")}</ul>
      <h3>Source</h3>
      <a href="${item.sourceUrl}" target="_blank" rel="noreferrer">${item.sourceUrl}</a>
    </section>
    <section class="chat">
      <h3>Grant and donor assistant</h3>
      <div class="messages">
        ${state.chat.map((message) => `<div class="message ${message.role}">${message.text.replaceAll("\n", "<br />")}</div>`).join("")}
      </div>
      <form id="chat-form">
        <input id="chat-input" placeholder="Ask about this opportunity..." />
        <button class="primary">Ask</button>
      </form>
    </section>
  `;
}

function renderExplain(item, assessment) {
  return `
    <div class="modal-backdrop" data-action="close-modal">
      <section class="modal" role="dialog" aria-modal="true" aria-label="Score explanation">
        <button class="icon-button" data-action="close-modal">x</button>
        <h2>Why ${assessment.score}/100?</h2>
        <div class="breakdown">
          ${Object.entries(assessment.breakdown).map(([key, value]) => `<div><span>${key}</span><strong>${value}</strong></div>`).join("")}
        </div>
        <h3>Matched evidence</h3>
        <p>${assessment.summary}</p>
        <h3>Risks and missing checks</h3>
        <ul>${assessment.missing.map((risk) => `<li>${risk}</li>`).join("")}</ul>
        <p class="muted">Source: <a href="${item.sourceUrl}" target="_blank" rel="noreferrer">${item.sourceUrl}</a></p>
      </section>
    </div>
  `;
}

function renderReport() {
  const rows = rankedOpportunities(state.opportunities);
  return `
    <div class="modal-backdrop" data-action="close-report">
      <section class="modal wide" role="dialog" aria-modal="true" aria-label="Prospect report">
        <button class="icon-button" data-action="close-report">x</button>
        <h2>Prospect report</h2>
        <table>
          <thead><tr><th>Rank</th><th>Funder</th><th>Score</th><th>Deadline</th><th>Eligibility</th><th>Source</th></tr></thead>
          <tbody>
            ${rows.map((item, index) => `<tr><td>${index + 1}</td><td>${item.funder}</td><td>${item.assessment.score}</td><td>${formatDate(item.deadline)}</td><td>${item.assessment.eligibility}</td><td><a href="${item.sourceUrl}" target="_blank" rel="noreferrer">Open</a></td></tr>`).join("")}
          </tbody>
        </table>
        <p class="notice">AI-generated content. All data requires independent human verification before use. Mary's House Services - ${formatDate("2026-05-29")}</p>
      </section>
    </div>
  `;
}

function bindEvents() {
  document.querySelectorAll("[data-id]").forEach((card) => {
    card.addEventListener("click", () => {
      state.selectedId = card.dataset.id;
      state.chat = state.chat.slice(0, 1);
      render();
    });
  });

  document.querySelector("#search")?.addEventListener("input", (event) => {
    state.query = event.target.value;
    state.page = 0;
    render();
  });

  document.querySelector("#type")?.addEventListener("change", (event) => {
    state.type = event.target.value;
    state.page = 0;
    render();
  });

  document.querySelectorAll("[data-action]").forEach((element) => {
    element.addEventListener("click", (event) => {
      const action = event.currentTarget.dataset.action;
      if (action === "explain") state.explainOpen = true;
      if (action === "close-modal") state.explainOpen = false;
      if (action === "report") state.reportOpen = true;
      if (action === "close-report") state.reportOpen = false;
      if (action === "prev-page") state.page = Math.max(0, state.page - 1);
      if (action === "next-page") state.page += 1;
      render();
    });
  });

  document.querySelector("#chat-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.querySelector("#chat-input");
    const text = input.value.trim();
    if (!text) return;
    state.chat.push({ role: "user", text });
    state.chat.push({ role: "assistant", text: buildChatAnswer(text, selectedOpportunity(), state.opportunities) });
    render();
  });
}

async function loadOnlineOpportunities() {
  try {
    const response = await fetch("/opportunities.json", { cache: "no-store" });
    if (!response.ok) return;
    const payload = await response.json();
    if (!Array.isArray(payload.opportunities) || payload.opportunities.length === 0) return;
    state.opportunities = normalizeImportedOpportunities(payload.opportunities);
    state.onlineStatus = `${payload.opportunities.length} online leads loaded from public source cache; seeded demo data kept as fallback.`;
    state.onlineGeneratedAt = payload.generatedAt || "";
  } catch {
    state.onlineStatus = "Online cache not found. Using seeded demo data.";
  }
}

loadOnlineOpportunities().finally(render);
