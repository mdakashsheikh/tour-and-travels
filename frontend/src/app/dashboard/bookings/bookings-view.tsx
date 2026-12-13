"use client";

import Link from "next/link";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { BOOKING_STATUSES, type AdminBooking, type BookingStatus } from "@/lib/types";
import { Alert } from "@/components/ui";
import {
  Badge,
  FilterSelect,
  humanize,
  Initials,
  ListState,
  PageHeading,
  Pagination,
  Panel,
  queryString,
  Table,
  Td,
  Toolbar,
  useApiData,
} from "@/components/admin/admin-ui";

const statusOptions = BOOKING_STATUSES.map((s) => ({ value: s, label: humanize(s) }));

export function BookingsView() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const bookings = useApiData<AdminBooking[]>(`/booking${queryString({ page, limit: 10, status })}`);

  async function changeStatus(b: AdminBooking, next: BookingStatus) {
    if (next === b.status) return;
    if (!window.confirm(`Change booking status from ${humanize(b.status)} to ${humanize(next)}?`)) return;
    setError("");
    setSavingId(b._id);
    try {
      await api(`/booking/${b._id}/status`, { method: "PATCH", body: { status: next } });
      bookings.reload();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeading title="Bookings" subtitle="Every booking made on the website, newest first." />
      {error && <Alert>{error}</Alert>}

      <Panel>
        <Toolbar>
          <FilterSelect
            label="All statuses"
            value={status}
            onChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
            options={statusOptions}
          />
        </Toolbar>
        <ListState loading={bookings.loading} error={bookings.error} hasData={!!bookings.data} empty={bookings.data?.length === 0} emptyText="No bookings found.">
          <Table head={["Customer", "Tour", "Guests", "Amount", "Payment", "Booked on", "Status"]}>
            {bookings.data?.map((b) => (
              <tr key={b._id} className="hover:bg-slate-50/60">
                <Td>
                  <div className="flex items-center gap-3">
                    <Initials name={b.user?.name ?? "?"} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">{b.user?.name ?? "Deleted user"}</p>
                      <p className="truncate text-xs text-slate-500">{b.user?.email}</p>
                      {b.user?.phone && <p className="truncate text-xs text-slate-500">{b.user.phone}</p>}
                    </div>
                  </div>
                </Td>
                <Td>
                  {b.tour ? (
                    <Link href={`/tours/${b.tour.slug}`} target="_blank" className="font-semibold text-slate-800 hover:text-emerald-700">
                      {b.tour.title}
                    </Link>
                  ) : (
                    <span className="text-slate-400">Deleted tour</span>
                  )}
                </Td>
                <Td>{b.guestCount}</Td>
                <Td className="font-semibold">{b.payment ? formatPrice(b.payment.amount) : "—"}</Td>
                <Td>{b.payment ? <Badge value={b.payment.status} /> : "—"}</Td>
                <Td className="whitespace-nowrap">{formatDate(b.createdAt)}</Td>
                <Td>
                  <select
                    value={b.status}
                    disabled={savingId === b._id}
                    onChange={(e) => changeStatus(b, e.target.value as BookingStatus)}
                    aria-label="Booking status"
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 focus:border-emerald-500 focus:outline-none disabled:opacity-50"
                  >
                    {statusOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </Td>
              </tr>
            ))}
          </Table>
          <Pagination meta={bookings.meta} page={page} onPage={setPage} />
        </ListState>
      </Panel>
    </div>
  );
}
