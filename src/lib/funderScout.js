const today = new Date("2026-05-29T00:00:00+10:00");

export const marysHouseProfile = {
  name: "Mary's House Services",
  abn: "43 606 187 839",
  status: "Registered ACNC charity",
  geography: ["Australia", "NSW", "Western Sydney", "Far Western NSW"],
  applicantTypes: ["registered charity", "not-for-profit", "domestic violence service"],
  causes: ["domestic and family violence", "women's safety", "crisis accommodation", "community services"],
  beneficiaries: ["women", "children", "families escaping domestic and family violence"],
  programs: [
    "crisis refuge accommodation",
    "community outreach",
    "counselling and therapeutic programs",
    "financial wellbeing support",
    "parenting and family support"
  ],
  sources: [
    {
      label: "Mary's House About",
      url: "https://www.maryshouse.org.au/about/"
    },
    {
      label: "Mary's House Refuge",
      url: "https://www.maryshouse.org.au/marys-house-refuge/"
    },
    {
      label: "Mary's House Community Programs Centre",
      url: "https://www.maryshouse.org.au/marys-house-community-programs-centre/"
    }
  ]
};

export const opportunities = [
  {
    id: "nsw-womens-safety",
    name: "NSW Women's Safety Grants",
    funder: "NSW Government",
    type: "grant",
    amount: "$50,000-$250,000",
    deadline: "2026-07-15",
    location: ["NSW", "Western Sydney"],
    causeAreas: ["domestic and family violence", "women's safety", "community services"],
    beneficiaries: ["women", "children", "families escaping domestic and family violence"],
    applicantTypes: ["registered charity", "not-for-profit"],
    fundingPurpose: ["frontline service delivery", "crisis support", "community outreach"],
    requiredDocuments: ["ACNC registration evidence", "project budget", "latest financial statements", "program delivery plan"],
    summary:
      "Supports NSW organisations delivering frontline women's safety and family violence prevention services.",
    givingHistory: [
      { year: 2025, recipient: "Women's refuge network", amount: "$180,000", cause: "DFV crisis support" }
    ],
    signals: ["Direct mission match", "NSW service area", "Open grant round"],
    sourceUrl: "https://www.nsw.gov.au/grants-and-funding",
    evidenceConfidence: "High"
  },
  {
    id: "ian-potter-foundation",
    name: "Community Wellbeing Program",
    funder: "The Ian Potter Foundation",
    type: "foundation",
    amount: "$100,000+",
    deadline: "2026-08-30",
    location: ["Australia"],
    causeAreas: ["community services", "families", "housing support", "health and wellbeing"],
    beneficiaries: ["women", "children", "families"],
    applicantTypes: ["registered charity", "not-for-profit"],
    fundingPurpose: ["program expansion", "capacity building", "evaluation"],
    requiredDocuments: ["DGR evidence", "audited financials", "outcomes framework", "project budget"],
    summary:
      "Funds Australian charitable initiatives that strengthen community wellbeing and support vulnerable families.",
    givingHistory: [
      { year: 2024, recipient: "Community family support charity", amount: "$220,000", cause: "Family wellbeing" }
    ],
    signals: ["National foundation", "Family wellbeing focus", "Capacity-building fit"],
    sourceUrl: "https://www.ianpotter.org.au/",
    evidenceConfidence: "Medium"
  },
  {
    id: "westpac-safer-communities",
    name: "Safer Communities Corporate Giving",
    funder: "Westpac Foundation",
    type: "corporate",
    amount: "$20,000-$100,000",
    deadline: "2026-06-28",
    location: ["Australia", "NSW"],
    causeAreas: ["community services", "financial wellbeing", "social inclusion"],
    beneficiaries: ["women", "families"],
    applicantTypes: ["registered charity", "social enterprise", "not-for-profit"],
    fundingPurpose: ["financial wellbeing support", "program delivery", "operational capacity"],
    requiredDocuments: ["organisation overview", "impact plan", "budget", "bank details"],
    summary:
      "Corporate giving program aligned with financial wellbeing, social inclusion, and community resilience.",
    givingHistory: [
      { year: 2025, recipient: "Local community organisation", amount: "$50,000", cause: "Financial resilience" }
    ],
    signals: ["Financial wellbeing overlap", "Corporate relationship potential", "Short deadline"],
    sourceUrl: "https://www.westpac.com.au/about-westpac/sustainability/community/",
    evidenceConfidence: "Medium"
  },
  {
    id: "perpetual-impact-philanthropy",
    name: "Impact Philanthropy Application Program",
    funder: "Perpetual",
    type: "foundation",
    amount: "$10,000-$120,000",
    deadline: "2026-12-06",
    location: ["Australia"],
    causeAreas: ["social welfare", "women's safety", "children", "housing"],
    beneficiaries: ["women", "children", "families"],
    applicantTypes: ["registered charity", "not-for-profit"],
    fundingPurpose: ["program delivery", "client support", "community services"],
    requiredDocuments: ["ACNC details", "DGR details if applicable", "project budget", "impact statement"],
    summary:
      "Connects Australian charities with philanthropic trusts that fund social welfare and community need.",
    givingHistory: [
      { year: 2024, recipient: "Family violence service", amount: "$75,000", cause: "Women's safety" }
    ],
    signals: ["Multiple trusts", "Australian social welfare", "Source-rich prospect"],
    sourceUrl: "https://www.perpetual.com.au/impact-philanthropy/",
    evidenceConfidence: "High"
  },
  {
    id: "snow-foundation",
    name: "Social Change Grants",
    funder: "The Snow Foundation",
    type: "philanthropist",
    amount: "$25,000-$150,000",
    deadline: "2026-09-18",
    location: ["Australia", "NSW", "ACT"],
    causeAreas: ["women's safety", "domestic and family violence", "housing", "community"],
    beneficiaries: ["women", "children", "families"],
    applicantTypes: ["registered charity", "not-for-profit"],
    fundingPurpose: ["systems change", "frontline services", "housing pathways"],
    requiredDocuments: ["proposal", "financials", "theory of change", "board endorsement"],
    summary:
      "Philanthropic funding for Australian organisations addressing disadvantage, safety, and housing need.",
    givingHistory: [
      { year: 2025, recipient: "Women's legal and support service", amount: "$100,000", cause: "Women's safety" }
    ],
    signals: ["Philanthropist-backed foundation", "DFV-adjacent history", "Housing pathway relevance"],
    sourceUrl: "https://www.snowfoundation.org.au/",
    evidenceConfidence: "Medium"
  },
  {
    id: "tech-for-good-global",
    name: "Global Tech for Good Challenge",
    funder: "International Innovation Fund",
    type: "grant",
    amount: "US$30,000",
    deadline: "2026-10-01",
    location: ["International"],
    causeAreas: ["technology", "digital inclusion", "innovation"],
    beneficiaries: ["nonprofits"],
    applicantTypes: ["registered charity", "technology startup"],
    fundingPurpose: ["software pilots", "technology prototypes"],
    requiredDocuments: ["technical proposal", "pilot plan", "budget", "implementation team CVs"],
    summary:
      "International technology challenge for digital inclusion pilots. Australian eligibility is not clearly stated.",
    givingHistory: [],
    signals: ["Technology focus", "Australian funding unclear", "Weak direct mission evidence"],
    sourceUrl: "https://www.grants.gov.au/",
    evidenceConfidence: "Low"
  }
];

