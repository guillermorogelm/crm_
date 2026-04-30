import clsx from "clsx";

const COLORS: Record<string, string> = {
  slate: "bg-slate-100 text-slate-700",
  blue: "bg-blue-50 text-blue-700",
  green: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-800",
  red: "bg-red-50 text-red-700",
  violet: "bg-violet-50 text-violet-700",
  brand: "bg-brand-50 text-brand-700",
  yellow: "bg-yellow-50 text-yellow-800",
};

export default function Badge({
  children,
  color = "slate",
  className,
}: {
  children: React.ReactNode;
  color?: keyof typeof COLORS | string;
  className?: string;
}) {
  return (
    <span className={clsx("badge", COLORS[color] ?? COLORS.slate, className)}>
      {children}
    </span>
  );
}
