"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { formatDate, formatPrice } from "@/lib/format";
import { PAYMENT_STATUSES, type AdminPayment } from "@/lib/types";
import {
  Badge,
  FilterSelect,
  humanize,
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

export function PaymentsView() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const payments = useApiData<AdminPayment[]>(`/payment${queryString({ page, limit: 10, status })}`);

  return (
    <div className="space-y-6">
      <PageHeading title="Payments" subtitle="SSLCommerz transactions for each booking. Statuses are set by the payment gateway." />

      <Panel>
        <Toolbar>
          <FilterSelect
            label="All statuses"
            value={status}
            onChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
            options={PAYMENT_STATUSES.map((s) => ({ value: s, label: humanize(s) }))}
          />
        </Toolbar>
        <ListState loading={payments.loading} error={payments.error} hasData={!!payments.data} empty={payments.data?.length === 0} emptyText="No payments found.">
          <Table head={["Transaction", "Customer", "Tour", "Amount", "Status", "Date", "Invoice"]}>
            {payments.data?.map((p) => (
              <tr key={p._id} className="hover:bg-slate-50/60">
                <Td className="font-mono text-xs">{p.transactionId}</Td>
                <Td>
                  <p className="font-semibold text-slate-900">{p.booking?.user?.name ?? "—"}</p>
                  <p className="text-xs text-slate-500">{p.booking?.user?.email}</p>
                </Td>
                <Td>{p.booking?.tour?.title ?? "—"}</Td>
                <Td className="font-semibold">{formatPrice(p.amount)}</Td>
                <Td>
                  <Badge value={p.status} />
                </Td>
                <Td className="whitespace-nowrap">{formatDate(p.createdAt)}</Td>
                <Td>
                  {p.invoiceUrl ? (
                    <a href={p.invoiceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline">
                      <FileText className="size-4" /> PDF
                    </a>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
          <Pagination meta={payments.meta} page={page} onPage={setPage} />
        </ListState>
      </Panel>
    </div>
  );
}
