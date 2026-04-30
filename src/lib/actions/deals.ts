"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { DEAL_STAGES } from "@/lib/constants";

const DealSchema = z.object({
  name: z.string().min(1),
  amount: z.coerce.number().min(0).default(0),
  currency: z.string().default("USD"),
  stage: z.enum(["DISCOVERY", "QUALIFICATION", "PROPOSAL", "NEGOTIATION", "WON", "LOST"]),
  probability: z.coerce.number().min(0).max(100).default(20),
  expectedCloseDate: z.string().optional().or(z.literal("")),
  companyId: z.string().optional().or(z.literal("")),
  contactId: z.string().optional().or(z.literal("")),
  ownerId: z.string().optional().or(z.literal("")),
  description: z.string().optional().or(z.literal("")),
  lostReason: z.string().optional().or(z.literal("")),
});

function emptyToNull<T extends Record<string, unknown>>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) out[k] = v === "" ? null : v;
  return out as T;
}

function fromForm(formData: FormData) {
  return DealSchema.parse({
    name: formData.get("name"),
    amount: formData.get("amount") ?? 0,
    currency: formData.get("currency") ?? "USD",
    stage: formData.get("stage") ?? "DISCOVERY",
    probability: formData.get("probability") ?? 20,
    expectedCloseDate: formData.get("expectedCloseDate") ?? "",
    companyId: formData.get("companyId") ?? "",
    contactId: formData.get("contactId") ?? "",
    ownerId: formData.get("ownerId") ?? "",
    description: formData.get("description") ?? "",
    lostReason: formData.get("lostReason") ?? "",
  });
}

export async function createDeal(formData: FormData) {
  const user = await requireUser();
  const parsed = fromForm(formData);
  const data = emptyToNull({
    ...parsed,
    expectedCloseDate: parsed.expectedCloseDate
      ? new Date(parsed.expectedCloseDate)
      : null,
  });
  const deal = await prisma.deal.create({
    data: { ...data, ownerId: data.ownerId || user.id },
  });
  await prisma.dealStageHistory.create({
    data: { dealId: deal.id, toStage: deal.stage, changedBy: user.id },
  });
  revalidatePath("/deals");
  redirect(`/deals/${deal.id}`);
}

export async function updateDeal(id: string, formData: FormData) {
  const user = await requireUser();
  const parsed = fromForm(formData);
  const previous = await prisma.deal.findUnique({ where: { id } });
  if (!previous) return;
  const data = emptyToNull({
    ...parsed,
    expectedCloseDate: parsed.expectedCloseDate
      ? new Date(parsed.expectedCloseDate)
      : null,
  });

  const stageChanged = previous.stage !== data.stage;
  const closingNow =
    (data.stage === "WON" || data.stage === "LOST") && !previous.closedAt;
  const reopening =
    previous.closedAt && data.stage !== "WON" && data.stage !== "LOST";

  await prisma.deal.update({
    where: { id },
    data: {
      ...data,
      closedAt: closingNow ? new Date() : reopening ? null : previous.closedAt,
    },
  });

  if (stageChanged) {
    await prisma.dealStageHistory.create({
      data: {
        dealId: id,
        fromStage: previous.stage,
        toStage: data.stage,
        changedBy: user.id,
      },
    });
    await prisma.activity.create({
      data: {
        type: "STATUS_CHANGE",
        subject: `Stage: ${previous.stage} → ${data.stage}`,
        userId: user.id,
        dealId: id,
      },
    });
  }
  revalidatePath(`/deals/${id}`);
  revalidatePath("/deals");
}

export async function moveDealStage(id: string, stage: string) {
  const user = await requireUser();
  const previous = await prisma.deal.findUnique({ where: { id } });
  if (!previous) return;
  if (previous.stage === stage) return;

  const meta = DEAL_STAGES.find((s) => s.key === (stage as never));
  const isClosing = stage === "WON" || stage === "LOST";

  await prisma.deal.update({
    where: { id },
    data: {
      stage: stage as never,
      probability: meta?.defaultProb ?? previous.probability,
      closedAt: isClosing ? new Date() : null,
    },
  });
  await prisma.dealStageHistory.create({
    data: {
      dealId: id,
      fromStage: previous.stage,
      toStage: stage as never,
      changedBy: user.id,
    },
  });
  await prisma.activity.create({
    data: {
      type: "STATUS_CHANGE",
      subject: `Stage: ${previous.stage} → ${stage}`,
      userId: user.id,
      dealId: id,
    },
  });
  revalidatePath(`/deals/${id}`);
  revalidatePath("/deals");
}

export async function deleteDeal(id: string) {
  await requireUser();
  await prisma.deal.delete({ where: { id } });
  revalidatePath("/deals");
  redirect("/deals");
}
