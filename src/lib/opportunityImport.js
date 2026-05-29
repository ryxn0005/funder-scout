const DEFAULT_DEADLINE = "2026-12-31";
const MONTHS = {
  january: "01",
  february: "02",
  march: "03",
  april: "04",
  may: "05",
  june: "06",
  july: "07",
  august: "08",
  september: "09",
  october: "10",
  november: "11",
  december: "12"
};

export function parseNswGrantCards(html, baseUrl) {
  const text = stripHtmlNoise(html);
  const lines = text.split("\n").filter(Boolean);
  const chunks = lines
    .map((line, index) => ({ line, index }))
    .filter(({ line }) => /Status:\s*Open|Closing\s+\d{1,2}\s+[A-Za-z]+\s+\d{4}/i.test(line))
    .map(({ index }) => lines.slice(Math.max(0, index - 4), index + 2).join("\n"));

  return chunks
    .map((chunk) => buildNswOpportunity(chunk, html, baseUrl))
    .filter(Boolean)
    .slice(0, 30);
}

export function buildKeywordOpportunity(hit) {
  const title = decodeText(hit.title || "Untitled funding opportunity");
  const snippet = decodeText(hit.snippet || hit.description || "");
  const combined = `${title} ${snippet}`.toLowerCase();

  return withDefaults({
    id: slugify(`${title}-${hit.url}`),
    name: title,
    funder: inferFunder(title, hit.url),
    type: inferType(combined, hit.url),
    amount: extractAmount(snippet),
    deadline: extractDeadline(snippet) || DEFAULT_DEADLINE,
    location: inferLocation(combined),
    causeAreas: inferCauseAreas(combined),
    beneficiaries: inferBeneficiaries(combined),
    applicantTypes: inferApplicantTypes(combined),
    fundingPurpose: inferFundingPurpose(combined),
    requiredDocuments: inferRequiredDocuments(combined),
    summary: snippet || "Public funding source discovered online. Review the source page for details.",
    sourceExcerpt: snippet || "No source excerpt captured.",
    eligibilityCriteria: inferEligibilityCriteria(combined),
    applicationProcess: inferApplicationProcess(combined),
    givingHistory: [],
    signals: inferSignals(combined),
    sourceUrl: hit.url,
    evidenceConfidence: hit.url ? "Medium" : "Low",
    retrievedAt: new Date().toISOString()
  });
}

export function enrichOpportunityFromPage(opportunity, html) {
  const text = stripHtmlNoise(html);
  const combined = `${opportunity.name} ${opportunity.summary} ${text}`.toLowerCase();
  const deadline = extractDeadline(text) || opportunity.deadline;

  return withDefaults({
    ...opportunity,
    deadline,
    amount: opportunity.amount === "Amount not listed" ? extractAmount(text) : opportunity.amount,
    causeAreas: mergeUnique(opportunity.causeAreas, inferCauseAreas(combined)),
    beneficiaries: mergeUnique(opportunity.beneficiaries, inferBeneficiaries(combined)),
    applicantTypes: mergeUnique(opportunity.applicantTypes, inferApplicantTypes(combined)),
    fundingPurpose: mergeUnique(opportunity.fundingPurpose, inferFundingPurpose(combined)),
    requiredDocuments: mergeUnique(opportunity.requiredDocuments, inferRequiredDocuments(combined)),
    eligibilityCriteria: mergeUnique(opportunity.eligibilityCriteria, inferEligibilityCriteria(combined)),
    applicationProcess: mergeUnique(opportunity.applicationProcess, inferApplicationProcess(combined)),
    sourceExcerpt: bestExcerpt(text, opportunity.name),
    evidenceConfidence: text.length > 500 ? "High" : opportunity.evidenceConfidence
  });
}

export function mergeOpportunityLists(lists) {
  const seen = new Set();
  const merged = [];

  for (const item of lists.flat()) {
    const key = (item.sourceUrl || item.id || item.name).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(withDefaults(item));
  }

  return merged;
}

