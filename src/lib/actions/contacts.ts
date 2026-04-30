"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const ContactSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  title: z.string().optional().or(z.literal("")),
  companyId: z.string().optional().or(z.literal("")),
  ownerId: z.string().optional().or(z.literal("")),
  linkedinUrl: z.string().optional().or(z.literal("")),
  isPrimary: z.coerce.boolean().optional(),
});

function emptyToNull<T extends Record<string, unknown>>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) out[k] = v === "" ? null : v;
  return out as T;
}

function fromForm(formData: FormData) {
  return ContactSchema.parse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email") ?? "",
    phone: formData.get("phone") ?? "",
    title: formData.get("title") ?? "",
    companyId: formData.get("companyId") ?? "",
    ownerId: formData.get("ownerId") ?? "",
    linkedinUrl: formData.get("linkedinUrl") ?? "",
    isPrimary: formData.get("isPrimary") === "on",
  });
}

export async function createContact(formData: FormData) {
  const user = await requireUser();
  const data = emptyToNull(fromForm(formData));
  const contact = await prisma.contact.create({
    data: { ...data, ownerId: data.ownerId || user.id },
  });
  revalidatePath("/contacts");
  redirect(`/contacts/${contact.id}`);
}

export async function updateContact(id: string, formData: FormData) {
  await requireUser();
  const data = emptyToNull(fromForm(formData));
  await prisma.contact.update({ where: { id }, data });
  revalidatePath(`/contacts/${id}`);
  revalidatePath("/contacts");
}

export async function deleteContact(id: string) {
  await requireUser();
  await prisma.contact.delete({ where: { id } });
  revalidatePath("/contacts");
  redirect("/contacts");
}
