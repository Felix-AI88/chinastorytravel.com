import { redirect } from "next/navigation";
import { getStaff, staffLogin } from "@/lib/auth";
import { rateLimit } from "@/lib/protect";

export const dynamic = "force-dynamic";

async function login(fd: FormData) {
  "use server";
  if (!(await rateLimit("admin-login", 8, 900))) redirect("/admin/login?e=rate");
  const u = await staffLogin(String(fd.get("email") ?? ""), String(fd.get("password") ?? ""));
  if (!u) redirect("/admin/login?e=1");
  redirect("/admin");
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  if (await getStaff()) redirect("/admin");
  const { e } = await searchParams;
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form action={login} className="adm-card w-full max-w-sm space-y-4 p-8">
        <h1 className="text-[26px]">Staff sign in</h1>
        {e && <p role="alert" className="text-[14px] text-danger">{e === "rate" ? "Too many attempts. Try again in 15 minutes." : "Invalid email or password."}</p>}
        <label className="block"><span className="label">Email</span><input name="email" type="email" required autoComplete="username" className="field" /></label>
        <label className="block"><span className="label">Password</span><input name="password" type="password" required autoComplete="current-password" className="field" /></label>
        <button className="btn-primary w-full">Sign in</button>
      </form>
    </main>
  );
}
