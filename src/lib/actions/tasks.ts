"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const TaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional().or(z.literal("")),
  type: z.enum(["CALL", "EMAIL", "MEETING", "FOLLOW_UP", "TODO"]).default("TODO"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  dueAt: z.string().optional().or(z.literal("")),
  assigneeId: z.string().optional().or(z.literal("")),
  companyId: z.string().optional().or(z.literal("")),
  contactId: z.string().optional().or(z.literal("")),
  leadId: z.string().optional().or(z.literal("")),
  dealId: z.string().optional().or(z.literal("")),
});

function emptyToNull<T extends Record<string, unknown>>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) out[k] = v === "" ? null : v;
  return out as T;
}

function fromForm(formData: FormData) {
  return TaskSchema.parse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    type: formData.get("type") ?? "TODO",
    priority: formData.get("priority") ?? "MEDIUM",
    dueAt: formData.get("dueAt") ?? "",
    assigneeId: formData.get("assigneeId") ?? "",
    companyId: formData.get("companyId") ?? "",
    contactId: formData.get("contactId") ?? "",
    leadId: formData.get("leadId") ?? "",
    dealId: formData.get("dealId") ?? "",
  });
}

export async function createTask(formData: FormData) {
  const user = await requireUser();
  const parsed = fromForm(formData);
  const data = emptyToNull({
    ...parsed,
    dueAt: parsed.dueAt ? new Date(parsed.dueAt) : null,
  });
  await prisma.task.create({
    data: { ...data, creatorId: user.id, assigneeId: data.assigneeId || user.id },
  });
  revalidatePath("/tasks");
  if (data.companyId) revalidatePath(`/companies/${data.companyId}`);
  if (data.contactId) revalidatePath(`/contacts/${data.contactId}`);
  if (data.leadId) revalidatePath(`/leads/${data.leadId}`);
  if (data.dealId) revalidatePath(`/deals/${data.dealId}`);
  redirect("/tasks");
}

export async function updateTask(id: string, formData: FormData) {
  await requireUser();
  const parsed = fromForm(formData);
  const data = emptyToNull({
    ...parsed,
    dueAt: parsed.dueAt ? new Date(parsed.dueAt) : null,
  });
  await prisma.task.update({ where: { id }, data });
  revalidatePath("/tasks");
}

export async function toggleTaskComplete(id: string) {
  await requireUser();
  const t = await prisma.task.findUnique({ where: { id } });
  if (!t) return;
  await prisma.task.update({
    where: { id },
    data: { completedAt: t.completedAt ? null : new Date() },
  });
  revalidatePath("/tasks");
  if (t.companyId) revalidatePath(`/companies/${t.companyId}`);
  if (t.contactId) revalidatePath(`/contacts/${t.contactId}`);
  if (t.leadId) revalidatePath(`/leads/${t.leadId}`);
  if (t.dealId) revalidatePath(`/deals/${t.dealId}`);
}

export async function deleteTask(id: string) {
  await requireUser();
  await prisma.task.delete({ where: { id } });
  revalidatePath("/tasks");
}
