"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  CalendarCheck,
  ChartColumnBig,
  CreditCard,
  MapPin,
  MapPinned,
  Plus,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Tag,
  TrendingUp,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  UsersRound,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { api, errorMessage } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { AdminBooking, BookingStats, PaymentStats, TourStats, UserStats } from "@/lib/types";
import { Alert, Button, ButtonLink, Card, Spinner } from "@/components/ui";
import { Badge, humanize, Initials, ListState, PageHeading, Panel, useApiData } from "@/components/admin/admin-ui";
import { DonutChart, HorizontalBarChart, NewUsersChart, RevenueBookingsChart, Sparkline, type TrendPoint } from "./dashboard-charts";

interface Stats {
  users: UserStats;
  tours: TourStats;
  bookings: BookingStats;
  payments: PaymentStats;
  // Null if the trend endpoint fails, so the rest of the dashboard still loads.
  trend: TrendPoint[] | null;
}

async function fetchStats(): Promise<Stats> {
  const [users, tours, bookings, payments, trend] = await Promise.all([
    api<UserStats>("/stats/user"),
    api<TourStats>("/stats/tour"),
    api<BookingStats>("/stats/booking"),
    api<PaymentStats>("/stats/payment"),
    api<TrendPoint[]>("/stats/trend").then((res) => res.data, () => null),
  ]);
  return { users: users.data, tours: tours.data, bookings: bookings.data, payments: payments.data, trend };
}

