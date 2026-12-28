(() => {
  const rulesModal = document.getElementById("rules-modal");
  const openBtn = document.getElementById("open-rules-menu-btn");
  const closeBtn = document.getElementById("close-rules-btn");
  const searchInput = document.getElementById("rules-search-input");
  const clearBtn = document.getElementById("rules-clear-btn");
  const statusEl = document.getElementById("rules-status");
  const resultsEl = document.getElementById("rules-results");
  const filterBar = document.getElementById("rules-filter-bar");
  const quickChips = document.getElementById("rules-quick-chips");

  if (!rulesModal || !openBtn) return;

  let entries = [];
  let loaded = false;
  let loading = false;
  let activeFilter = "all";
  let effectiveDate = "";
  let searchTimer = null;

  function escHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function parseComprehensiveRules(rawText) {
    const text = rawText.replace(/\r\n?/g, "\n");
    const parsed = [];

    // Extract effective date if present in header
    const dateMatch = text.match(/effective as of ([^\n]+)/i);
    effectiveDate = dateMatch ? dateMatch[1].trim() : "";

    // Find start of actual rules (skipping Table of Contents)
    const firstSubRule = text.indexOf("\n100.1.");
    let rulesStart = firstSubRule !== -1 ? text.lastIndexOf("\n100. ", firstSubRule) : 0;
    if (rulesStart === -1) rulesStart = Math.max(0, firstSubRule);

    // Find Glossary and Credits sections
    const creditsIdx = text.lastIndexOf("\nCredits\n");
    const bodyEnd = creditsIdx !== -1 ? creditsIdx : text.length;
    const glossaryIdx = text.lastIndexOf("\nGlossary\n", bodyEnd);

    const rulesSection = glossaryIdx !== -1
      ? text.slice(rulesStart, glossaryIdx)
      : text.slice(rulesStart, bodyEnd);

    const glossarySection = glossaryIdx !== -1
      ? text.slice(glossaryIdx + "\nGlossary\n".length, bodyEnd)
      : "";

    // 1. Parse numbered rules
    const lines = rulesSection.split("\n");
    const ruleRegex = /^(\d{3}(?:\.\d+[a-z]?)?)\.?\s+(.+)$/;
    let current = null;

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;

      const match = line.match(ruleRegex);
      if (match) {
        if (current) parsed.push(current);
        current = {
          type: "rules",
          id: match[1],
          title: match[1],
          text: match[2]
        };
      } else if (current && !/^\d+\.\s+/.test(line)) {
        // Continuation or Example line
        current.text += "\n" + line;
      }
    }
    if (current) parsed.push(current);

    // 2. Parse Glossary entries
    if (glossarySection) {
      const blocks = glossarySection.trim().split(/\n{2,}/);
      for (const block of blocks) {
        const bLines = block.split("\n").map(l => l.trim()).filter(Boolean);
        if (bLines.length >= 2) {
          const term = bLines[0];
          const def = bLines.slice(1).join("\n");
          parsed.push({
            type: "glossary",
            id: term.toLowerCase(),
            title: term,
            text: def
          });
        }
      }
    }

    // Precompute lowercase search string
    for (const item of parsed) {
      item.search = `${item.title} ${item.text}`.toLowerCase();
    }

    return parsed;
  }

  async function ensureRulesLoaded() {
    if (loaded || loading) return;
    loading = true;
    statusEl.textContent = "Loading Comprehensive Rules...";
    resultsEl.innerHTML = `<p class="helper-text">Loading rules.txt...</p>`;

    try {
      const res = await fetch("rules.txt");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw = await res.text();
      entries = parseComprehensiveRules(raw);
      loaded = true;
      renderResults();
    } catch {
      statusEl.textContent = "rules.txt not found";
      resultsEl.innerHTML = `
        <div class="info-card">
          <div class="item-title">Rulebook file missing</div>
          <p class="helper-text">
            Download the official <strong>Comprehensive Rules (.txt)</strong> from
            <em>magic.wizards.com/en/rules</em>, rename it to <strong>rules.txt</strong>,
            and place it in the root folder of your GitHub repository.
          </p>
        </div>
      `;
    } finally {
      loading = false;
    }
  }

  function formatRuleText(text, terms) {
    let html = escHtml(text);

    // Highlight search words (only non-numeric words >= 2 chars)
    const highlightWords = terms.filter(t => t.length >= 2 && !/^\d/.test(t));
    if (highlightWords.length) {
      const re = new RegExp(`(${highlightWords.map(escapeRegex).join("|")})`, "gi");
      html = html.replace(re, "<mark>$1</mark>");
    }

    // Make cross-references like "rule 702.19a" clickable
    html = html.replace(
      /\b(rules?\s+)(\d{3}(?:\.\d+[a-z]?)?)\b/gi,
      '$1<button type="button" class="rule-ref" data-rule-jump="$2">$2</button>'
    );

    return html;
  }

  function renderResults() {
    if (!loaded) return;
    const rawQuery = searchInput.value.trim();
    clearBtn.classList.toggle("hidden", !rawQuery);

    const pool = activeFilter === "all"
      ? entries
      : entries.filter(e => e.type === activeFilter);

    if (!rawQuery) {
      const dateInfo = effectiveDate ? ` · Effective ${effectiveDate}` : "";
      statusEl.textContent = `${entries.length.toLocaleString()} entries indexed${dateInfo}`;
      resultsEl.innerHTML = `
        <p class="helper-text">
          Enter a rule number (e.g. <strong>702.19</strong>, <strong>903</strong>), a keyword
          (e.g. <strong>Trample</strong>, <strong>Ward</strong>), or tap a quick topic above.
        </p>
      `;
      return;
    }

    const q = rawQuery.toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);
    const isNumQuery = /^\d{3}/.test(q);

    const scored = [];
    for (const item of pool) {
      if (isNumQuery) {
        if (item.type !== "rules") continue;
        if (item.id === q) {
          scored.push({ item, score: 1000 });
        } else if (item.id.startsWith(q)) {
          scored.push({ item, score: 500 - item.id.length });
        } else if (item.search.includes(q)) {
          scored.push({ item, score: 100 });
        }
      } else {
        if (!terms.every(t => item.search.includes(t))) continue;
        let score = 10;
        const titleLower = item.title.toLowerCase();
        if (titleLower === q) score += 500;
        else if (titleLower.includes(q)) score += 200;
        if (item.type === "glossary") score += 40;
        if (item.type === "rules" && /^\d{3}\.\d+$/.test(item.id) && item.text.length < 60) {
          score += 80; // Keyword ability heading (e.g., "702.19. Trample")
        }
        scored.push({ item, score });
      }
    }

    scored.sort((a, b) => b.score - a.score);

    const maxShown = 60;
    const shown = scored.slice(0, maxShown);
    statusEl.textContent = scored.length > maxShown
      ? `Showing top ${maxShown} of ${scored.length} matches`
      : `${scored.length} match${scored.length === 1 ? "" : "es"}`;

    if (!shown.length) {
      resultsEl.innerHTML = `<p class="helper-text">No rules found for "${escHtml(rawQuery)}".</p>`;
      return;
    }

    resultsEl.innerHTML = shown.map(({ item }) => `
      <article class="rule-card ${item.type === "glossary" ? "glossary" : ""}">
        <div class="rule-card-head">
          <span class="rule-num">${escHtml(item.title)}</span>
          <span class="rule-kind">${item.type === "glossary" ? "Glossary" : "Rule"}</span>
        </div>
        <div class="rule-text">${formatRuleText(item.text, terms)}</div>
      </article>
    `).join("");

    resultsEl.scrollTop = 0;

    resultsEl.querySelectorAll("[data-rule-jump]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeFilter = "all";
        updateFilterButtons();
        searchInput.value = btn.dataset.ruleJump;
        renderResults();
      });
    });
  }

  function updateFilterButtons() {
    filterBar.querySelectorAll("button").forEach(b => {
      b.classList.toggle("active", b.dataset.rfilter === activeFilter);
    });
  }

  function openRules() {
    const menuModal = document.getElementById("menu-modal");
    if (menuModal) menuModal.classList.add("hidden");
    rulesModal.classList.remove("hidden");
    ensureRulesLoaded();
    setTimeout(() => searchInput.focus(), 80);
  }

  openBtn.addEventListener("click", openRules);
  closeBtn.addEventListener("click", () => rulesModal.classList.add("hidden"));
  rulesModal.addEventListener("click", (e) => {
    if (e.target === rulesModal) rulesModal.classList.add("hidden");
  });

  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(renderResults, 140);
  });

  clearBtn.addEventListener("click", () => {
    searchInput.value = "";
    renderResults();
    searchInput.focus();
  });

  filterBar.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.rfilter;
      updateFilterButtons();
      renderResults();
    });
  });

  quickChips.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      activeFilter = "rules";
      updateFilterButtons();
      searchInput.value = btn.dataset.rjump;
      renderResults();
    });
  });
})();
