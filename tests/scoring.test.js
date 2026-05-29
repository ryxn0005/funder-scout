import test from "node:test";
import assert from "node:assert/strict";

import {
  assessOpportunity,
  buildChatAnswer,
  marysHouseProfile,
  normalizeImportedOpportunities,
  opportunities
} from "../src/lib/funderScout.js";

test("assessOpportunity returns a transparent score out of 100", () => {
  const top = assessOpportunity(opportunities[0], marysHouseProfile);

  assert.equal(top.score, 92);
  assert.equal(top.eligibility, "Likely eligible");
  assert.deepEqual(Object.keys(top.breakdown), [
    "mission",
    "beneficiaries",
    "geography",
    "applicant",
    "purpose",
    "deadline",
    "evidence"
  ]);
  assert.match(top.summary, /domestic and family violence/i);
});

test("assessOpportunity flags weak or missing eligibility evidence", () => {
  const prospect = opportunities.find((item) => item.id === "tech-for-good-global");
  const result = assessOpportunity(prospect, marysHouseProfile);

  assert.equal(result.eligibility, "Needs verification");
  assert.ok(result.risks.some((risk) => risk.includes("Australian funding")));
  assert.ok(result.score < 70);
});

test("buildChatAnswer answers from selected opportunity context with sources", () => {
  const prospect = opportunities.find((item) => item.id === "nsw-womens-safety");
  const answer = buildChatAnswer("What documents are needed and when is it due?", prospect);

  assert.match(answer, /Deadline:/);
  assert.match(answer, /Required documents:/);
  assert.match(answer, /Source:/);
  assert.match(answer, /Human verification required/);
});

test("buildChatAnswer can summarize similar opportunities across the database", () => {
  const prospect = opportunities.find((item) => item.id === "ian-potter-foundation");
  const answer = buildChatAnswer("Show similar grants", prospect, opportunities);

  assert.match(answer, /Similar high-fit opportunities/);
  assert.match(answer, /NSW Women's Safety Grants/i);
});

test("buildChatAnswer provides a concise fallback answer for broad questions", () => {
  const prospect = opportunities.find((item) => item.id === "westpac-safer-communities");
  const answer = buildChatAnswer("Summarise this", prospect);

  assert.match(answer, /Westpac Foundation/);
  assert.match(answer, /Human verification required/);
});

test("assessOpportunity reduces score when a deadline has passed", () => {
  const prospect = {
    ...opportunities[0],
    deadline: "2026-01-01"
  };
  const result = assessOpportunity(prospect, marysHouseProfile);

  assert.equal(result.breakdown.deadline, 0);
  assert.ok(result.risks.some((risk) => risk.includes("passed")));
});

test("buildChatAnswer answers common grant detail questions directly", () => {
  const prospect = {
    ...opportunities[0],
    eligibilityCriteria: ["Open to registered charities in NSW"],
    applicationProcess: ["Apply through the funder portal"],
    sourceExcerpt: "This program funds frontline services for women and children."
  };

  assert.match(buildChatAnswer("How much funding is available?", prospect), /\$50,000-\$250,000/);
  assert.match(buildChatAnswer("Who can apply?", prospect), /registered charities in NSW/);
  assert.match(buildChatAnswer("How do we apply?", prospect), /funder portal/);
  assert.match(buildChatAnswer("What is it for?", prospect), /frontline service delivery/);
}
);

test("normalizeImportedOpportunities prepends new online records and skips duplicates", () => {
  const imported = [
    {
      id: "online-new",
      name: "Online new grant",
      funder: "Online Funder",
      sourceUrl: "https://online.example/grant"
    },
    {
      id: "duplicate",
      name: "Duplicate",
      sourceUrl: opportunities[0].sourceUrl
    }
  ];

  const normalized = normalizeImportedOpportunities(imported);

  assert.equal(normalized[0].id, "online-new");
  assert.equal(normalized[0].evidenceConfidence, "Medium");
  assert.equal(normalized.filter((item) => item.sourceUrl === opportunities[0].sourceUrl).length, 1);
});
