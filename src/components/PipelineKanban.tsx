import Link from "next/link";
import { DEAL_STAGES } from "@/lib/constants";
import { formatMoney, shortDate } from "@/lib/format";
import { moveDealStage } from "@/lib/actions/deals";
import StageSelect from "@/components/StageSelect";

type Deal = {
  id: string;
  name: string;
  amount: number;
  currency: string;
  stage: string;
  probability: number;
  expectedCloseDate: Date | null;
  company: { name: string } | null;
  owner: { name: string } | null;
};

export default function PipelineKanban({ deals }: { deals: Deal[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3 min-h-[60vh]">
      {DEAL_STAGES.map((stage) => {
        const stageDeals = deals.filter((d) => d.stage === stage.key);
        const total = stageDeals.reduce((s, d) => s + d.amount, 0);
        return (
          <div key={stage.key} className="bg-slate-100/60 rounded-lg p-2 flex flex-col">
            <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-200 mb-2">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                  {stage.label}
                </div>
                <div className="text-[11px] text-slate-500">
                  {stageDeals.length} · {formatMoney(total)}
                </div>
              </div>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto">
              {stageDeals.length === 0 && (
                <div className="text-[11px] text-slate-400 text-center py-4">No deals</div>
              )}
              {stageDeals.map((deal) => (
                <DealCard key={deal.id} deal={deal} currentStage={stage.key} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DealCard({ deal, currentStage }: { deal: Deal; currentStage: string }) {
  const moveAction = async (formData: FormData) => {
    "use server";
    await moveDealStage(deal.id, String(formData.get("stage")));
  };
  return (
    <div className="bg-white border border-slate-200 rounded-md p-2 shadow-sm hover:shadow transition group">
      <Link
        href={`/deals/${deal.id}`}
        className="font-medium text-sm hover:text-brand-600 line-clamp-2"
      >
        {deal.name}
      </Link>
      <div className="text-[11px] text-slate-500 mt-0.5">{deal.company?.name ?? "—"}</div>
      <div className="flex items-center justify-between mt-1.5">
        <span className="text-sm font-semibold text-slate-800">
          {formatMoney(deal.amount, deal.currency)}
        </span>
        <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded">
          {deal.probability}%
        </span>
      </div>
      <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
        <span>{deal.expectedCloseDate ? shortDate(deal.expectedCloseDate) : "—"}</span>
        <span>{deal.owner?.name ?? ""}</span>
      </div>
      <div className="mt-2">
        <StageSelect defaultValue={currentStage} action={moveAction} />
      </div>
    </div>
  );
}