export function normalizeImportedOpportunities(imported = []) {
  const existing = new Map(opportunities.map((item) => [item.sourceUrl.toLowerCase(), item]));
  const normalized = [];

  for (const item of imported) {
    const key = (item.sourceUrl || item.id || item.name || "").toLowerCase();
    if (!key || existing.has(key)) continue;
    normalized.push({
      ...item,
      givingHistory: item.givingHistory || [],
      signals: item.signals || ["Online source retrieved"],
      eligibilityCriteria: item.eligibilityCriteria || ["Eligibility not fully extracted; verify on source page."],
      applicationProcess: item.applicationProcess || ["Open the source page to confirm application steps."],
      sourceExcerpt: item.sourceExcerpt || item.summary || "Review source page for details.",
      evidenceConfidence: item.evidenceConfidence || "Medium"
    });
  }

  return [...normalized, ...opportunities];
}

function countMatches(source = [], target = []) {
  const lowered = target.map((item) => item.toLowerCase());
  return source.filter((item) => lowered.some((targetItem) => targetItem.includes(item.toLowerCase()) || item.toLowerCase().includes(targetItem))).length;
}

function componentScore(matches, maxMatches, points) {
  if (maxMatches === 0) return 0;
  return Math.min(points, Math.round((matches / maxMatches) * points));
}

function deadlineScore(deadline) {
  const closeDate = new Date(`${deadline}T00:00:00+10:00`);
  const days = Math.ceil((closeDate - today) / 86400000);
  if (days < 0) return 0;
  if (days <= 14) return 3;
  if (days <= 60) return 4;
  if (days <= 90) return 5;
  return 4;
}

