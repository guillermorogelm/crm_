"use client";

import { DEAL_STAGES } from "@/lib/constants";
import { useTransition } from "react";

export default function StageSelect({
  defaultValue,
  action,
  size = "sm",
}: {
  defaultValue: string;
  action: (formData: FormData) => Promise<void>;
  size?: "sm" | "md";
}) {
  const [pending, start] = useTransition();
  return (
    <form
      action={(fd) => start(() => action(fd))}
      className={pending ? "opacity-60" : ""}
    >
      <select
        name="stage"
        defaultValue={defaultValue}
        className={`select ${size === "sm" ? "text-xs py-1" : ""}`}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
      >
        {DEAL_STAGES.map((s) => (
          <option key={s.key} value={s.key}>{s.label}</option>
        ))}
      </select>
    </form>
  );
}
