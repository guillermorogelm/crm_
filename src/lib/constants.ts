import type { DealStage, LeadStatus, LeadSource, Role, CompanyStatus, TaskPriority, TaskType, ActivityType } from "@prisma/client";

export const DEAL_STAGES: { key: DealStage; label: string; defaultProb: number; color: string }[] = [
  { key: "DISCOVERY", label: "Discovery", defaultProb: 10, color: "slate" },
  { key: "QUALIFICATION", label: "Qualification", defaultProb: 25, color: "blue" },
  { key: "PROPOSAL", label: "Proposal", defaultProb: 50, color: "violet" },
  { key: "NEGOTIATION", label: "Negotiation", defaultProb: 75, color: "amber" },
  { key: "WON", label: "Won", defaultProb: 100, color: "green" },
  { key: "LOST", label: "Lost", defaultProb: 0, color: "red" },
];

export const ACTIVE_STAGES: DealStage[] = ["DISCOVERY", "QUALIFICATION", "PROPOSAL", "NEGOTIATION"];

export const LEAD_STATUSES: { key: LeadStatus; label: string; color: string }[] = [
  { key: "NEW", label: "New", color: "blue" },
  { key: "CONTACTED", label: "Contacted", color: "violet" },
  { key: "QUALIFIED", label: "Qualified", color: "green" },
  { key: "UNQUALIFIED", label: "Unqualified", color: "slate" },
  { key: "CONVERTED", label: "Converted", color: "brand" },
];

export const LEAD_SOURCES: { key: LeadSource; label: string }[] = [
  { key: "WEBSITE", label: "Website" },
  { key: "REFERRAL", label: "Referral" },
  { key: "COLD_OUTREACH", label: "Cold Outreach" },
  { key: "EVENT", label: "Event" },
  { key: "PARTNER", label: "Partner" },
  { key: "ADVERTISING", label: "Advertising" },
  { key: "SOCIAL", label: "Social" },
  { key: "OTHER", label: "Other" },
];

export const COMPANY_STATUSES: { key: CompanyStatus; label: string; color: string }[] = [
  { key: "PROSPECT", label: "Prospect", color: "blue" },
  { key: "CUSTOMER", label: "Customer", color: "green" },
  { key: "CHURNED", label: "Churned", color: "red" },
  { key: "PARTNER", label: "Partner", color: "violet" },
];

export const COMPANY_SIZES = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"];

export const TASK_PRIORITIES: { key: TaskPriority; label: string; color: string }[] = [
  { key: "LOW", label: "Low", color: "slate" },
  { key: "MEDIUM", label: "Medium", color: "blue" },
  { key: "HIGH", label: "High", color: "red" },
];

export const TASK_TYPES: { key: TaskType; label: string; icon: string }[] = [
  { key: "CALL", label: "Call", icon: "📞" },
  { key: "EMAIL", label: "Email", icon: "✉️" },
  { key: "MEETING", label: "Meeting", icon: "📅" },
  { key: "FOLLOW_UP", label: "Follow-up", icon: "🔁" },
  { key: "TODO", label: "To-do", icon: "✅" },
];

export const ACTIVITY_TYPES: { key: ActivityType; label: string; icon: string; color: string }[] = [
  { key: "CALL", label: "Call", icon: "📞", color: "blue" },
  { key: "EMAIL", label: "Email", icon: "✉️", color: "violet" },
  { key: "MEETING", label: "Meeting", icon: "📅", color: "amber" },
  { key: "NOTE", label: "Note", icon: "📝", color: "slate" },
  { key: "STATUS_CHANGE", label: "Status change", icon: "🔄", color: "green" },
];

export const ROLES: { key: Role; label: string; description: string }[] = [
  { key: "ADMIN", label: "Admin", description: "Full access including user management" },
  { key: "MANAGER", label: "Manager", description: "Manage team data, settings, and reports" },
  { key: "SALES_REP", label: "Sales Rep", description: "Standard CRUD on CRM records" },
  { key: "READ_ONLY", label: "Read Only", description: "View-only access" },
];

export function dealStageColor(s: DealStage): string {
  return DEAL_STAGES.find((d) => d.key === s)?.color ?? "slate";
}

export function leadStatusColor(s: LeadStatus): string {
  return LEAD_STATUSES.find((d) => d.key === s)?.color ?? "slate";
}

export function companyStatusColor(s: CompanyStatus): string {
  return COMPANY_STATUSES.find((d) => d.key === s)?.color ?? "slate";
}
