import { pgTable, text, jsonb, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export type GtmStep = {
  index: number;
  name: string;
  status: "pending" | "running" | "completed" | "failed";
  output: string;
};

export const gtmRuns = pgTable("gtm_runs", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id").notNull(),
  name: text("name").notNull(),
  templateId: text("template_id").notNull(),
  templateName: text("template_name").notNull(),
  product: text("product").notNull(),
  icp: text("icp").notNull(),
  industry: text("industry").notNull(),
  context: text("context").notNull().default(""),
  prompt: text("prompt").notNull(),
  status: text("status").notNull().default("running"),
  steps: jsonb("steps").$type<GtmStep[]>().notNull(),
  error: text("error").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("gtm_runs_workspace_idx").on(t.workspaceId)]);

export const gtmPrompts = pgTable("gtm_prompts", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id").notNull(),
  templateId: text("template_id").notNull(),
  prompt: text("prompt").notNull(),
});
export const insertGtmRunSchema = createInsertSchema(gtmRuns);
export const insertGtmPromptSchema = createInsertSchema(gtmPrompts);
export type GtmRunRow = typeof gtmRuns.$inferSelect;
