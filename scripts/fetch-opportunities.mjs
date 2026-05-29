import { writeFile, mkdir } from "node:fs/promises";

import {
  buildKeywordOpportunity,
  enrichOpportunityFromPage,
  mergeOpportunityLists,
  parseNswGrantCards
} from "../src/lib/opportunityImport.js";
import {
  buildFundingSearchQueries,
  searchDuckDuckGo,
  searchExa
} from "../src/lib/realSearch.js";

const SOURCES = [
  {
    name: "NSW Government grants",
    url: "https://www.nsw.gov.au/grants-and-funding",
    adapter: "nsw"
  },
  {
    name: "GrantConnect",
    url: "https://www.grants.gov.au/",
    adapter: "keyword"
  },
  {
    name: "Community Grants Hub",
    url: "https://www.communitygrants.gov.au/grants",
    adapter: "keyword"
  },
  {
    name: "Perpetual Impact Philanthropy",
    url: "https://www.perpetual.com.au/impact-philanthropy/",
    adapter: "keyword"
  },
  {
    name: "Philanthropy Australia",
    url: "https://www.philanthropy.org.au/",
    adapter: "keyword"
  }
];

async function main() {
  const fetched = await Promise.allSettled(SOURCES.map(fetchSource));
  const lists = fetched.map((result) => (result.status === "fulfilled" ? result.value : []));
  const searchResults = shouldRunRealSearch() ? await fetchSearchOpportunities() : [];
  lists.push(searchResults);
  const opportunities = mergeOpportunityLists(lists);

  const payload = {
    generatedAt: new Date().toISOString(),
    sourceCount: SOURCES.length,
    realSearch: shouldRunRealSearch(),
    note:
      "Generated from public online funding pages. Scraped fields are leads only and require human verification against source URLs.",
    opportunities
  };

  await mkdir("public", { recursive: true });
  await writeFile("public/opportunities.json", `${JSON.stringify(payload, null, 2)}\n`);

  console.log(`Wrote ${opportunities.length} online opportunities to public/opportunities.json`);
}

async function fetchSource(source) {
  const response = await fetch(source.url, {
    headers: {
      "user-agent": "FunderScoutHackathon/0.1 (+human verification required)"
    }
  });

  if (!response.ok) {
    throw new Error(`${source.name} returned ${response.status}`);
  }

  const html = await response.text();

  if (source.adapter === "nsw") {
    return parseNswGrantCards(html, source.url);
  }

  return [
    buildKeywordOpportunity({
      title: source.name,
      url: source.url,
      snippet: extractMetaDescription(html) || extractPageText(html)
    })
  ];
}

function extractMetaDescription(html) {
  const match = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i);
  return match ? decodeEntities(match[1]) : "";
}

function extractPageText(html) {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 400)
  );
}

function decodeEntities(value) {
  return value.replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"');
}

async function fetchSearchOpportunities() {
  const queries = buildFundingSearchQueries(getExtraKeywords());
  const maxResultsPerQuery = Number(process.env.SEARCH_RESULTS_PER_QUERY || getArgValue("--max-results") || 8);
  const provider = getArgValue("--provider") || (process.env.EXA_API_KEY ? "exa" : "duckduckgo");

  console.log(`Running real search via ${provider} with ${queries.length} queries...`);

  const hits =
    provider === "exa"
      ? await searchExa({
          apiKey: process.env.EXA_API_KEY,
          queries,
          maxResultsPerQuery
        })
      : await searchDuckDuckGo({
          queries,
          maxResultsPerQuery
        });

  const opportunities = hits.map((hit) =>
    buildKeywordOpportunity({
      title: hit.title,
      url: hit.url,
      snippet: hit.snippet
    })
  );

  return Promise.all(opportunities.map(hydrateOpportunity));
}

async function hydrateOpportunity(opportunity) {
  try {
    const response = await fetch(opportunity.sourceUrl, {
      headers: {
        "user-agent": "FunderScoutHackathon/0.1 (+human verification required)"
      }
    });
    if (!response.ok) return opportunity;
    return enrichOpportunityFromPage(opportunity, await response.text());
  } catch {
    return opportunity;
  }
}

function shouldRunRealSearch() {
  return process.argv.includes("--real") || process.env.REAL_SEARCH === "1";
}

function getExtraKeywords() {
  const value = getArgValue("--keywords") || process.env.SEARCH_KEYWORDS || "";
  return value.split(",").map((keyword) => keyword.trim()).filter(Boolean);
}

function getArgValue(name) {
  const exact = process.argv.find((arg) => arg.startsWith(`${name}=`));
  if (exact) return exact.slice(name.length + 1);

  const index = process.argv.indexOf(name);
  return index === -1 ? "" : process.argv[index + 1] || "";
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