export function DashboardView() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [fetching, setFetching] = useState(true);
  const recent = useApiData<AdminBooking[]>("/booking?limit=5");

  const applyResult = useCallback((request: Promise<Stats>) => {
    return request
      .then((data) => {
        setStats(data);
        setError("");
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setFetching(false));
  }, []);

  useEffect(() => {
    applyResult(fetchStats());
  }, [applyResult]);

  function refresh() {
    setFetching(true);
    setError("");
    applyResult(fetchStats());
    recent.reload();
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title={`Welcome, ${user?.name.split(" ")[0] ?? "admin"}`}
        subtitle="See how Tour & Travels is doing and what needs your attention."
        actions={
          <>
            <ButtonLink href="/dashboard/tours?new=1" className="!py-2">
              <Plus className="size-4" /> Add tour
            </ButtonLink>
            <Button variant="outline" onClick={refresh} loading={fetching} disabled={fetching} className="!py-2">
              {!fetching && <RefreshCw className="size-4" />} Refresh
            </Button>
          </>
        }
      />

      {error && <Alert>{error}</Alert>}
      {!stats ? (
        !error && <div className="grid h-64 place-items-center"><Spinner /></div>
      ) : (
        <StatsGrid stats={stats} />
      )}

      <Panel>
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-lg font-extrabold text-ink">Latest bookings</h2>
          <Link href="/dashboard/bookings" className="rounded-full px-3 py-1 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-600/30 hover:bg-emerald-50">
            See all
          </Link>
        </div>
        <ListState loading={recent.loading} error={recent.error} hasData={!!recent.data} empty={recent.data?.length === 0} emptyText="No bookings yet.">
          <ul className="divide-y divide-slate-100">
            {recent.data?.map((b) => (
              <li key={b._id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
                <Initials name={b.user?.name ?? "?"} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-800">{b.user?.name ?? "Deleted user"}</p>
                  <p className="truncate text-slate-500">{b.tour?.title ?? "Deleted tour"} · {b.guestCount} guest{b.guestCount === 1 ? "" : "s"}</p>
                </div>
                <span className="text-slate-500">{formatDate(b.createdAt)}</span>
                {b.payment && <span className="w-20 text-right font-semibold text-slate-800">{formatPrice(b.payment.amount)}</span>}
                <Badge value={b.status} />
              </li>
            ))}
          </ul>
        </ListState>
      </Panel>
    </div>
  );
}

function StatsGrid({ stats: { users, tours, bookings, payments, trend } }: { stats: Stats }) {
  const revenue = payments.totalRevenue[0]?.totalRevenue ?? 0;
  const avgPayment = payments.avgPaymentAmount[0]?.avgPaymentAMount ?? 0;
  const avgTourCost = tours.avgTourCost[0]?.avgCostFrom ?? 0;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <RevenueCard value={formatPrice(Math.round(revenue))} sub={`Avg payment ${formatPrice(Math.round(avgPayment))}`} trend={trend} />
        <Kpi icon={CalendarCheck} tone="sky" label="Bookings" value={num(bookings.totalBooking)} weekly={bookings.bookingsLast7Days} sub={`${num(bookings.bookingsLast30Days)} in the last 30 days`}>
          {trend && <Sparkline data={trend} dataKey="bookings" color="#0ea5e9" />}
        </Kpi>
        <Kpi icon={Users} tone="violet" label="Users" value={num(users.totalUsers)} weekly={users.newUsersInLast7Days} sub={`${num(users.newUsersInLast30Days)} new in the last 30 days`}>
          {trend && <Sparkline data={trend} dataKey="newUsers" color="#8b5cf6" />}
        </Kpi>
        <Kpi icon={MapPinned} tone="amber" label="Tours" value={num(tours.totalTour)} sub={`Avg starting cost ${formatPrice(Math.round(avgTourCost))}`} />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <ChartCard icon={ChartColumnBig} title="Revenue & bookings" subtitle="Last 12 months" className="xl:col-span-2">
          {trend ? <RevenueBookingsChart data={trend} /> : <Empty text="Trend data is not available yet." />}
        </ChartCard>
        <ChartCard icon={CalendarCheck} title="Bookings by status">
          <DonutChart rows={bookings.totalBookingByStatus} totalLabel="bookings" />
        </ChartCard>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <ChartCard icon={CreditCard} title="Payments by status">
          <DonutChart rows={payments.totalPaymentByStatus} totalLabel="payments" />
        </ChartCard>
        <ChartCard icon={UserCheck} title="Account status">
          <DonutChart
            totalLabel="users"
            rows={[
              { _id: "ACTIVE", count: users.totalActiveUsers },
              { _id: "INACTIVE", count: users.totalInActiveUsers },
              { _id: "BLOCKED", count: users.totalBlockedUsers },
            ]}
          />
        </ChartCard>
        <ChartCard icon={ShieldCheck} title="Users by role">
          <DonutChart rows={users.usersByRole} totalLabel="users" />
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard icon={Trophy} title="Top booked tours" subtitle="Bookings per tour">
          {bookings.bookingsPerTour.length === 0 ? (
            <Empty />
          ) : (
            <>
              <HorizontalBarChart name="Bookings" rows={bookings.bookingsPerTour.map((row) => ({ label: row.tour.title, count: row.bookingCount }))} />
              <div className="mt-3 flex flex-wrap gap-2">
                {bookings.bookingsPerTour.slice(0, 5).map((row) => (
                  <Link key={row._id} href={`/tours/${row.tour.slug}`} className="rounded-full bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition hover:bg-emerald-50 hover:text-emerald-700 hover:ring-emerald-200">
                    {row.tour.title} ↗
                  </Link>
                ))}
              </div>
            </>
          )}
        </ChartCard>
        <ChartCard icon={UserPlus} title="New users" subtitle="Sign-ups per month">
          {trend ? <NewUsersChart data={trend} /> : <Empty text="Trend data is not available yet." />}
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard icon={MapPin} title="Tours by division">
          {tours.totalTourByDivision.length === 0 ? (
            <Empty />
          ) : (
            <HorizontalBarChart name="Tours" rows={tours.totalTourByDivision.map((row) => ({ label: humanize(row._id), count: row.count }))} />
          )}
        </ChartCard>
        <ChartCard icon={Tag} title="Tours by type">
          <DonutChart rows={tours.totalTourByTourType} totalLabel="tours" />
        </ChartCard>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Fact icon={UsersRound} tone="sky" label="Avg guests per booking" value={bookings.avgGuestCountPerBooking.toFixed(1)} />
        <Fact icon={UserCheck} tone="violet" label="Customers who booked" value={num(bookings.totalBookingByUniqueUsers)} />
        <Fact icon={Receipt} tone="amber" label="Payment records" value={num(payments.totalPayment)} />
      </div>
    </>
  );
}

