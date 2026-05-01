import clsx from "clsx";
import { initials } from "@/lib/format";

const PALETTE = [
  "bg-rose-100 text-rose-700",
  "bg-orange-100 text-orange-700",
  "bg-amber-100 text-amber-800",
  "bg-emerald-100 text-emerald-700",
  "bg-teal-100 text-teal-700",
  "bg-sky-100 text-sky-700",
  "bg-blue-100 text-blue-700",
  "bg-violet-100 text-violet-700",
  "bg-fuchsia-100 text-fuchsia-700",
  "bg-pink-100 text-pink-700",
];

function colorFor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return PALETTE[Math.abs(h) % PALETTE.length];
}

const SIZE: Record<string, string> = {
  xs: "h-5 w-5 text-[10px]",
  sm: "h-7 w-7 text-xs",
  md: "h-9 w-9 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-xl",
};

export default function Avatar({
  name,
  size = "md",
  className,
  shape = "circle",
}: {
  name: string;
  size?: keyof typeof SIZE;
  className?: string;
  shape?: "circle" | "square";
}) {
  return (
    <div
      className={clsx(
        SIZE[size],
        colorFor(name || "?"),
        shape === "circle" ? "rounded-full" : "rounded-md",
        "grid place-items-center font-semibold leading-none select-none",
        className
      )}
      title={name}
    >
      {initials(name || "?")}
    </div>
  );
}
