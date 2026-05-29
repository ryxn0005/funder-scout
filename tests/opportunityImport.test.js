import test from "node:test";
import assert from "node:assert/strict";

import {
  buildKeywordOpportunity,
  enrichOpportunityFromPage,
  mergeOpportunityLists,
  parseNswGrantCards
} from "../src/lib/opportunityImport.js";

test("parseNswGrantCards extracts open NSW grant cards from listing HTML", () => {
  const html = `
    <main>
      <h3>Women's Safety Community Grants</h3>
      <p>Up to $100,000</p>
      <p>For: Not-for-profit</p>
      <p>This grant supports women, children and community safety projects.</p>
      <p>Status: Open | Closing 12 July 2026</p>
      <a href="/grants-and-funding/womens-safety-community-grants">Read more</a>
    </main>
  `;

  const results = parseNswGrantCards(html, "https://www.nsw.gov.au/grants-and-funding");

  assert.equal(results.length, 1);
  assert.equal(results[0].name, "Women's Safety Community Grants");
  assert.equal(results[0].funder, "NSW Government");
  assert.equal(results[0].deadline, "2026-07-12");
  assert.equal(results[0].amount, "Up to $100,000");
  assert.equal(results[0].sourceUrl, "https://www.nsw.gov.au/grants-and-funding/womens-safety-community-grants");
  assert.ok(results[0].causeAreas.includes("women's safety"));
  assert.match(results[0].sourceExcerpt, /women, children and community safety/i);
});

test("buildKeywordOpportunity normalizes a public source hit into app schema", () => {
  const result = buildKeywordOpportunity({
    title: "Foundation supports domestic violence housing projects",
    url: "https://example.org/grants",
    snippet: "Applications are open to Australian not-for-profits supporting women and children."
  });

  assert.equal(result.type, "foundation");
  assert.equal(result.evidenceConfidence, "Medium");
  assert.ok(result.beneficiaries.includes("women"));
  assert.ok(result.sourceUrl.includes("example.org"));
});

test("buildKeywordOpportunity detects corporate and philanthropist leads", () => {
  const corporate = buildKeywordOpportunity({
    title: "Corporate community giving program",
    url: "https://company.example/community",
    snippet: "Sponsorship for not-for-profit organisations with audited financial statements."
  });
  const philanthropist = buildKeywordOpportunity({
    title: "Individual donor philanthropy trust",
    url: "https://foundation.example/trust",
    snippet: "Philanthropist backed funding for housing, women and children in ACT and NSW with financial statements."
  });

  assert.equal(corporate.type, "corporate");
  assert.equal(philanthropist.type, "philanthropist");
  assert.ok(philanthropist.location.includes("ACT"));
  assert.ok(philanthropist.requiredDocuments.includes("latest financial statements"));
});

test("buildKeywordOpportunity treats generic domestic travel as non-DFV", () => {
  const result = buildKeywordOpportunity({
    title: "Domestic Travel Fund",
    url: "https://example.org/travel",
    snippet: "Funding supports domestic travel for artists."
  });

  assert.deepEqual(result.causeAreas, ["community services"]);
});

test("buildKeywordOpportunity handles sparse source hits safely", () => {
  const result = buildKeywordOpportunity({
    title: "",
    url: "",
    snippet: ""
  });

  assert.equal(result.funder, "Unknown funder");
  assert.equal(result.evidenceConfidence, "Low");
  assert.equal(result.deadline, "2026-12-31");
});

test("mergeOpportunityLists deduplicates by source URL and keeps seeded fallback data", () => {
  const first = buildKeywordOpportunity({
    title: "Community grant",
    url: "https://example.org/grant",
    snippet: "Open to not-for-profit community services."
  });
  const duplicate = { ...first, name: "Duplicate title" };

  const merged = mergeOpportunityLists([[first], [duplicate]]);

  assert.equal(merged.length, 1);
  assert.equal(merged[0].name, "Community grant");
});

test("enrichOpportunityFromPage adds page-derived details without losing normalized fields", () => {
  const opportunity = buildKeywordOpportunity({
    title: "Women safety housing grant",
    url: "https://example.org/grant",
    snippet: "Open to Australian charities."
  });
  const enriched = enrichOpportunityFromPage(
    opportunity,
    "<main><p>Applications close 20 August 2026.</p><p>Eligible applicants are not-for-profit charities supporting women and children escaping domestic violence.</p><p>Applicants must submit a project plan, budget and audited financial statements.</p></main>"
  );

  assert.equal(enriched.deadline, "2026-08-20");
  assert.ok(enriched.eligibilityCriteria.some((item) => item.includes("not-for-profit")));
  assert.ok(enriched.requiredDocuments.includes("latest financial statements"));
  assert.match(enriched.sourceExcerpt, /Eligible applicants/);
});