// ---------- Stat pieces ----------

const tones = {
  sky: "bg-sky-50 text-sky-600 ring-sky-100",
  violet: "bg-violet-50 text-violet-600 ring-violet-100",
  amber: "bg-amber-50 text-amber-600 ring-amber-100",
};
type Tone = keyof typeof tones;

function ChartCard({
  icon: Icon,
  title,
  subtitle,
  className = "",
  children,
}: {
  icon: React.ElementType;
  title: string;
  subtitle?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className={`!p-5 ${className}`}>
      <div className="mb-4 flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-xl bg-slate-50 text-slate-500 ring-1 ring-slate-100">
          <Icon className="size-4" />
        </span>
        <div>
          <h2 className="text-base font-extrabold leading-tight text-ink">{title}</h2>
          {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
        </div>
      </div>
      {children}
    </Card>
  );
}

function RevenueCard({ value, sub, trend }: { value: string; sub: string; trend: TrendPoint[] | null }) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink via-ink-soft to-emerald-800 p-5 text-white shadow-[0_12px_30px_rgb(11_43_44/0.25)]">
      <div className="pointer-events-none absolute -right-8 -top-8 size-32 rounded-full bg-emerald-400/20 blur-2xl" />
      <div className="relative flex items-center justify-between">
        <p className="text-sm font-semibold text-white/70">Revenue (paid)</p>
        <span className="grid size-10 place-items-center rounded-xl bg-white/10 text-emerald-300 ring-1 ring-white/15">
          <Wallet className="size-5" />
        </span>
      </div>
      <p className="relative mt-3 text-3xl font-extrabold tracking-tight">{value}</p>
      <p className="relative mt-1 text-xs text-white/60">{sub}</p>
      {trend && (
        <div className="relative mt-3">
          <Sparkline data={trend} dataKey="revenue" color="#6ee7b7" />
        </div>
      )}
    </div>
  );
}

function Kpi({
  icon: Icon,
  tone,
  label,
  value,
  sub,
  weekly,
  children,
}: {
  icon: React.ElementType;
  tone: Tone;
  label: string;
  value: string;
  sub?: string;
  weekly?: number;
  children?: React.ReactNode;
}) {
  return (
    <Card className="!p-5 transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgb(15_23_42/0.09)]">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-500">{label}</p>
        <span className={`grid size-10 place-items-center rounded-xl ring-1 ${tones[tone]}`}>
          <Icon className="size-5" />
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-baseline gap-2">
        <p className="text-3xl font-extrabold tracking-tight text-ink">{value}</p>
        {!!weekly && (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
            <TrendingUp className="size-3" /> +{num(weekly)} this week
          </span>
        )}
      </div>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
      {children && <div className="mt-3">{children}</div>}
    </Card>
  );
}

function Fact({ icon: Icon, tone, label, value }: { icon: React.ElementType; tone: Tone; label: string; value: string }) {
  return (
    <Card className="flex items-center gap-4 !p-5">
      <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ring-1 ${tones[tone]}`}>
        <Icon className="size-5" />
      </span>
      <div>
        <p className="text-2xl font-extrabold leading-tight text-ink">{value}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </Card>
  );
}

function Empty({ text = "No data yet." }: { text?: string }) {
  return <p className="py-10 text-center text-sm text-slate-500">{text}</p>;
}

const num = (n: number) => n.toLocaleString("en-US");
