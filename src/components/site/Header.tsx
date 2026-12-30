"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Mail } from "lucide-react";
import { cn } from "@/lib/cn";

const NAV = [
  { href: "/china-tours", label: "China Tours" },
  { href: "/destinations", label: "Destinations" },
  { href: "/tailor-made", label: "Tailor-Made" },
  { href: "/travel-guide", label: "Travel Guide" },
  { href: "/about", label: "About" },
];

// Pages that start with a full-bleed dark photo hero get a transparent header.
const HERO = [/^\/$/, /^\/china-tours(\/.*)?$/, /^\/destinations(\/.*)?$/, /^\/china-tours-from-usa$/, /^\/lp\//, /^\/about$/, /^\/visa-free-china-tours$/, /^\/tailor-made$/, /^\/travel-guide(\/.*)?$/];

export function Header({ brand, email }: { brand: string; email: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();
  const transparent = HERO.some((r) => r.test(path));
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const routeCheckPage = /^\/visa-free-china-tours(?:\.html|\/)?$/.test(path);
  const solid = routeCheckPage || !transparent || scrolled || open;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50",
        !routeCheckPage && "transition-colors duration-200",
        solid ? (routeCheckPage ? "border-b border-line bg-paper text-ink" : "border-b border-line bg-paper/95 text-ink backdrop-blur") : "bg-transparent text-white",
      )}
    >
      <div className="container-x flex h-16 items-center justify-between gap-6 lg:h-[72px]">
        <Link href="/" className="font-display text-[21px] font-medium tracking-tight whitespace-nowrap" aria-label={`${brand} home`}>
          {brand}
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn("text-[15px] font-medium underline-offset-8 hover:underline", path.startsWith(n.href) && "underline decoration-gold decoration-2")}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <a href={`mailto:${email}`} className="hidden text-sm font-medium xl:inline-flex xl:items-center xl:gap-1.5" aria-label="Email us">
            <Mail size={16} aria-hidden /> {email}
          </a>
          <Link href="/get-a-quote" className={cn("btn whitespace-nowrap !px-3 !py-2 text-[13px] sm:!px-4 sm:!py-2.5 sm:text-sm", solid ? "bg-pine text-white hover:bg-pine-dark" : "bg-white text-ink hover:bg-rice")}>
            <span className="sm:hidden">Free Quote</span><span className="hidden sm:inline">Get a Free Quote</span>
          </Link>
          <button
            type="button"
            className="-mr-2 p-2 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-line bg-paper lg:hidden">
          <ul className="container-x py-3">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="block border-b border-line py-3.5 text-lg font-medium">
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="pt-4">
              <Link href="/get-a-quote" className="btn-primary w-full">Get a Free Quote</Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
