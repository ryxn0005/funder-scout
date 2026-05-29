import test from "node:test";
import assert from "node:assert/strict";

import {
  buildFundingSearchQueries,
  parseDuckDuckGoResults,
  parseExaResults,
  searchExa
} from "../src/lib/realSearch.js";

test("buildFundingSearchQueries creates Australian-first grant and donor searches", () => {
  const queries = buildFundingSearchQueries();

  assert.ok(queries.length >= 10);
  assert.ok(queries.some((query) => query.includes("site:grants.gov.au")));
  assert.ok(queries.some((query) => query.includes("philanthropist")));
  assert.ok(queries.every((query) => query.includes("Australia") || query.includes("NSW") || query.includes("site:")));
});

test("parseExaResults normalizes Exa search hits", () => {
  const hits = parseExaResults({
    results: [
      {
        title: "Domestic violence grant for women and children",
        url: "https://example.org/grant",
        text: "Open to Australian not-for-profits. Closing 30 June 2026. Up to $50,000."
      }
    ]
  });

  assert.equal(hits.length, 1);
  assert.equal(hits[0].title, "Domestic violence grant for women and children");
  assert.match(hits[0].snippet, /Closing 30 June 2026/);
});

test("parseDuckDuckGoResults extracts result titles, URLs and snippets", () => {
  const html = `
    <a class="result__a" href="https://example.org/foundation">Foundation grants for women</a>
    <a class="result__snippet">Funding for Australian charities supporting women and children.</a>
  `;

  const hits = parseDuckDuckGoResults(html);

  assert.equal(hits.length, 1);
  assert.equal(hits[0].url, "https://example.org/foundation");
  assert.match(hits[0].snippet, /Australian charities/);
});

test("searchExa calls the official Exa search endpoint", async () => {
  const calls = [];
  const hits = await searchExa({
    apiKey: "test-key",
    queries: ["Australia women safety grants"],
    maxResultsPerQuery: 2,
    fetchImpl: async (url, options) => {
      calls.push({ url, options });
      return {
        ok: true,
        json: async () => ({
          results: [{ title: "Grant", url: "https://example.org", text: "Open grant." }]
        })
      };
    }
  });

  assert.equal(calls[0].url, "https://api.exa.ai/search");
  assert.equal(calls[0].options.headers["x-api-key"], "test-key");
  assert.equal(JSON.parse(calls[0].options.body).numResults, 2);
  assert.equal(hits.length, 1);
});
