import { writeFile, mkdir } from "node:fs/promises";

import {
  buildKeywordOpportunity,
  mergeOpportunityLists,
  parseNswGrantCards
} from "../src/lib/opportunityImport.js";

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
  const opportunities = mergeOpportunityLists(lists);

  const payload = {
    generatedAt: new Date().toISOString(),
    sourceCount: SOURCES.length,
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

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
