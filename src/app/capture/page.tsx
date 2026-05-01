import { LEAD_SOURCES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Icon from "@/components/Icon";

export const metadata = {
  title: "Get in touch — QuitoWeb",
  description: "Tell us about your project and we'll be in touch.",
};

async function submit(formData: FormData) {
  "use server";
  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const companyName = String(formData.get("companyName") ?? "").trim() || null;
  const description = String(formData.get("description") ?? "").trim() || null;
  if (!firstName || !lastName || !email) return;

  await prisma.lead.create({
    data: {
      firstName,
      lastName,
      email,
      phone,
      companyName,
      description,
      source: "WEBSITE",
      status: "NEW",
    },
  });
  redirect("/capture?success=1");
}

export default async function CapturePage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string }>;
}) {
  const sp = await searchParams;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-brand-50/40 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white grid place-items-center font-bold shadow-md">
              Q
            </div>
            <div className="text-2xl font-semibold tracking-tight">QuitoWeb</div>
          </div>
          <h1 className="text-3xl font-bold tracking-tight mt-4">Tell us about your project</h1>
          <p className="text-slate-600 mt-2">
            Drop us a note and a member of our team will get back to you within one business day.
          </p>
        </div>

        {sp.success ? (
          <div className="card card-pad text-center space-y-3">
            <div className="h-12 w-12 mx-auto rounded-full bg-emerald-100 text-emerald-600 grid place-items-center">
              <Icon name="check" size={24} />
            </div>
            <h2 className="text-xl font-semibold">Thanks — we got it.</h2>
            <p className="text-slate-600 text-sm">
              We&apos;ll reach out to you shortly. In the meantime, feel free to send another inquiry.
            </p>
            <a href="/capture" className="btn-secondary inline-flex">
              Submit another
            </a>
          </div>
        ) : (
          <form action={submit} className="card card-pad space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">First name *</label>
                <input name="firstName" required className="input" />
              </div>
              <div>
                <label className="label">Last name *</label>
                <input name="lastName" required className="input" />
              </div>
              <div>
                <label className="label">Work email *</label>
                <input name="email" type="email" required className="input" />
              </div>
              <div>
                <label className="label">Phone</label>
                <input name="phone" className="input" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Company</label>
                <input name="companyName" className="input" placeholder="Your organization" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">How can we help?</label>
                <textarea
                  name="description"
                  rows={4}
                  className="textarea"
                  placeholder="Tell us a bit about your project, timelines, budget…"
                />
              </div>
            </div>
            <div className="flex justify-between items-center">
              <p className="text-[11px] text-slate-400">
                Source: {LEAD_SOURCES.find((s) => s.key === "WEBSITE")?.label}
              </p>
              <button type="submit" className="btn-primary">
                Send inquiry <Icon name="arrow-right" size={14} />
              </button>
            </div>
          </form>
        )}

        <p className="text-center text-xs text-slate-400 mt-4">
          Already a customer?{" "}
          <a href="/login" className="text-brand-600 hover:underline">
            Sign in to your CRM
          </a>
        </p>
      </div>
    </div>
  );
}
