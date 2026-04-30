"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const CompanySchema = z.object({
  name: z.string().min(1, "Name required"),
  domain: z.string().optional().or(z.literal("")),
  industry: z.string().optional().or(z.literal("")),
  size: z.string().optional().or(z.literal("")),
  website: z.string().optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  country: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  address: z.string().optional().or(z.literal("")),
  status: z.enum(["PROSPECT", "CUSTOMER", "CHURNED", "PARTNER"]).default("PROSPECT"),
  annualRevenue: z.coerce.number().optional().nullable(),
  description: z.string().optional().or(z.literal("")),
  ownerId: z.string().optional().or(z.literal("")),
});

function emptyToNull<T extends Record<string, unknown>>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) out[k] = v === "" ? null : v;
  return out as T;
}

function fromForm(formData: FormData) {
  return CompanySchema.parse({
    name: formData.get("name"),
    domain: formData.get("domain") ?? "",
    industry: formData.get("industry") ?? "",
    size: formData.get("size") ?? "",
    website: formData.get("website") ?? "",
    phone: formData.get("phone") ?? "",
    country: formData.get("country") ?? "",
    city: formData.get("city") ?? "",
    address: formData.get("address") ?? "",
    status: formData.get("status") ?? "PROSPECT",
    annualRevenue: formData.get("annualRevenue") || null,
    description: formData.get("description") ?? "",
    ownerId: formData.get("ownerId") ?? "",
  });
}

export async function createCompany(formData: FormData) {
  const user = await requireUser();
  const data = emptyToNull(fromForm(formData));
  const company = await prisma.company.create({
    data: { ...data, ownerId: data.ownerId || user.id },
  });
  revalidatePath("/companies");
  redirect(`/companies/${company.id}`);
}

export async function updateCompany(id: string, formData: FormData) {
  await requireUser();
  const data = emptyToNull(fromForm(formData));
  await prisma.company.update({ where: { id }, data });
  revalidatePath(`/companies/${id}`);
  revalidatePath("/companies");
}

export async function deleteCompany(id: string) {
  await requireUser();
  await prisma.company.delete({ where: { id } });
  revalidatePath("/companies");
  redirect("/companies");
}
