"use server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { revalidatePath } from "next/cache";

type Link = {
  companyId?: string | null;
  contactId?: string | null;
  leadId?: string | null;
  dealId?: string | null;
};

export async function logActivity(formData: FormData, link: Link, returnTo: string) {
  const user = await requireUser();
  const type = String(formData.get("type") ?? "NOTE") as
    | "CALL" | "EMAIL" | "MEETING" | "NOTE" | "STATUS_CHANGE";
  const subject = String(formData.get("subject") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim() || null;
  if (!subject) return;
  await prisma.activity.create({
    data: {
      type,
      subject,
      body,
      userId: user.id,
      companyId: link.companyId ?? null,
      contactId: link.contactId ?? null,
      leadId: link.leadId ?? null,
      dealId: link.dealId ?? null,
    },
  });
  revalidatePath(returnTo);
}

export async function addNote(formData: FormData, link: Link, returnTo: string) {
  const user = await requireUser();
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return;
  await prisma.note.create({
    data: {
      body,
      authorId: user.id,
      companyId: link.companyId ?? null,
      contactId: link.contactId ?? null,
      leadId: link.leadId ?? null,
      dealId: link.dealId ?? null,
    },
  });
  await prisma.activity.create({
    data: {
      type: "NOTE",
      subject: "Note added",
      body: body.slice(0, 280),
      userId: user.id,
      companyId: link.companyId ?? null,
      contactId: link.contactId ?? null,
      leadId: link.leadId ?? null,
      dealId: link.dealId ?? null,
    },
  });
  revalidatePath(returnTo);
}