function buildNswOpportunity(chunk, html, baseUrl) {
  const lines = chunk.split("\n").map((line) => line.replace(/^#+\s*/, "").trim()).filter(Boolean);
  const name = lines.find((line) => !/^(Up to|From|For:|Status:|Closing|This grant|Funding|Read more|Apply|Learn more)$/i.test(line));
  if (!name) return null;

  const amountLine = lines.find((line) => /\$|Up to|From/i.test(line)) || "Amount not listed";
  const forLine = lines.find((line) => /^For:/i.test(line)) || "";
  const deadline = extractDeadline(chunk) || DEFAULT_DEADLINE;
  const sourceUrl = extractLinkForTitle(html, name, baseUrl) || baseUrl;
  const combined = `${name} ${chunk}`.toLowerCase();

  return withDefaults({
    id: slugify(`nsw-${name}`),
    name,
    funder: "NSW Government",
    type: "grant",
    amount: amountLine,
    deadline,
    location: ["Australia", "NSW"],
    causeAreas: inferCauseAreas(combined),
    beneficiaries: inferBeneficiaries(combined),
    applicantTypes: inferApplicantTypes(`${combined} ${forLine}`),
    fundingPurpose: inferFundingPurpose(combined),
    requiredDocuments: inferRequiredDocuments(combined),
    summary: firstSentence(lines.find((line) => line.length > 80) || chunk),
    givingHistory: [],
    signals: ["Public NSW grant listing", "Online source retrieved", "Human verification required"],
    sourceUrl,
    evidenceConfidence: "High",
    retrievedAt: new Date().toISOString()
  });
}

function withDefaults(item) {
  return {
    id: item.id || slugify(`${item.name}-${item.sourceUrl}`),
    name: item.name || "Untitled opportunity",
    funder: item.funder || "Unknown funder",
    type: item.type || "grant",
    amount: item.amount || "Amount not listed",
    deadline: item.deadline || DEFAULT_DEADLINE,
    location: item.location?.length ? item.location : ["Australia"],
    causeAreas: item.causeAreas?.length ? item.causeAreas : ["community services"],
    beneficiaries: item.beneficiaries?.length ? item.beneficiaries : ["women", "children", "families"],
    applicantTypes: item.applicantTypes?.length ? item.applicantTypes : ["not-for-profit", "registered charity"],
    fundingPurpose: item.fundingPurpose?.length ? item.fundingPurpose : ["program delivery"],
    requiredDocuments: item.requiredDocuments?.length
      ? item.requiredDocuments
      : ["grant guidelines", "project budget", "organisation details"],
    eligibilityCriteria: item.eligibilityCriteria?.length
      ? item.eligibilityCriteria
      : inferEligibilityCriteria(`${item.name || ""} ${item.summary || ""}`.toLowerCase()),
    applicationProcess: item.applicationProcess?.length
      ? item.applicationProcess
      : inferApplicationProcess(`${item.name || ""} ${item.summary || ""}`.toLowerCase()),
    summary: item.summary || "Review source page for opportunity details.",
    sourceExcerpt: item.sourceExcerpt || item.summary || "Review source page for opportunity details.",
    givingHistory: item.givingHistory || [],
    signals: item.signals?.length ? item.signals : ["Online source retrieved"],
    sourceUrl: item.sourceUrl || "",
    evidenceConfidence: item.evidenceConfidence || "Medium",
    retrievedAt: item.retrievedAt || new Date().toISOString()
  };
}

function stripHtmlNoise(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h1|h2|h3|article|section)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => decodeText(line).trim())
    .filter(Boolean)
    .join("\n");
}

