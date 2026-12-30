import type { GtmRunRow } from "@workspace/db";

/**
 * Demo mode: used when no OpenAI key is set. Each step is filled in from
 * templates and the visitor's own inputs. No AI model is called.
 */
const NOTE = "Demo mode: sample output from templates and your inputs. No AI model was called.";

export function demoStep(step: number, row: GtmRunRow): string {
  const { product, icp, industry } = row;
  const offer = product.trim().replace(/\.$/, "");
  const body = [
    [
      "\nIdeal customer",
      `- ${icp}`,
      `- Industry: ${industry}`,
      "\nWhat you offer",
      `- ${offer}`,
      "\nAssumptions to check",
      "- Who owns the budget for this",
      "- What they use today",
    ],
    [
      "\nSearch criteria",
      `- Companies that match: ${icp}`,
      "- Signals: new leadership, hiring, tool changes, expansion",
      "\nProspect worksheet",
      "- Company, contact role, trigger, source, date checked",
    ],
    [
      "\nQualification rubric (100 points)",
      "- Fit with the ideal customer: 40",
      "- Recent trigger event: 30",
      "- Reachable decision maker: 20",
      "- Evidence you can cite: 10",
    ],
    [
      "\nFive touches",
      "- Day 1, email. Subject: a question, [first name]. \"What we offer: " + offer + ". Is this on your list this quarter?\"",
      "- Day 3, LinkedIn: \"[first name], sent you a short note. Happy to share how it works.\"",
      "- Day 6, email: one specific problem your buyer has and how you help",
      "- Day 10, call: open with the trigger you found, ask one question",
      "- Day 14, email: \"Should I close this out?\"",
    ],
    [
      "\nReview",
      "- Replace every [first name] and cite a real trigger",
      "- Remove claims you cannot prove",
      "- A/B test: question subject line against trigger subject line, compare reply rate",
    ],
  ][step] ?? [];
  return [NOTE, ...body].join("\n");
}
