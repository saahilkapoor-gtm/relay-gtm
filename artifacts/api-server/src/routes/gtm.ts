import { Router, type IRouter } from "express";
import { randomUUID } from "node:crypto";
import { and, eq, desc } from "drizzle-orm";
import { db, gtmRuns, gtmPrompts, type GtmRunRow } from "@workspace/db";
import {
  GetDashboardResponse, ListTemplatesResponse, UpdateTemplateParams, UpdateTemplateBody,
  UpdateTemplateResponse, ListRunsResponse, CreateRunBody, CreateRunResponse,
  GetRunParams, GetRunResponse, DeleteRunParams, ListConnectionsResponse,
} from "@workspace/api-zod";
import { templates, connections } from "../lib/gtm-catalog";
import { startRun } from "../lib/gtm-runner";

const router: IRouter = Router();
router.use("/gtm", (req, res, next) => {
  // This is an anonymous browser workspace, not a user authentication system.
  const cookie = req.headers.cookie?.split(";").map(v => v.trim()).find(v => v.startsWith("relay_workspace="))?.split("=")[1];
  const id = cookie && /^[a-f0-9-]{36}$/.test(cookie) ? cookie : randomUUID();
  if (id !== cookie) res.cookie("relay_workspace", id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 365 * 86400000, path: "/api" });
  res.locals.workspaceId = id;
  res.setHeader("Cache-Control", "no-store");
  next();
});

function publicRun(row: GtmRunRow) {
  return { id: row.id, name: row.name, templateId: row.templateId, templateName: row.templateName, product: row.product, icp: row.icp, industry: row.industry, context: row.context, status: row.status, steps: row.steps, error: row.error, createdAt: row.createdAt.toISOString(), isSample: false };
}
router.get("/gtm/templates", async (_req, res): Promise<void> => {
  const overrides = await db.select().from(gtmPrompts).where(eq(gtmPrompts.workspaceId, res.locals.workspaceId));
  res.json(ListTemplatesResponse.parse(templates.map(t => ({ ...t, prompt: overrides.find(o => o.templateId === t.id)?.prompt ?? t.prompt }))));
});
router.patch("/gtm/templates/:id", async (req, res): Promise<void> => {
  const params = UpdateTemplateParams.safeParse(req.params);
  const body = UpdateTemplateBody.safeParse(req.body);
  if (!params.success || !body.success) { res.status(400).json({ error: "Prompt must be 10–8000 characters." }); return; }
  const template = templates.find(t => t.id === params.data.id);
  if (!template) { res.status(404).json({ error: "Playbook not found" }); return; }
  const workspaceId = res.locals.workspaceId as string;
  await db.insert(gtmPrompts).values({ id: `${workspaceId}:${template.id}`, workspaceId, templateId: template.id, prompt: body.data.prompt }).onConflictDoUpdate({ target: gtmPrompts.id, set: { prompt: body.data.prompt } });
  res.json(UpdateTemplateResponse.parse({ ...template, prompt: body.data.prompt }));
});
router.get("/gtm/runs", async (_req, res): Promise<void> => {
  const rows = await db.select().from(gtmRuns).where(eq(gtmRuns.workspaceId, res.locals.workspaceId)).orderBy(desc(gtmRuns.createdAt));
  res.json(ListRunsResponse.parse(rows.map(publicRun)));
});
router.post("/gtm/runs", async (req, res): Promise<void> => {
  const parsed = CreateRunBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Provide a name, product description and ICP (at least 10 characters each for product and ICP)." }); return; }
  const input = parsed.data;
  if (!input.name.trim() || input.product.trim().length < 10 || input.icp.trim().length < 10 || !input.industry.trim()) { res.status(400).json({ error: "Please complete all required fields." }); return; }
  const template = templates.find(t => t.id === input.templateId);
  if (!template) { res.status(400).json({ error: "Select a valid playbook." }); return; }
  const workspaceId = res.locals.workspaceId as string;
  const running = await db.select({ id: gtmRuns.id }).from(gtmRuns).where(and(eq(gtmRuns.workspaceId, workspaceId), eq(gtmRuns.status, "running")));
  if (running.length >= 2) { res.status(429).json({ error: "Wait for an active run to finish. Two simultaneous runs are allowed." }); return; }
  const [override] = await db.select().from(gtmPrompts).where(eq(gtmPrompts.id, `${workspaceId}:${template.id}`));
  const [row] = await db.insert(gtmRuns).values({ ...input, id: randomUUID(), workspaceId, context: input.context ?? "", templateName: template.name, prompt: override?.prompt ?? template.prompt, steps: template.steps.map((name, index) => ({ name, index, status: "pending" as const, output: "" })) }).returning();
  res.status(201).json(CreateRunResponse.parse(publicRun(row)));
  startRun(row);
});
router.get("/gtm/runs/:id", async (req, res): Promise<void> => {
  const parsed = GetRunParams.safeParse(req.params);
  if (!parsed.success) { res.status(400).json({ error: "Invalid run" }); return; }
  const [row] = await db.select().from(gtmRuns).where(and(eq(gtmRuns.id, parsed.data.id), eq(gtmRuns.workspaceId, res.locals.workspaceId)));
  if (!row) { res.status(404).json({ error: "Run not found" }); return; }
  res.json(GetRunResponse.parse(publicRun(row)));
});
router.delete("/gtm/runs/:id", async (req, res): Promise<void> => {
  const parsed = DeleteRunParams.safeParse(req.params);
  if (!parsed.success) { res.status(400).json({ error: "Invalid run" }); return; }
  const [row] = await db.select().from(gtmRuns).where(and(eq(gtmRuns.id, parsed.data.id), eq(gtmRuns.workspaceId, res.locals.workspaceId)));
  if (!row) { res.status(404).json({ error: "Run not found" }); return; }
  if (row.status === "running") { res.status(409).json({ error: "Wait for this run to finish before deleting it." }); return; }
  await db.delete(gtmRuns).where(and(eq(gtmRuns.id, row.id), eq(gtmRuns.workspaceId, res.locals.workspaceId)));
  res.status(204).end();
});
router.get("/gtm/dashboard", async (_req, res): Promise<void> => {
  const rows = await db.select().from(gtmRuns).where(eq(gtmRuns.workspaceId, res.locals.workspaceId));
  res.json(GetDashboardResponse.parse({ totalRuns: rows.length, completedRuns: rows.filter(r => r.status === "completed").length, runningRuns: rows.filter(r => r.status === "running").length, generatedSteps: rows.reduce((n, r) => n + r.steps.filter(s => s.status === "completed").length, 0), templateCount: templates.length, connectedTools: 0 }));
});
router.get("/gtm/connections", (_req, res) => { res.json(ListConnectionsResponse.parse(connections)); });
export default router;
