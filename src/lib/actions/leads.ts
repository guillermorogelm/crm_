"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const LeadSchema = z.object({
  firstName: z.string().min(1, "First name required"),
  lastName: z.string().min(1, "Last name required"),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  title: z.string().optional().or(z.literal("")),
  companyName: z.string().optional().or(z.literal("")),
  source: z.enum([
    "WEBSITE", "REFERRAL", "COLD_OUTREACH", "EVENT", "PARTNER", "ADVERTISING", "SOCIAL", "OTHER",
  ]),
  status: z.enum(["NEW", "CONTACTED", "QUALIFIED", "UNQUALIFIED", "CONVERTED"]).default("NEW"),
  description: z.string().optional().or(z.literal("")),
  ownerId: z.string().optional().or(z.literal("")),
  score: z.coerce.number().min(0).max(100).default(0),
});

function emptyToNull<T extends Record<string, unknown>>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) out[k] = v === "" ? null : v;
  return out as T;
}

export async function createLead(formData: FormData) {
  const user = await requireUser();
  const parsed = LeadSchema.parse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email") ?? "",
    phone: formData.get("phone") ?? "",
    title: formData.get("title") ?? "",
    companyName: formData.get("companyName") ?? "",
    source: formData.get("source") ?? "WEBSITE",
    status: formData.get("status") ?? "NEW",
    description: formData.get("description") ?? "",
    ownerId: formData.get("ownerId") ?? user.id,
    score: formData.get("score") ?? 0,
  });
  const data = emptyToNull(parsed);

  const lead = await prisma.lead.create({
    data: {
      ...data,
      ownerId: data.ownerId || user.id,
    },
  });
  await prisma.activity.create({
    data: {
      type: "STATUS_CHANGE",
      subject: `Lead ${lead.firstName} ${lead.lastName} created`,
      userId: user.id,
      leadId: lead.id,
    },
  });
  revalidatePath("/leads");
  redirect(`/leads/${lead.id}`);
}

export async function updateLead(id: string, formData: FormData) {
  const user = await requireUser();
  const parsed = LeadSchema.parse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email") ?? "",
    phone: formData.get("phone") ?? "",
    title: formData.get("title") ?? "",
    companyName: formData.get("companyName") ?? "",
    source: formData.get("source") ?? "WEBSITE",
    status: formData.get("status") ?? "NEW",
    description: formData.get("description") ?? "",
    ownerId: formData.get("ownerId") ?? user.id,
    score: formData.get("score") ?? 0,
  });
  const data = emptyToNull(parsed);

  const previous = await prisma.lead.findUnique({ where: { id } });
  await prisma.lead.update({ where: { id }, data });
  if (previous && previous.status !== data.status) {
    await prisma.activity.create({
      data: {
        type: "STATUS_CHANGE",
        subject: `Status: ${previous.status} → ${data.status}`,
        userId: user.id,
        leadId: id,
      },
    });
  }
  revalidatePath(`/leads/${id}`);
  revalidatePath("/leads");
}

export async function setLeadStatus(id: string, status: string) {
  const user = await requireUser();
  const previous = await prisma.lead.findUnique({ where: { id } });
  if (!previous) return;
  await prisma.lead.update({
    where: { id },
    data: { status: status as never },
  });
  await prisma.activity.create({
    data: {
      type: "STATUS_CHANGE",
      subject: `Status: ${previous.status} → ${status}`,
      userId: user.id,
      leadId: id,
    },
  });
  revalidatePath(`/leads/${id}`);
  revalidatePath("/leads");
}

export async function qualifyLead(id: string, formData: FormData) {
  const user = await requireUser();
  const hasBudget = formData.get("hasBudget") === "on";
  const hasAuthority = formData.get("hasAuthority") === "on";
  const hasNeed = formData.get("hasNeed") === "on";
  const timeline = String(formData.get("timeline") ?? "") || null;

  // simple BANT score
  let score = 0;
  if (hasBudget) score += 25;
  if (hasAuthority) score += 25;
  if (hasNeed) score += 25;
  if (timeline === "0-3mo") score += 25;
  else if (timeline === "3-6mo") score += 15;
  else if (timeline === "6-12mo") score += 8;

  await prisma.lead.update({
    where: { id },
    data: {
      hasBudget, hasAuthority, hasNeed, timeline,
      score,
      status: score >= 75 ? "QUALIFIED" : score < 25 ? "UNQUALIFIED" : "CONTACTED",
    },
  });
  await prisma.activity.create({
    data: {
      type: "STATUS_CHANGE",
      subject: `BANT qualification updated (score: ${score})`,
      userId: user.id,
      leadId: id,
    },
  });
  revalidatePath(`/leads/${id}`);
  revalidatePath("/leads");
}

export async function convertLead(id: string, formData: FormData) {
  const user = await requireUser();
  const lead = await prisma.lead.findUnique({ where: { id } });
  if (!lead) return;
  if (lead.status === "CONVERTED") return;

  const dealName = String(formData.get("dealName") ?? `${lead.firstName} ${lead.lastName} — Deal`);
  const amount = Number(formData.get("amount") ?? 0);
  const expectedCloseDate = formData.get("expectedCloseDate")
    ? new Date(String(formData.get("expectedCloseDate")))
    : null;

  // Resolve / create company
  let companyId = lead.companyId;
  if (!companyId && lead.companyName) {
    const existing = await prisma.company.findFirst({
      where: { name: { equals: lead.companyName } },
    });
    if (existing) companyId = existing.id;
    else {
      const created = await prisma.company.create({
        data: {
          name: lead.companyName,
          ownerId: lead.ownerId ?? user.id,
          status: "PROSPECT",
        },
      });
      companyId = created.id;
    }
  }

  // Resolve / create contact
  let contactId = lead.contactId;
  if (!contactId) {
    const existing = lead.email
      ? await prisma.contact.findFirst({ where: { email: lead.email } })
      : null;
    if (existing) contactId = existing.id;
    else {
      const created = await prisma.contact.create({
        data: {
          firstName: lead.firstName,
          lastName: lead.lastName,
          email: lead.email,
          phone: lead.phone,
          title: lead.title,
          companyId,
          ownerId: lead.ownerId ?? user.id,
          isPrimary: true,
        },
      });
      contactId = created.id;
    }
  }

  // Create deal
  const deal = await prisma.deal.create({
    data: {
      name: dealName,
      amount,
      expectedCloseDate,
      companyId,
      contactId,
      ownerId: lead.ownerId ?? user.id,
      stage: "DISCOVERY",
      probability: 10,
    },
  });
  await prisma.dealStageHistory.create({
    data: { dealId: deal.id, toStage: "DISCOVERY", changedBy: user.id },
  });

  await prisma.lead.update({
    where: { id },
    data: {
      status: "CONVERTED",
      convertedAt: new Date(),
      convertedDealId: deal.id,
      contactId,
      companyId,
    },
  });

  await prisma.activity.create({
    data: {
      type: "STATUS_CHANGE",
      subject: `Lead converted to deal "${deal.name}"`,
      userId: user.id,
      leadId: id,
      dealId: deal.id,
    },
  });

  revalidatePath("/leads");
  revalidatePath("/deals");
  redirect(`/deals/${deal.id}`);
}

export async function deleteLead(id: string) {
  await requireUser();
  await prisma.lead.delete({ where: { id } });
  revalidatePath("/leads");
  redirect("/leads");
}
