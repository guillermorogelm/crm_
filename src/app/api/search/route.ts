import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json([], { status: 401 });

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  if (!q) return NextResponse.json([]);

  const [leads, companies, contacts, deals] = await Promise.all([
    prisma.lead.findMany({
      where: {
        OR: [
          { firstName: { contains: q } },
          { lastName: { contains: q } },
          { email: { contains: q } },
          { companyName: { contains: q } },
        ],
      },
      take: 5,
    }),
    prisma.company.findMany({
      where: {
        OR: [
          { name: { contains: q } },
          { domain: { contains: q } },
          { industry: { contains: q } },
        ],
      },
      take: 5,
    }),
    prisma.contact.findMany({
      where: {
        OR: [
          { firstName: { contains: q } },
          { lastName: { contains: q } },
          { email: { contains: q } },
        ],
      },
      include: { company: true },
      take: 5,
    }),
    prisma.deal.findMany({
      where: { name: { contains: q } },
      include: { company: true },
      take: 5,
    }),
  ]);

  const results = [
    ...leads.map((l) => ({
      type: "lead" as const,
      id: l.id,
      title: `${l.firstName} ${l.lastName}`,
      subtitle: l.companyName ?? l.email ?? "",
      href: `/leads/${l.id}`,
    })),
    ...deals.map((d) => ({
      type: "deal" as const,
      id: d.id,
      title: d.name,
      subtitle: d.company?.name ?? "",
      href: `/deals/${d.id}`,
    })),
    ...companies.map((c) => ({
      type: "company" as const,
      id: c.id,
      title: c.name,
      subtitle: c.industry ?? c.domain ?? "",
      href: `/companies/${c.id}`,
    })),
    ...contacts.map((c) => ({
      type: "contact" as const,
      id: c.id,
      title: `${c.firstName} ${c.lastName}`,
      subtitle: c.company?.name ?? c.email ?? "",
      href: `/contacts/${c.id}`,
    })),
  ];

  return NextResponse.json(results);
}
