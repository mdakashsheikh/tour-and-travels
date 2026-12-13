"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CalendarCheck, MapPinned, Plus, RefreshCw, Users, Wallet } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { api, errorMessage } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { AdminBooking, BookingStats, GroupCount, PaymentStats, TourStats, UserStats } from "@/lib/types";
import { Alert, Button, ButtonLink, Card, Spinner } from "@/components/ui";
import { Badge, humanize, Initials, ListState, PageHeading, Panel, useApiData } from "@/components/admin/admin-ui";

interface Stats {
  users: UserStats;
  tours: TourStats;
  bookings: BookingStats;
  payments: PaymentStats;
}

async function fetchStats(): Promise<Stats> {
  const [users, tours, bookings, payments] = await Promise.all([
    api<UserStats>("/stats/user"),
    api<TourStats>("/stats/tour"),
    api<BookingStats>("/stats/booking"),
    api<PaymentStats>("/stats/payment"),
  ]);
  return { users: users.data, tours: tours.data, bookings: bookings.data, payments: payments.data };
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

function StatsGrid({ stats: { users, tours, bookings, payments } }: { stats: Stats }) {
  const revenue = payments.totalRevenue[0]?.totalRevenue ?? 0;
  const avgPayment = payments.avgPaymentAmount[0]?.avgPaymentAMount ?? 0;
  const avgTourCost = tours.avgTourCost[0]?.avgCostFrom ?? 0;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi icon={Wallet} label="Revenue (paid)" value={formatPrice(Math.round(revenue))} sub={`Avg payment ${formatPrice(Math.round(avgPayment))}`} />
        <Kpi icon={CalendarCheck} label="Bookings" value={num(bookings.totalBooking)} sub={`${num(bookings.bookingsLast7Days)} in last 7 days · ${num(bookings.bookingsLast30Days)} in 30`} />
        <Kpi icon={Users} label="Users" value={num(users.totalUsers)} sub={`${num(users.newUsersInLast7Days)} new in last 7 days · ${num(users.newUsersInLast30Days)} in 30`} />
        <Kpi icon={MapPinned} label="Tours" value={num(tours.totalTour)} sub={`Avg starting cost ${formatPrice(Math.round(avgTourCost))}`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BreakdownCard title="Bookings by status" rows={bookings.totalBookingByStatus} />
        <BreakdownCard title="Payments by status" rows={payments.totalPaymentByStatus} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <h2 className="text-lg font-extrabold text-ink">Top booked tours</h2>
          {bookings.bookingsPerTour.length === 0 ? (
            <Empty />
          ) : (
            <ol className="mt-4 space-y-3">
              {bookings.bookingsPerTour.map((row, i) => (
                <li key={row._id} className="flex items-center gap-3 text-sm">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">{i + 1}</span>
                  <Link href={`/tours/${row.tour.slug}`} className="min-w-0 flex-1 truncate font-semibold text-slate-800 hover:text-emerald-700">
                    {row.tour.title}
                  </Link>
                  <span className="font-mono text-slate-500">{num(row.bookingCount)}</span>
                </li>
              ))}
            </ol>
          )}
        </Card>
        <BreakdownCard title="Tours by division" rows={tours.totalTourByDivision} />
        <BreakdownCard title="Tours by type" rows={tours.totalTourByTourType} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BreakdownCard
          title="Users by account status"
          rows={[
            { _id: "ACTIVE", count: users.totalActiveUsers },
            { _id: "INACTIVE", count: users.totalInActiveUsers },
            { _id: "BLOCKED", count: users.totalBlockedUsers },
          ]}
        />
        <BreakdownCard title="Users by role" rows={users.usersByRole} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Kpi label="Avg guests per booking" value={bookings.avgGuestCountPerBooking.toFixed(1)} />
        <Kpi label="Customers who booked" value={num(bookings.totalBookingByUniqueUsers)} sub={`${num(payments.totalPayment)} payment records`} />
      </div>
    </>
  );
}

function Kpi({ icon: Icon, label, value, sub }: { icon?: React.ElementType; label: string; value: string; sub?: string }) {
  return (
    <Card className="!p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-500">{label}</p>
        {Icon && (
          <span className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
            <Icon className="size-4" />
          </span>
        )}
      </div>
      <p className="mt-2 text-3xl font-extrabold tracking-tight text-ink">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </Card>
  );
}

function BreakdownCard({ title, rows }: { title: string; rows: GroupCount[] }) {
  const sorted = [...rows].sort((a, b) => b.count - a.count);
  const max = Math.max(1, ...sorted.map((r) => r.count));

  return (
    <Card>
      <h2 className="text-lg font-extrabold text-ink">{title}</h2>
      {sorted.length === 0 ? (
        <Empty />
      ) : (
        <ul className="mt-4 space-y-3">
          {sorted.map((row) => (
            <li key={row._id ?? "none"} className="text-sm">
              <div className="flex justify-between gap-3">
                <span className="truncate font-semibold text-slate-700">{humanize(row._id)}</span>
                <span className="font-mono text-slate-500">{num(row.count)}</span>
              </div>
              <div className="mt-1.5 h-2 rounded-full bg-slate-100">
                <div className="h-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600" style={{ width: `${(row.count / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function Empty() {
  return <p className="mt-4 text-sm text-slate-500">No data yet.</p>;
}

const num = (n: number) => n.toLocaleString("en-US");
