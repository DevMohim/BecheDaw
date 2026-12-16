"use client";

import { Check, Circle } from "lucide-react";

import { cn } from "@/lib/utils";
import { passwordRules } from "@/lib/validations/auth";

const ruleItems = [
  { key: "length", label: "6+ characters" },
  { key: "uppercase", label: "1 uppercase letter" },
  { key: "lowercase", label: "1 lowercase letter" },
] as const;

export default function PasswordStrengthMeter({
  password,
}: {
  password: string;
}) {
  const rules = passwordRules(password);
  const passed = Object.values(rules).filter(Boolean).length;

  const level =
    passed === 0
      ? { label: "", segments: 0, color: "", text: "" }
      : passed === 1
        ? { label: "Weak", segments: 1, color: "bg-red-500", text: "text-red-600" }
        : passed === 2
          ? { label: "Medium", segments: 2, color: "bg-[#F59E0B]", text: "text-amber-600" }
          : { label: "Strong", segments: 3, color: "bg-[#16A34A]", text: "text-[#15803D]" };

  return (
    <div className="space-y-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#64748B]">
          Password strength
        </span>
        {level.label ? (
          <span className={cn("text-xs font-semibold", level.text)}>
            {level.label}
          </span>
        ) : (
          <span className="text-xs text-[#64748B]">—</span>
        )}
      </div>

      <div
        className="grid grid-cols-3 gap-1.5"
        role="meter"
        aria-label="Password strength"
        aria-valuemin={0}
        aria-valuemax={3}
        aria-valuenow={passed}
        aria-valuetext={level.label || "Empty"}
      >
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            className={cn(
              "h-1.5 rounded-full transition-colors duration-300",
              index < level.segments ? level.color : "bg-[#E2E8F0]",
            )}
          />
        ))}
      </div>

      <ul className="grid gap-1 sm:grid-cols-3 sm:gap-2">
        {ruleItems.map((rule) => {
          const ok = rules[rule.key];
          return (
            <li
              key={rule.key}
              className={cn(
                "flex items-center gap-1.5 text-[11px] font-medium transition-colors",
                ok ? "text-[#15803D]" : "text-[#64748B]",
              )}
            >
              {ok ? (
                <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
              ) : (
                <Circle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              )}
              {rule.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