function decodeText(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function extractDeadline(value) {
  const match = value.match(/(?:Applications\s+close|Closing|closes|close date)[:\s]*(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/i);
  if (!match) return "";
  const month = MONTHS[match[2].toLowerCase()];
  if (!month) return "";
  return `${match[3]}-${month}-${match[1].padStart(2, "0")}`;
}

function extractAmount(value) {
  const match = value.match(/(?:up to|from)?\s*\$[\d,]+(?:\s*(?:to|-)\s*\$[\d,]+)?/i);
  return match ? match[0].trim() : "Amount not listed";
}

function extractLinkForTitle(html, title, baseUrl) {
  const escaped = escapeRegExp(title);
  const nearbyLink = new RegExp(`<a[^>]+href=["']([^"']+)["'][^>]*>\\s*${escaped}\\s*</a>`, "i").exec(html);
  if (nearbyLink) return new URL(nearbyLink[1], baseUrl).toString();

  const titleIndex = html.toLowerCase().indexOf(title.toLowerCase());
  if (titleIndex === -1) return "";
  const afterTitle = html.slice(titleIndex, titleIndex + 1200);
  const nextLink = /<a[^>]+href=["']([^"']+)["']/i.exec(afterTitle);
  return nextLink ? new URL(nextLink[1], baseUrl).toString() : "";
}

function inferFunder(title, url = "") {
  const host = safeHost(url);
  if (host.includes("nsw.gov.au")) return "NSW Government";
  if (host.includes("grants.gov.au")) return "Australian Government";
  if (host.includes("communitygrants.gov.au")) return "Community Grants Hub";
  if (host.includes("perpetual")) return "Perpetual";
  if (host.includes("foundation")) return title.split(/[-|:]/)[0].trim();
  return host ? host.replace(/^www\./, "") : "Unknown funder";
}

function inferType(text, url = "") {
  const host = safeHost(url);
  if (/philanthrop|individual donor/.test(text)) return "philanthropist";
  if (/foundation|trust/.test(text) || host.includes("foundation")) return "foundation";
  if (/corporate|community giving|sponsorship/.test(text)) return "corporate";
  return "grant";
}

function inferLocation(text) {
  const locations = ["Australia"];
  if (/nsw|new south wales|sydney|western sydney/.test(text)) locations.push("NSW", "Western Sydney");
  if (/act|canberra/.test(text)) locations.push("ACT");
  if (/international|global/.test(text)) locations.push("International");
  return [...new Set(locations)];
}

function inferCauseAreas(text) {
  const areas = [];
  if (/domestic and family violence|domestic violence|family violence|women.?s safety|violence against women/.test(text)) {
    areas.push("domestic and family violence", "women's safety");
  }
  if (/housing|homeless|refuge|accommodation/.test(text)) areas.push("crisis accommodation", "housing");
  if (/community|social welfare|disadvantage/.test(text)) areas.push("community services");
  if (/financial|economic/.test(text)) areas.push("financial wellbeing");
  if (/health|wellbeing|mental/.test(text)) areas.push("health and wellbeing");
  return [...new Set(areas.length ? areas : ["community services"])];
}

function inferBeneficiaries(text) {
  const beneficiaries = [];
  if (/women|woman|female/.test(text)) beneficiaries.push("women");
  if (/children|child|young people|youth/.test(text)) beneficiaries.push("children");
  if (/family|families|parents/.test(text)) beneficiaries.push("families");
  return beneficiaries.length ? beneficiaries : ["women", "children", "families"];
}

function inferApplicantTypes(text) {
  const types = [];
  if (/not-for-profit|not for profit|nfp/.test(text)) types.push("not-for-profit");
  if (/charit|acnc|dgr/.test(text)) types.push("registered charity");
  if (/local government|council/.test(text)) types.push("local government");
  return types.length ? types : ["not-for-profit", "registered charity"];
}

function inferFundingPurpose(text) {
  const purposes = [];
  if (/outreach|frontline|service delivery|support/.test(text)) purposes.push("frontline service delivery", "community outreach");
  if (/capacity|capability/.test(text)) purposes.push("capacity building");
  if (/housing|refuge|accommodation/.test(text)) purposes.push("crisis support");
  if (/research|evaluation/.test(text)) purposes.push("evaluation");
  return purposes.length ? purposes : ["program delivery"];
}

function inferRequiredDocuments(text) {
  const docs = ["grant guidelines", "project budget"];
  if (/financial|audited|annual report/.test(text)) docs.push("latest financial statements");
  if (/dgr/.test(text)) docs.push("DGR evidence");
  if (/acnc|charity/.test(text)) docs.push("ACNC registration evidence");
  return [...new Set(docs)];
}

function inferEligibilityCriteria(text) {
  const criteria = [];
  if (/not-for-profit|not for profit|nfp/.test(text)) criteria.push("Open to not-for-profit organisations.");
  if (/charit|acnc/.test(text)) criteria.push("Charity or ACNC registration may be required.");
  if (/dgr/.test(text)) criteria.push("DGR status may be required.");
  if (/nsw|new south wales|western sydney/.test(text)) criteria.push("NSW or local service delivery may be relevant.");
  if (/women|children|domestic violence|family violence|housing|refuge/.test(text)) {
    criteria.push("Program focus should align with women, children, housing, refuge, or DFV support.");
  }
  return criteria.length ? criteria : ["Eligibility not fully extracted; verify on source page."];
}

function inferApplicationProcess(text) {
  const steps = [];
  if (/apply|application|submit/.test(text)) steps.push("Review the source page and apply through the funder's listed process.");
  if (/guideline|criteria/.test(text)) steps.push("Read grant guidelines and confirm eligibility criteria before drafting.");
  if (/deadline|closing|closes/.test(text)) steps.push("Confirm the closing date on the source page before prioritising.");
  return steps.length ? steps : ["Open the source page to confirm application steps."];
}

function inferSignals(text) {
  const signals = ["Online source retrieved"];
  if (/open|closing|deadline/.test(text)) signals.push("Open round signal");
  if (/women|domestic|family violence/.test(text)) signals.push("Mary's House mission signal");
  if (/not-for-profit|charity/.test(text)) signals.push("Applicant type signal");
  return signals;
}

function firstSentence(value) {
  return decodeText(value).split(/(?<=[.!?])\s+/)[0].slice(0, 240);
}

function bestExcerpt(text, title) {
  const sentences = decodeText(text).split(/(?<=[.!?])\s+/).filter((sentence) => sentence.length > 40);
  const lowerTitle = title.toLowerCase().split(/\s+/).filter((word) => word.length > 4);
  const matched = sentences.find((sentence) => lowerTitle.some((word) => sentence.toLowerCase().includes(word)));
  return (matched || sentences[0] || decodeText(text)).slice(0, 500);
}

function mergeUnique(first = [], second = []) {
  return [...new Set([...(first || []), ...(second || [])].filter(Boolean))];
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/https?:\/\//g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

function safeHost(url) {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
