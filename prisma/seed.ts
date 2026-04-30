import { PrismaClient, Role, DealStage, LeadStatus, LeadSource, CompanyStatus, TaskPriority, TaskType, ActivityType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // ── Users ─────────────────────────────────────────────────────────────────
  const usersSpec = [
    { email: "admin@quitoweb.com", name: "Alex Admin", role: Role.ADMIN, password: "admin1234" },
    { email: "manager@quitoweb.com", name: "Mia Manager", role: Role.MANAGER, password: "manager1234" },
    { email: "rep@quitoweb.com", name: "Rae Rep", role: Role.SALES_REP, password: "rep1234" },
    { email: "rep2@quitoweb.com", name: "Sam Sales", role: Role.SALES_REP, password: "rep1234" },
    { email: "viewer@quitoweb.com", name: "Vic Viewer", role: Role.READ_ONLY, password: "viewer1234" },
  ];
  const users = [];
  for (const u of usersSpec) {
    const existing = await prisma.user.findUnique({ where: { email: u.email } });
    if (existing) {
      users.push(existing);
      continue;
    }
    const created = await prisma.user.create({
      data: {
        email: u.email,
        name: u.name,
        role: u.role,
        passwordHash: await bcrypt.hash(u.password, 10),
      },
    });
    users.push(created);
  }
  const [admin, manager, rep, rep2] = users;

  // Skip seeding if data already exists.
  if ((await prisma.company.count()) > 0) {
    console.log("✔ Demo data already exists, skipping.");
    return;
  }

  // ── Companies ────────────────────────────────────────────────────────────
  const companies = await Promise.all([
    prisma.company.create({
      data: {
        name: "Acme Industries",
        domain: "acme.com",
        industry: "Manufacturing",
        size: "201-500",
        country: "USA",
        city: "Chicago",
        status: CompanyStatus.CUSTOMER,
        annualRevenue: 25_000_000,
        ownerId: rep.id,
        description: "Long-time customer, expanding into new markets.",
      },
    }),
    prisma.company.create({
      data: {
        name: "Globex Corp",
        domain: "globex.com",
        industry: "SaaS",
        size: "51-200",
        country: "Canada",
        city: "Toronto",
        status: CompanyStatus.PROSPECT,
        annualRevenue: 10_000_000,
        ownerId: rep.id,
      },
    }),
    prisma.company.create({
      data: {
        name: "Initech",
        domain: "initech.com",
        industry: "Financial Services",
        size: "11-50",
        country: "USA",
        city: "Austin",
        status: CompanyStatus.PROSPECT,
        ownerId: rep2.id,
      },
    }),
    prisma.company.create({
      data: {
        name: "Hooli",
        domain: "hooli.xyz",
        industry: "SaaS",
        size: "1000+",
        country: "USA",
        city: "Palo Alto",
        status: CompanyStatus.PARTNER,
        annualRevenue: 500_000_000,
        ownerId: manager.id,
      },
    }),
    prisma.company.create({
      data: {
        name: "Stark Industries",
        domain: "stark.com",
        industry: "Defense",
        size: "1000+",
        country: "USA",
        city: "Malibu",
        status: CompanyStatus.CUSTOMER,
        annualRevenue: 1_200_000_000,
        ownerId: rep.id,
      },
    }),
    prisma.company.create({
      data: {
        name: "Wayne Enterprises",
        domain: "wayne.com",
        industry: "Conglomerate",
        size: "1000+",
        country: "USA",
        city: "Gotham",
        status: CompanyStatus.PROSPECT,
        ownerId: rep2.id,
      },
    }),
    prisma.company.create({
      data: {
        name: "Wonka Inc",
        domain: "wonka.io",
        industry: "Food & Beverage",
        size: "501-1000",
        country: "UK",
        city: "London",
        status: CompanyStatus.CHURNED,
        ownerId: rep.id,
      },
    }),
  ]);

  // ── Contacts ─────────────────────────────────────────────────────────────
  const contactSpecs = [
    { firstName: "John", lastName: "Doe", title: "VP of Operations", email: "john@acme.com", company: companies[0], primary: true },
    { firstName: "Jane", lastName: "Smith", title: "CTO", email: "jane@globex.com", company: companies[1], primary: true },
    { firstName: "Bill", lastName: "Lumbergh", title: "Director", email: "bill@initech.com", company: companies[2], primary: true },
    { firstName: "Gavin", lastName: "Belson", title: "CEO", email: "gavin@hooli.xyz", company: companies[3], primary: true },
    { firstName: "Pepper", lastName: "Potts", title: "COO", email: "pepper@stark.com", company: companies[4], primary: true },
    { firstName: "Tony", lastName: "Stark", title: "CEO", email: "tony@stark.com", company: companies[4], primary: false },
    { firstName: "Bruce", lastName: "Wayne", title: "CEO", email: "bruce@wayne.com", company: companies[5], primary: true },
    { firstName: "Willy", lastName: "Wonka", title: "Founder", email: "willy@wonka.io", company: companies[6], primary: true },
  ];
  const contacts = await Promise.all(
    contactSpecs.map((c) =>
      prisma.contact.create({
        data: {
          firstName: c.firstName,
          lastName: c.lastName,
          email: c.email,
          title: c.title,
          phone: "+1 555 0100",
          companyId: c.company.id,
          ownerId: c.company.ownerId,
          isPrimary: c.primary,
        },
      })
    )
  );

  // ── Leads ────────────────────────────────────────────────────────────────
  const leadSpecs = [
    { fn: "Diana", ln: "Prince", email: "diana@themyscira.com", company: "Themyscira Defense", source: LeadSource.WEBSITE, status: LeadStatus.NEW, score: 30 },
    { fn: "Clark", ln: "Kent", email: "clark@dailyplanet.com", company: "Daily Planet Media", source: LeadSource.REFERRAL, status: LeadStatus.CONTACTED, score: 55 },
    { fn: "Peter", ln: "Parker", email: "peter@bugletech.com", company: "Bugle Tech", source: LeadSource.SOCIAL, status: LeadStatus.NEW, score: 20 },
    { fn: "Natasha", ln: "Romanoff", email: "nat@redroom.com", company: "Red Room Security", source: LeadSource.EVENT, status: LeadStatus.QUALIFIED, score: 85, hasBudget: true, hasAuthority: true, hasNeed: true, timeline: "0-3mo" },
    { fn: "Steve", ln: "Rogers", email: "steve@shield.gov", company: "S.H.I.E.L.D.", source: LeadSource.PARTNER, status: LeadStatus.CONTACTED, score: 65 },
    { fn: "T'Challa", ln: "Udaku", email: "t.udaku@wakanda.gov", company: "Wakanda Group", source: LeadSource.COLD_OUTREACH, status: LeadStatus.UNQUALIFIED, score: 15 },
    { fn: "Selina", ln: "Kyle", email: "s.kyle@catlinc.com", company: "Catl Inc", source: LeadSource.ADVERTISING, status: LeadStatus.NEW, score: 10 },
  ];
  const leads = [];
  for (const l of leadSpecs) {
    const lead = await prisma.lead.create({
      data: {
        firstName: l.fn,
        lastName: l.ln,
        email: l.email,
        companyName: l.company,
        source: l.source,
        status: l.status,
        score: l.score,
        hasBudget: l.hasBudget ?? null,
        hasAuthority: l.hasAuthority ?? null,
        hasNeed: l.hasNeed ?? null,
        timeline: l.timeline ?? null,
        ownerId: rep.id,
      },
    });
    leads.push(lead);
    await prisma.activity.create({
      data: {
        type: ActivityType.STATUS_CHANGE,
        subject: `Lead ${l.fn} ${l.ln} created`,
        userId: rep.id,
        leadId: lead.id,
      },
    });
  }

  // ── Deals ────────────────────────────────────────────────────────────────
  const dealSpecs = [
    { name: "Acme — Annual website redesign", amount: 65000, stage: DealStage.NEGOTIATION, probability: 75, company: companies[0], contact: contacts[0], owner: rep.id, daysFromNow: 14 },
    { name: "Globex — Marketing site Phase 1", amount: 22000, stage: DealStage.PROPOSAL, probability: 50, company: companies[1], contact: contacts[1], owner: rep.id, daysFromNow: 25 },
    { name: "Initech — TPS reporting portal", amount: 18000, stage: DealStage.QUALIFICATION, probability: 25, company: companies[2], contact: contacts[2], owner: rep2.id, daysFromNow: 40 },
    { name: "Hooli — Co-marketing partnership", amount: 80000, stage: DealStage.DISCOVERY, probability: 10, company: companies[3], contact: contacts[3], owner: manager.id, daysFromNow: 60 },
    { name: "Stark — IoT dashboard build", amount: 145000, stage: DealStage.PROPOSAL, probability: 50, company: companies[4], contact: contacts[4], owner: rep.id, daysFromNow: 30 },
    { name: "Stark — Internal tooling renewal", amount: 96000, stage: DealStage.WON, probability: 100, company: companies[4], contact: contacts[5], owner: rep.id, daysFromNow: -10 },
    { name: "Wayne — Brand & web overhaul", amount: 220000, stage: DealStage.QUALIFICATION, probability: 25, company: companies[5], contact: contacts[6], owner: rep2.id, daysFromNow: 90 },
    { name: "Wonka — Ecommerce migration", amount: 47000, stage: DealStage.LOST, probability: 0, company: companies[6], contact: contacts[7], owner: rep.id, daysFromNow: -30, lostReason: "Budget cut" },
  ];
  const deals = [];
  for (const d of dealSpecs) {
    const ecd = new Date();
    ecd.setDate(ecd.getDate() + d.daysFromNow);
    const isClosed = d.stage === DealStage.WON || d.stage === DealStage.LOST;
    const deal = await prisma.deal.create({
      data: {
        name: d.name,
        amount: d.amount,
        stage: d.stage,
        probability: d.probability,
        expectedCloseDate: ecd,
        closedAt: isClosed ? new Date() : null,
        lostReason: d.lostReason ?? null,
        companyId: d.company.id,
        contactId: d.contact.id,
        ownerId: d.owner,
      },
    });
    deals.push(deal);
    await prisma.dealStageHistory.create({
      data: { dealId: deal.id, toStage: d.stage, changedBy: d.owner },
    });
  }

  // ── Tasks ────────────────────────────────────────────────────────────────
  const now = new Date();
  const inDays = (n: number) => {
    const x = new Date(now);
    x.setDate(x.getDate() + n);
    return x;
  };

  await prisma.task.createMany({
    data: [
      {
        title: "Send proposal to Acme",
        type: TaskType.EMAIL,
        priority: TaskPriority.HIGH,
        dueAt: inDays(1),
        assigneeId: rep.id,
        creatorId: rep.id,
        dealId: deals[0].id,
        companyId: companies[0].id,
      },
      {
        title: "Follow-up call with Globex",
        type: TaskType.CALL,
        priority: TaskPriority.MEDIUM,
        dueAt: inDays(-2), // overdue
        assigneeId: rep.id,
        creatorId: rep.id,
        dealId: deals[1].id,
        companyId: companies[1].id,
      },
      {
        title: "Discovery meeting — Wayne Enterprises",
        type: TaskType.MEETING,
        priority: TaskPriority.HIGH,
        dueAt: inDays(3),
        assigneeId: rep2.id,
        creatorId: rep2.id,
        dealId: deals[6].id,
        companyId: companies[5].id,
      },
      {
        title: "Qualify lead: Natasha Romanoff",
        type: TaskType.FOLLOW_UP,
        priority: TaskPriority.MEDIUM,
        dueAt: inDays(2),
        assigneeId: rep.id,
        creatorId: rep.id,
        leadId: leads[3].id,
      },
      {
        title: "Quarterly business review",
        type: TaskType.MEETING,
        priority: TaskPriority.MEDIUM,
        dueAt: inDays(7),
        assigneeId: manager.id,
        creatorId: manager.id,
        companyId: companies[4].id,
      },
      {
        title: "Internal: review pipeline forecast",
        type: TaskType.TODO,
        priority: TaskPriority.LOW,
        dueAt: inDays(5),
        assigneeId: manager.id,
        creatorId: admin.id,
      },
    ],
  });

  // ── Activities (call logs / emails / meetings) ───────────────────────────
  await prisma.activity.createMany({
    data: [
      {
        type: ActivityType.CALL,
        subject: "Intro call with Acme",
        body: "Discussed renewal scope and budget for Q3.",
        userId: rep.id,
        companyId: companies[0].id,
        contactId: contacts[0].id,
        dealId: deals[0].id,
      },
      {
        type: ActivityType.EMAIL,
        subject: "Sent proposal v2",
        body: "Includes phased rollout and SOW.",
        userId: rep.id,
        dealId: deals[0].id,
        companyId: companies[0].id,
      },
      {
        type: ActivityType.MEETING,
        subject: "Discovery — Globex CTO",
        body: "Identified 3 priority workflows.",
        userId: rep.id,
        companyId: companies[1].id,
        contactId: contacts[1].id,
        dealId: deals[1].id,
      },
      {
        type: ActivityType.NOTE,
        subject: "Stark IoT scope confirmed",
        body: "Pepper signed off on SOW. Awaiting legal.",
        userId: rep.id,
        companyId: companies[4].id,
        dealId: deals[4].id,
      },
    ],
  });

  // ── Notes ────────────────────────────────────────────────────────────────
  await prisma.note.createMany({
    data: [
      {
        body: "Champion identified: Pepper Potts (COO). Influencer: Tony Stark.",
        authorId: rep.id,
        companyId: companies[4].id,
      },
      {
        body: "Procurement requires SOC 2 Type II report — sent to legal.",
        authorId: rep.id,
        dealId: deals[4].id,
      },
    ],
  });

  console.log(`✔ Seeded ${companies.length} companies, ${contacts.length} contacts, ${leads.length} leads, ${deals.length} deals.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
