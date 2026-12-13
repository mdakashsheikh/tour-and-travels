"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Menu, Plane, X } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { Button, ButtonLink, Container } from "@/components/ui";
import { isAdminRole } from "@/lib/types";

const links = [
  { href: "/", label: "Home" },
  { href: "/tours", label: "Tours" },
  { href: "/divisions", label: "Destinations" },
];

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await logout();
    setOpen(false);
    router.push("/");
  }

  const authArea = loading ? (
    <div className="h-10 w-32 animate-pulse rounded-full bg-slate-100" />
  ) : user ? (
    <div className="flex items-center gap-2">
      {isAdminRole(user.role) && (
        <ButtonLink href="/dashboard" variant="ghost" onClick={() => setOpen(false)} className="!px-3">
          <LayoutDashboard className="size-4" /> Dashboard
        </ButtonLink>
      )}
      <Link
        href="/profile"
        onClick={() => setOpen(false)}
        className="flex items-center gap-2 rounded-full py-1 pl-1 pr-4 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-50"
      >
        <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-xs font-bold text-white">
          {user.name.charAt(0).toUpperCase()}
        </span>
        {user.name.split(" ")[0]}
      </Link>
      <Button variant="ghost" onClick={handleLogout} className="!px-3" aria-label="Log out">
        <LogOut className="size-4" />
      </Button>
    </div>
  ) : (
    <div className="flex items-center gap-1">
      <ButtonLink href="/login" variant="ghost" onClick={() => setOpen(false)}>
        Log in
      </ButtonLink>
      <ButtonLink href="/register" onClick={() => setOpen(false)}>
        Get started
      </ButtonLink>
    </div>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
      <Container className="flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-ink">
          <span className="grid size-9 rotate-[-8deg] place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-600/30">
            <Plane className="size-4" />
          </span>
          Tour<span className="-mx-1 text-amber-500">&amp;</span>Travels
        </Link>

        <nav className="hidden items-center gap-1 rounded-full bg-slate-100/80 p-1 md:flex">
          <Suspense fallback={<NavLinks pathname="" variant="desktop" />}>
            <ActiveNavLinks variant="desktop" />
          </Suspense>
        </nav>

        <div className="hidden md:block">{authArea}</div>

        <button className="rounded-full p-2 hover:bg-slate-100 md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </Container>

      {open && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            <Suspense fallback={<NavLinks pathname="" variant="mobile" onNavigate={() => setOpen(false)} />}>
              <ActiveNavLinks variant="mobile" onNavigate={() => setOpen(false)} />
            </Suspense>
            <div className="pt-2">{authArea}</div>
          </Container>
        </div>
      )}
    </header>
  );
}

type NavVariant = "desktop" | "mobile";

// usePathname() must sit inside <Suspense> on dynamic routes with Cache Components.
function ActiveNavLinks(props: { variant: NavVariant; onNavigate?: () => void }) {
  return <NavLinks pathname={usePathname()} {...props} />;
}

function NavLinks({ pathname, variant, onNavigate }: { pathname: string; variant: NavVariant; onNavigate?: () => void }) {
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const styles =
    variant === "desktop"
      ? { base: "rounded-full px-4 py-1.5 text-sm font-semibold transition", on: "bg-white text-ink shadow-sm", off: "text-slate-500 hover:text-slate-900" }
      : { base: "rounded-xl px-3 py-2.5 text-sm font-semibold", on: "bg-emerald-50 text-emerald-700", off: "text-slate-700 hover:bg-slate-50" };
  return links.map((l) => (
    <Link
      key={l.href}
      href={l.href}
      onClick={onNavigate}
      aria-current={isActive(l.href) ? "page" : undefined}
      className={`${styles.base} ${isActive(l.href) ? styles.on : styles.off}`}
    >
      {l.label}
    </Link>
  ));
}
