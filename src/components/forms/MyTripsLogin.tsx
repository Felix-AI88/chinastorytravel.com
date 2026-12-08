"use client";
import { useState } from "react";
import { postJson } from "./useFormGuard";

export function MyTripsLogin() {
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [err, setErr] = useState<string | null>(null);
  const [devLink, setDevLink] = useState<string | null>(null);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("busy");
    const { ok, data } = await postJson<{ devLink?: string }>("/api/my-trips/login", { email: new FormData(e.currentTarget).get("email") });
    if (!ok) {
      setState("idle");
      return setErr(data.error ?? "Something went wrong.");
    }
    setDevLink(data.devLink ?? null);
    setState("sent");
  }
  if (state === "sent")
    return (
      <div className="border border-line bg-white p-6">
        <p className="text-[17px]">If we have trips under that email, we&apos;ve sent a sign-in link. It expires in 30 minutes.</p>
        {devLink && (
          <p className="mt-4 border border-dashed border-gold p-3 text-[13px]">
            Development only (email service not configured): <a className="link break-all" href={devLink}>open sign-in link</a>
          </p>
        )}
      </div>
    );
  return (
    <form onSubmit={onSubmit} className="flex max-w-lg flex-col gap-3 sm:flex-row">
      <label htmlFor="mt-email" className="sr-only">Email</label>
      <input id="mt-email" name="email" type="email" required placeholder="Email used for your booking" className="field" autoComplete="email" />
      <button className="btn-primary shrink-0" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Email me a link"}</button>
      {err && <p role="alert" className="text-danger">{err}</p>}
    </form>
  );
}
