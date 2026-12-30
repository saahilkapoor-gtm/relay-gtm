import type { AgentRun } from "@workspace/api-client-react";

export function runToMarkdown(run: AgentRun): string {
  const lines: string[] = [
    `# ${run.name}`,
    "",
    `- Playbook: ${run.templateName}`,
    `- Industry: ${run.industry}`,
    `- Status: ${run.status}`,
    `- Created: ${new Date(run.createdAt).toLocaleString()}`,
    run.isSample ? "- Note: sample run, illustrative only" : "",
    "",
    "## Inputs",
    "",
    "### Product",
    run.product,
    "",
    "### Ideal customer profile",
    run.icp,
    "",
  ];
  if (run.context) lines.push("### Supplied context", run.context, "");
  lines.push("## Outputs", "");
  for (const s of run.steps) {
    lines.push(`### ${s.index + 1}. ${s.name}`, "", s.output || `_(${s.status})_`, "");
  }
  if (run.error) lines.push("## Error", run.error, "");
  lines.push("---", "Generated in Relay from user-supplied data only. Verify before outreach.");
  return lines.filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");
}

export function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "run";
}

export function relTime(iso: string) {
  const d = (Date.now() - new Date(iso).getTime()) / 1000;
  if (d < 60) return "just now";
  if (d < 3600) return `${Math.floor(d / 60)}m ago`;
  if (d < 86400) return `${Math.floor(d / 3600)}h ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
