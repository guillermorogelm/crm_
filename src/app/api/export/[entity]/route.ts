import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toCsv, csvResponse } from "@/lib/csv";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ entity: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauth" }, { status: 401 });

  const { entity } = await ctx.params;

  if (entity === "leads") {
    const leads = await prisma.lead.findMany({
      include: { owner: true },
      orderBy: { createdAt: "desc" },
    });
    const rows = leads.map((l) => ({
      first_name: l.firstName,
      last_name: l.lastName,
      email: l.email,
      phone: l.phone,
      title: l.title,
      company: l.companyName,
      source: l.source,
      status: l.status,
      score: l.score,
      owner: l.owner?.name ?? "",
      created_at: l.createdAt.toISOString(),
    }));
    return csvResponse(
      "leads.csv",
      toCsv(rows, [
        { key: "first_name", label: "First name" },
        { key: "last_name", label: "Last name" },
        { key: "email", label: "Email" },
        { key: "phone", label: "Phone" },
        { key: "title", label: "Title" },
        { key: "company", label: "Company" },
        { key: "source", label: "Source" },
        { key: "status", label: "Status" },
        { key: "score", label: "Score" },
        { key: "owner", label: "Owner" },
        { key: "created_at", label: "Created" },
      ])
    );
  }

  if (entity === "companies") {
    const companies = await prisma.company.findMany({
      include: { owner: true, _count: { select: { contacts: true, deals: true } } },
      orderBy: { name: "asc" },
    });
    const rows = companies.map((c) => ({
      name: c.name,
      domain: c.domain,
      industry: c.industry,
      size: c.size,
      country: c.country,
      city: c.city,
      status: c.status,
      annual_revenue: c.annualRevenue ?? "",
      contacts: c._count.contacts,
      deals: c._count.deals,
      owner: c.owner?.name ?? "",
      created_at: c.createdAt.toISOString(),
    }));
    return csvResponse(
      "companies.csv",
      toCsv(rows, [
        { key: "name", label: "Name" },
        { key: "domain", label: "Domain" },
        { key: "industry", label: "Industry" },
        { key: "size", label: "Size" },
        { key: "country", label: "Country" },
        { key: "city", label: "City" },
        { key: "status", label: "Status" },
        { key: "annual_revenue", label: "Annual revenue" },
        { key: "contacts", label: "# Contacts" },
        { key: "deals", label: "# Deals" },
        { key: "owner", label: "Owner" },
        { key: "created_at", label: "Created" },
      ])
    );
  }

  if (entity === "contacts") {
    const contacts = await prisma.contact.findMany({
      include: { owner: true, company: true },
      orderBy: { lastName: "asc" },
    });
    const rows = contacts.map((c) => ({
      first_name: c.firstName,
      last_name: c.lastName,
      title: c.title,
      email: c.email,
      phone: c.phone,
      company: c.company?.name ?? "",
      is_primary: c.isPrimary ? "yes" : "",
      owner: c.owner?.name ?? "",
      created_at: c.createdAt.toISOString(),
    }));
    return csvResponse(
      "contacts.csv",
      toCsv(rows, [
        { key: "first_name", label: "First name" },
        { key: "last_name", label: "Last name" },
        { key: "title", label: "Title" },
        { key: "email", label: "Email" },
        { key: "phone", label: "Phone" },
        { key: "company", label: "Company" },
        { key: "is_primary", label: "Primary" },
        { key: "owner", label: "Owner" },
        { key: "created_at", label: "Created" },
      ])
    );
  }

  if (entity === "deals") {
    const deals = await prisma.deal.findMany({
      include: { owner: true, company: true, contact: true },
      orderBy: { updatedAt: "desc" },
    });
    const rows = deals.map((d) => ({
      name: d.name,
      stage: d.stage,
      amount: d.amount,
      currency: d.currency,
      probability: d.probability,
      expected_close: d.expectedCloseDate?.toISOString().slice(0, 10) ?? "",
      closed_at: d.closedAt?.toISOString().slice(0, 10) ?? "",
      company: d.company?.name ?? "",
      contact: d.contact ? `${d.contact.firstName} ${d.contact.lastName}` : "",
      owner: d.owner?.name ?? "",
      lost_reason: d.lostReason ?? "",
    }));
    return csvResponse(
      "deals.csv",
      toCsv(rows, [
        { key: "name", label: "Name" },
        { key: "stage", label: "Stage" },
        { key: "amount", label: "Amount" },
        { key: "currency", label: "Currency" },
        { key: "probability", label: "Probability" },
        { key: "expected_close", label: "Expected close" },
        { key: "closed_at", label: "Closed at" },
        { key: "company", label: "Company" },
        { key: "contact", label: "Contact" },
        { key: "owner", label: "Owner" },
        { key: "lost_reason", label: "Lost reason" },
      ])
    );
  }

  return NextResponse.json({ error: "unknown entity" }, { status: 404 });
}
