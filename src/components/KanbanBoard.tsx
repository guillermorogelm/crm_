"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import clsx from "clsx";
import { DEAL_STAGES } from "@/lib/constants";
import { formatMoney, shortDate } from "@/lib/format";
import { moveDealStage } from "@/lib/actions/deals";
import Icon from "@/components/Icon";
import Avatar from "@/components/Avatar";

export type KanbanDeal = {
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

export default function KanbanBoard({ deals }: { deals: KanbanDeal[] }) {
  // optimistic local state
  const [items, setItems] = useState<KanbanDeal[]>(deals);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function onDrop(stage: string) {
    if (!dragId) return;
    const current = items.find((d) => d.id === dragId);
    setOverStage(null);
    setDragId(null);
    if (!current || current.stage === stage) return;
    // optimistic
    setItems((arr) => arr.map((d) => (d.id === dragId ? { ...d, stage } : d)));
    startTransition(() => {
      moveDealStage(dragId, stage);
    });
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3 min-h-[60vh]">
      {DEAL_STAGES.map((stage) => {
        const stageDeals = items.filter((d) => d.stage === stage.key);
        const total = stageDeals.reduce((s, d) => s + d.amount, 0);
        const isOver = overStage === stage.key;
        return (
          <div
            key={stage.key}
            onDragOver={(e) => {
              e.preventDefault();
              setOverStage(stage.key);
            }}
            onDragLeave={() => setOverStage((s) => (s === stage.key ? null : s))}
            onDrop={() => onDrop(stage.key)}
            className={clsx(
              "rounded-xl p-2 flex flex-col bg-slate-100/70 transition border-2 border-transparent",
              isOver && "dnd-over border-brand-300"
            )}
          >
            <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-200/70 mb-2">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                  <span className={clsx("h-2 w-2 rounded-full", stageDot(stage.key))} />
                  {stage.label}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {stageDeals.length} · {formatMoney(total)}
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto min-h-[20px]">
              {stageDeals.length === 0 && (
                <div className="text-[11px] text-slate-400 text-center py-6 border-2 border-dashed border-slate-200 rounded-md">
                  Drop deals here
                </div>
              )}
              {stageDeals.map((deal) => (
                <DealCard
                  key={deal.id}
                  deal={deal}
                  dragging={dragId === deal.id}
                  onDragStart={() => setDragId(deal.id)}
                  onDragEnd={() => {
                    setDragId(null);
                    setOverStage(null);
                  }}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function stageDot(stage: string) {
  switch (stage) {
    case "DISCOVERY": return "bg-slate-400";
    case "QUALIFICATION": return "bg-blue-400";
    case "PROPOSAL": return "bg-violet-400";
    case "NEGOTIATION": return "bg-amber-400";
    case "WON": return "bg-emerald-500";
    case "LOST": return "bg-red-400";
    default: return "bg-slate-300";
  }
}

function DealCard({
  deal,
  dragging,
  onDragStart,
  onDragEnd,
}: {
  deal: KanbanDeal;
  dragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
}) {
  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move";
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      className={clsx(
        "bg-white border border-slate-200 rounded-lg p-2.5 shadow-sm hover:shadow-md hover:border-slate-300 transition cursor-grab active:cursor-grabbing",
        dragging && "dnd-dragging"
      )}
    >
      <Link
        href={`/deals/${deal.id}`}
        className="font-medium text-sm hover:text-brand-600 line-clamp-2"
        onClick={(e) => e.stopPropagation()}
      >
        {deal.name}
      </Link>
      {deal.company?.name && (
        <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
          <Icon name="company" size={11} />
          {deal.company.name}
        </div>
      )}
      <div className="flex items-center justify-between mt-2">
        <span className="text-sm font-semibold text-slate-800">
          {formatMoney(deal.amount, deal.currency)}
        </span>
        <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded font-medium">
          {deal.probability}%
        </span>
      </div>
      <div className="text-[11px] text-slate-500 mt-1.5 flex items-center justify-between">
        <span className="flex items-center gap-1">
          <Icon name="calendar" size={11} />
          {deal.expectedCloseDate ? shortDate(deal.expectedCloseDate) : "—"}
        </span>
        {deal.owner?.name && <Avatar name={deal.owner.name} size="xs" />}
      </div>
    </div>
  );
}
