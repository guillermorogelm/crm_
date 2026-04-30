"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { revalidatePath } from "next/cache";

const NewUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  role: z.enum(["ADMIN", "MANAGER", "SALES_REP", "READ_ONLY"]),
  password: z.string().min(6, "Password must be ≥ 6 chars"),
});

export async function createUser(formData: FormData) {
  await requireRole(["ADMIN"]);
  const data = NewUserSchema.parse({
    name: formData.get("name"),
    email: String(formData.get("email") ?? "").toLowerCase().trim(),
    role: formData.get("role"),
    password: formData.get("password"),
  });
  await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      role: data.role,
      passwordHash: await bcrypt.hash(data.password, 10),
    },
  });
  revalidatePath("/users");
}

export async function setUserActive(id: string, active: boolean) {
  await requireRole(["ADMIN"]);
  await prisma.user.update({ where: { id }, data: { active } });
  revalidatePath("/users");
}

export async function setUserRole(id: string, role: string) {
  await requireRole(["ADMIN"]);
  await prisma.user.update({
    where: { id },
    data: { role: role as never },
  });
  revalidatePath("/users");
}

export async function resetUserPassword(id: string, formData: FormData) {
  await requireRole(["ADMIN"]);
  const password = String(formData.get("password") ?? "");
  if (password.length < 6) return;
  await prisma.user.update({
    where: { id },
    data: { passwordHash: await bcrypt.hash(password, 10) },
  });
  revalidatePath("/users");
}
