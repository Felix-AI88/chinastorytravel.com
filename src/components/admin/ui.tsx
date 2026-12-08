import Link from "next/link";
import { cn } from "@/lib/cn";

export function AdminTitle({ title, sub, actions }: { title: string; sub?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] leading-tight">{title}</h1>
        {sub && <p className="mt-1 text-[14px] text-stone">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const TONES: Record<string, string> = {
  new: "bg-blue-50 text-blue-800",
  contacted: "bg-sky-50 text-sky-800",
  qualified: "bg-indigo-50 text-indigo-800",
  quoted: "bg-amber-50 text-amber-800",
  deposit_paid: "bg-emerald-50 text-emerald-800",
  confirmed: "bg-emerald-100 text-emerald-900",
  traveling: "bg-teal-100 text-teal-900",
  completed: "bg-stone-100 text-stone-700",
  lost: "bg-red-50 text-red-800",
  cancelled: "bg-red-50 text-red-800",
  pending_review: "bg-amber-50 text-amber-800",
  awaiting_deposit: "bg-amber-50 text-amber-800",
  balance_due: "bg-orange-50 text-orange-800",
  paid_in_full: "bg-emerald-100 text-emerald-900",
  succeeded: "bg-emerald-50 text-emerald-800",
  pending: "bg-amber-50 text-amber-800",
  failed: "bg-red-50 text-red-800",
  approved: "bg-emerald-50 text-emerald-800",
  rejected: "bg-red-50 text-red-800",
  sent: "bg-emerald-50 text-emerald-800",
  not_configured: "bg-stone-100 text-stone-700",
  draft: "bg-stone-100 text-stone-700",
  published: "bg-emerald-50 text-emerald-800",
  requested: "bg-amber-50 text-amber-800",
  processed: "bg-emerald-50 text-emerald-800",
};

export function Badge({ value, label }: { value: string; label?: string }) {
  return <span className={cn("badge whitespace-nowrap", TONES[value] ?? "bg-stone-100 text-stone-700")}>{label ?? value.replace(/_/g, " ")}</span>;
}

export function Stat({ label, value, hint, href }: { label: string; value: React.ReactNode; hint?: string; href?: string }) {
  const inner = (
    <div className="adm-card h-full p-4">
      <p className="text-[12px] font-semibold uppercase tracking-wider text-stone">{label}</p>
      <p className="mt-1 text-[26px] font-semibold">{value}</p>
      {hint && <p className="text-[12px] text-stone">{hint}</p>}
    </div>
  );
  return href ? <Link href={href} className="block hover:opacity-90">{inner}</Link> : inner;
}

export function Card({ title, children, actions, className }: { title?: string; children: React.ReactNode; actions?: React.ReactNode; className?: string }) {
  return (
    <section className={cn("adm-card", className)}>
      {title && (
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="font-sans text-[15px] font-semibold">{title}</h2>
          {actions}
        </div>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-8 text-center text-[14px] text-stone">{children}</p>;
}

export function Notice({ tone = "info", children }: { tone?: "info" | "warn" | "ok" | "error"; children: React.ReactNode }) {
  const c = { info: "border-sky-200 bg-sky-50", warn: "border-amber-300 bg-amber-50", ok: "border-emerald-300 bg-emerald-50", error: "border-red-300 bg-red-50" }[tone];
  return <div className={cn("mb-4 rounded border px-4 py-3 text-[14px]", c)}>{children}</div>;
}

export function Pager({ page, hasMore, base }: { page: number; hasMore: boolean; base: string }) {
  const sep = base.includes("?") ? "&" : "?";
  return (
    <div className="mt-4 flex justify-end gap-2 text-sm">
      {page > 1 && <Link className="btn-outline !py-1.5" href={`${base}${sep}page=${page - 1}`}>← Prev</Link>}
      {hasMore && <Link className="btn-outline !py-1.5" href={`${base}${sep}page=${page + 1}`}>Next →</Link>}
    </div>
  );
}
