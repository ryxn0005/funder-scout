const DEFAULT_QUERIES = [
  'site:grants.gov.au Australia domestic family violence grant not-for-profit women children',
  'site:communitygrants.gov.au Australia women safety domestic violence grant charity',
  'site:nsw.gov.au NSW grants domestic violence women children not-for-profit',
  'site:vic.gov.au grants family violence women children not-for-profit Australia',
  'site:qld.gov.au grants domestic family violence women children charity Australia',
  'site:wa.gov.au grants family domestic violence women children not-for-profit Australia',
  'Australia foundation grants women safety domestic family violence charity',
  'Australia philanthropist domestic violence women children charity funding',
  'Australia corporate giving women safety domestic violence charity grants',
  'Australia charitable trust grants housing women children domestic violence',
  'Australia refuge crisis accommodation grants women children charity',
  'NSW Western Sydney women safety community grants not-for-profit'
];

export function buildFundingSearchQueries(extraKeywords = []) {
  const extras = extraKeywords
    .map((keyword) => keyword.trim())
    .filter(Boolean)
    .map((keyword) => `Australia ${keyword} grant foundation corporate giving philanthropist not-for-profit`);

  return [...DEFAULT_QUERIES, ...extras];
}

export async function searchExa({ apiKey, queries, maxResultsPerQuery = 8, fetchImpl = fetch }) {
  if (!apiKey) {
    throw new Error("EXA_API_KEY is required for Exa search.");
  }

  const results = [];

  for (const query of queries) {
    const response = await fetchImpl("https://api.exa.ai/search", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey
      },
      body: JSON.stringify({
        query,
        numResults: maxResultsPerQuery,
        type: "auto",
        contents: {
          text: {
            maxCharacters: 700
          }
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Exa search failed for "${query}" with ${response.status}`);
    }

    results.push(...parseExaResults(await response.json()));
  }

  return dedupeHits(results);
}

export async function searchDuckDuckGo({ queries, maxResultsPerQuery = 8, fetchImpl = fetch }) {
  const results = [];

  for (const query of queries) {
    const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
    const response = await fetchImpl(url, {
      headers: {
        "user-agent": "FunderScoutHackathon/0.1 (+human verification required)"
      }
    });

    if (!response.ok) {
      throw new Error(`DuckDuckGo search failed for "${query}" with ${response.status}`);
    }

    results.push(...parseDuckDuckGoResults(await response.text()).slice(0, maxResultsPerQuery));
  }

  return dedupeHits(results);
}

export function parseExaResults(payload) {
  return (payload.results || [])
    .filter((result) => result.url)
    .map((result) => ({
      title: cleanText(result.title || result.url),
      url: result.url,
      snippet: cleanText(result.text || result.summary || result.highlights?.join(" ") || ""),
      provider: "exa"
    }));
}

export function parseDuckDuckGoResults(html) {
  const titles = [...html.matchAll(/<a[^>]+class=["'][^"']*result__a[^"']*["'][^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)];
  const snippets = [...html.matchAll(/<a[^>]+class=["'][^"']*result__snippet[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi)];

  return titles
    .map((match, index) => ({
      title: cleanText(stripTags(match[2])),
      url: decodeDuckDuckGoUrl(match[1]),
      snippet: cleanText(stripTags(snippets[index]?.[1] || "")),
      provider: "duckduckgo"
    }))
    .filter((result) => result.url && result.title);
}

export function dedupeHits(hits) {
  const seen = new Set();
  const deduped = [];

  for (const hit of hits) {
    const key = normalizeUrl(hit.url);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    deduped.push(hit);
  }

  return deduped;
}

function decodeDuckDuckGoUrl(value) {
  const decoded = decodeHtml(value);
  try {
    const url = new URL(decoded, "https://duckduckgo.com");
    const redirected = url.searchParams.get("uddg");
    return redirected ? decodeURIComponent(redirected) : url.toString();
  } catch {
    return decoded;
  }
}

function normalizeUrl(value) {
  try {
    const url = new URL(value);
    url.hash = "";
    url.searchParams.delete("utm_source");
    url.searchParams.delete("utm_medium");
    url.searchParams.delete("utm_campaign");
    return url.toString().replace(/\/$/, "").toLowerCase();
  } catch {
    return "";
  }
}

function stripTags(value) {
  return value.replace(/<[^>]+>/g, " ");
}

function cleanText(value) {
  return decodeHtml(value).replace(/\s+/g, " ").trim();
}

function decodeHtml(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}
