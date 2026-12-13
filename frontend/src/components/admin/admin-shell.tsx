"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarCheck,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Map,
  MapPinned,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plane,
  Tags,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { isAdminRole } from "@/lib/types";
import { ButtonLink, Spinner } from "@/components/ui";
import { Badge, Initials } from "./admin-ui";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/tours", label: "Tours", icon: Map },
  { href: "/dashboard/tour-types", label: "Tour types", icon: Tags },
  { href: "/dashboard/divisions", label: "Destinations", icon: MapPinned },
  { href: "/dashboard/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/dashboard/payments", label: "Payments", icon: CreditCard },
  { href: "/dashboard/users", label: "Users", icon: Users },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/login?redirect=/dashboard");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50">
        <Spinner />
      </div>
    );
  }

  if (!isAdminRole(user.role)) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 px-4 text-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">Admins only</h1>
          <p className="mt-2 text-slate-600">Your account doesn&apos;t have access to the dashboard.</p>
          <ButtonLink href="/" className="mt-6">
            Back to home
          </ButtonLink>
        </div>
      </div>
    );
  }

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  const sidebar = (mobile: boolean) => {
    const narrow = collapsed && !mobile;
    return (
      <div className="flex h-full flex-col">
        <div className={`flex h-16 items-center border-b border-slate-100 ${narrow ? "justify-center" : "justify-between px-5"}`}>
          <Link href="/dashboard" className="flex items-center gap-2.5 font-extrabold tracking-tight text-ink" onClick={() => setMobileOpen(false)}>
            <span className="grid size-9 rotate-[-8deg] place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-600/30">
              <Plane className="size-4" />
            </span>
            {!narrow && (
              <span>
                Tour<span className="text-amber-500">&amp;</span>Travels
              </span>
            )}
          </Link>
          {mobile && (
            <button className="rounded-lg p-2 hover:bg-slate-100" onClick={() => setMobileOpen(false)} aria-label="Close menu">
              <X className="size-5" />
            </button>
          )}
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          <Suspense fallback={<NavItems pathname="" narrow={narrow} />}>
            <ActiveNavItems narrow={narrow} onNavigate={() => setMobileOpen(false)} />
          </Suspense>
        </nav>

        <div className="space-y-1 border-t border-slate-100 p-3">
          <SideButton narrow={narrow} icon={ExternalLink} label="View website" href="/" />
          <SideButton narrow={narrow} icon={LogOut} label="Log out" onClick={handleLogout} />
          {!mobile && (
            <SideButton
              narrow={narrow}
              icon={collapsed ? PanelLeftOpen : PanelLeftClose}
              label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed((c) => !c)}
            />
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className={`sticky top-0 hidden h-screen shrink-0 border-r border-slate-200 bg-white transition-[width] lg:block ${collapsed ? "w-20" : "w-64"}`}>
        {sidebar(false)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl">{sidebar(true)}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu className="size-5" />
          </button>
          <p className="hidden text-sm font-semibold text-slate-500 lg:block">Admin panel</p>
          <div className="flex items-center gap-3">
            <Link href="/profile" className="flex items-center gap-3 rounded-full py-1 pl-1 pr-3 transition hover:bg-slate-100">
              <Initials name={user.name} className="!bg-gradient-to-br from-emerald-500 to-teal-600 !text-white" />
              <span className="hidden text-left sm:block">
                <span className="block text-sm font-semibold leading-tight text-ink">{user.name}</span>
                <span className="block text-xs leading-tight text-slate-500">{user.email}</span>
              </span>
            </Link>
            <span className="hidden sm:inline">
              <Badge value={user.role} />
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

// usePathname() must sit inside <Suspense> with Cache Components.
function ActiveNavItems(props: { narrow: boolean; onNavigate?: () => void }) {
  return <NavItems pathname={usePathname()} {...props} />;
}

function NavItems({ pathname, narrow, onNavigate }: { pathname: string; narrow: boolean; onNavigate?: () => void }) {
  const isActive = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href));
  return nav.map(({ href, label, icon: Icon }) => {
    const active = isActive(href);
    return (
      <Link
        key={href}
        href={href}
        onClick={onNavigate}
        title={narrow ? label : undefined}
        aria-current={active ? "page" : undefined}
        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${narrow ? "justify-center" : ""} ${
          active ? "bg-emerald-50 text-emerald-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        }`}
      >
        <Icon className="size-5 shrink-0" />
        {!narrow && label}
      </Link>
    );
  });
}

function SideButton({
  narrow,
  icon: Icon,
  label,
  href,
  onClick,
}: {
  narrow: boolean;
  icon: React.ElementType;
  label: string;
  href?: string;
  onClick?: () => void;
}) {
  const cls = `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 ${narrow ? "justify-center" : ""}`;
  const content = (
    <>
      <Icon className="size-5 shrink-0" />
      {!narrow && label}
    </>
  );
  return href ? (
    <Link href={href} className={cls} title={narrow ? label : undefined}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={cls} title={narrow ? label : undefined}>
      {content}
    </button>
  );
}