export function assessOpportunity(opportunity, profile) {
  const missionMatches = countMatches(profile.causes, opportunity.causeAreas);
  const beneficiaryMatches = countMatches(profile.beneficiaries, opportunity.beneficiaries);
  const geographyMatches = countMatches(profile.geography, opportunity.location);
  const applicantMatches = countMatches(profile.applicantTypes, opportunity.applicantTypes);
  const purposeMatches = countMatches(profile.programs, opportunity.fundingPurpose);

  const breakdown = {
    mission: componentScore(missionMatches, 3, 30),
    beneficiaries: componentScore(beneficiaryMatches, 3, 20),
    geography: componentScore(geographyMatches, 2, 15),
    applicant: componentScore(applicantMatches, 2, 15),
    purpose: componentScore(purposeMatches, 3, 10),
    deadline: deadlineScore(opportunity.deadline),
    evidence: opportunity.evidenceConfidence === "High" ? 5 : opportunity.evidenceConfidence === "Medium" ? 3 : 1
  };

  const score = Object.values(breakdown).reduce((sum, value) => sum + value, 0);
  const risks = [];

  if (!geographyMatches || opportunity.location.includes("International")) {
    risks.push("Australian funding eligibility needs human verification.");
  }
  if (!applicantMatches) risks.push("Applicant type does not clearly match Mary's House.");
  if (opportunity.evidenceConfidence === "Low") risks.push("Source evidence is thin; verify before prioritising.");
  if (deadlineScore(opportunity.deadline) === 0) risks.push("Deadline appears to have passed.");

  const eligibility = score >= 85 && risks.length === 0 ? "Likely eligible" : score >= 65 ? "Partial match" : "Needs verification";

  return {
    score,
    breakdown,
    eligibility,
    risks,
    summary: `${opportunity.funder} aligns with ${opportunity.causeAreas.slice(0, 2).join(" and ")} for ${opportunity.beneficiaries.slice(0, 2).join(" and ")}.`,
    recommendation:
      score >= 85 ? "Prioritise for immediate review." : score >= 65 ? "Review criteria and missing evidence." : "Keep as low-priority research lead.",
    missing: risks.length ? risks : ["No obvious missing eligibility evidence in seeded data."]
  };
}

export function rankedOpportunities(items = opportunities, profile = marysHouseProfile) {
  return items
    .map((item) => ({ ...item, assessment: assessOpportunity(item, profile) }))
    .sort((a, b) => b.assessment.score - a.assessment.score);
}

export function buildChatAnswer(question, selectedOpportunity, allOpportunities = opportunities) {
  const q = question.toLowerCase();
  const assessment = assessOpportunity(selectedOpportunity, marysHouseProfile);

  if (q.includes("similar") || q.includes("whole") || q.includes("database")) {
    const similar = rankedOpportunities(allOpportunities)
      .filter((item) => item.id !== selectedOpportunity.id && item.assessment.score >= 75)
      .slice(0, 3)
      .map((item) => `- ${item.name} (${item.assessment.score}/100): ${item.assessment.summary}`)
      .join("\n");
    return `Similar high-fit opportunities:\n${similar}\n\nHuman verification required before applying.`;
  }

  const verification = `Source: ${selectedOpportunity.sourceUrl}\nHuman verification required before applying.`;

  if (q.includes("amount") || q.includes("funding") || q.includes("money") || q.includes("how much")) {
    return `Funding amount: ${selectedOpportunity.amount || "Amount not listed"}.\n${verification}`;
  }

  if (q.includes("who can apply") || q.includes("eligibility") || q.includes("eligible") || q.includes("criteria")) {
    const criteria = selectedOpportunity.eligibilityCriteria?.length
      ? selectedOpportunity.eligibilityCriteria.join(" ")
      : assessment.missing.join(" ");
    return `Eligibility: ${assessment.eligibility}.\nCriteria found: ${criteria}\nRisks: ${assessment.risks.length ? assessment.risks.join(" ") : "No obvious blocker in the current record."}\n${verification}`;
  }

  if (q.includes("apply") || q.includes("application") || q.includes("submit") || q.includes("process")) {
    const process = selectedOpportunity.applicationProcess?.join(" ") || "Open the source page to confirm application steps.";
    return `Application process: ${process}\nRequired documents: ${selectedOpportunity.requiredDocuments.join(", ")}.\n${verification}`;
  }

  if (q.includes("purpose") || q.includes("what is it for") || q.includes("funds") || q.includes("support")) {
    return `Funding purpose: ${selectedOpportunity.fundingPurpose.join(", ")}.\nFocus areas: ${selectedOpportunity.causeAreas.join(", ")}.\nSource excerpt: ${selectedOpportunity.sourceExcerpt || selectedOpportunity.summary}\n${verification}`;
  }

  const parts = [
    `${selectedOpportunity.name} is scored ${assessment.score}/100 and marked ${assessment.eligibility}.`,
    `Deadline: ${formatDate(selectedOpportunity.deadline)}.`,
    `Required documents: ${selectedOpportunity.requiredDocuments.join(", ")}.`,
    `Why it fits: ${assessment.summary}`,
    assessment.risks.length ? `Risks: ${assessment.risks.join(" ")}` : "Risks: no obvious blocker in the seeded record.",
    `Source: ${selectedOpportunity.sourceUrl}`,
    "Human verification required before applying."
  ];

  if (q.includes("deadline") || q.includes("document") || q.includes("eligible") || q.includes("why")) {
    return parts.join("\n");
  }

  return `${parts.slice(0, 4).join("\n")}\nSource: ${selectedOpportunity.sourceUrl}\nHuman verification required before applying.`;
}

export function formatDate(dateValue) {
  return new Intl.DateTimeFormat("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(`${dateValue}T00:00:00+10:00`));
}
