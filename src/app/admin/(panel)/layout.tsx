import Link from "next/link";
import { requireStaff, staffLogout } from "@/lib/auth";
import { can, ROLE_LABEL, type Role } from "@/lib/rbac";
import { ADMIN_NAV } from "@/components/admin/nav";
import { getSiteConfig } from "@/lib/settings";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

async function logout() {
  "use server";
  await staffLogout();
  redirect("/admin/login");
}

export default async function Panel({ children }: { children: React.ReactNode }) {
  const me = await requireStaff();
  const site = await getSiteConfig();
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[230px_1fr]">
      <aside className="bg-pine-dark text-white/80 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4">
          <Link href="/admin" className="font-display text-[18px] text-white">{site.brandShort} Admin</Link>
          <Link href="/" className="text-[12px] hover:text-white" target="_blank">View site ↗</Link>
        </div>
        <nav className="flex gap-4 overflow-x-auto px-3 pb-3 text-[14px] lg:block lg:space-y-5 lg:pb-6">
          {ADMIN_NAV.map((g) => {
            const items = g.items.filter((i) => can(me.role, i.perm));
            if (!items.length) return null;
            return (
              <div key={g.group} className="shrink-0">
                <p className="hidden px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-white/40 lg:block">{g.group}</p>
                <ul className="flex gap-1 lg:block lg:space-y-0.5">
                  {items.map((i) => <li key={i.href}><Link href={i.href} className="block rounded px-2 py-1.5 whitespace-nowrap hover:bg-white/10 hover:text-white">{i.label}</Link></li>)}
                </ul>
              </div>
            );
          })}
        </nav>
        <div className="hidden border-t border-white/10 px-5 py-4 text-[13px] lg:block">
          <p className="text-white">{me.name}</p>
          <p className="text-white/50">{ROLE_LABEL[me.role as Role] ?? me.role}</p>
          <form action={logout}><button className="mt-2 underline">Sign out</button></form>
        </div>
      </aside>
      <main className="min-w-0 p-5 lg:p-8">{children}</main>
    </div>
  );
}
