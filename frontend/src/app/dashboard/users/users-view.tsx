"use client";

import { useState } from "react";
import { BadgeCheck } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { api, errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { ACCOUNT_STATUSES, ROLES, type AdminUser } from "@/lib/types";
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
  SearchBox,
  Table,
  Td,
  Toolbar,
  useApiData,
} from "@/components/admin/admin-ui";

const selectCls =
  "rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 focus:border-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50";

export function UsersView() {
  const { user: me } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [isActive, setIsActive] = useState("");
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const users = useApiData<AdminUser[]>(`/user/all-users${queryString({ page, limit: 10, searchTerm: search, role, isActive })}`);

  const isSuper = me?.role === "SUPER_ADMIN";

  async function update(u: AdminUser, body: Record<string, string>, question: string) {
    if (!window.confirm(question)) return;
    setError("");
    setSavingId(u._id);
    try {
      await api(`/user/${u._id}`, { method: "PATCH", body });
      users.reload();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSavingId(null);
    }
  }

  const resetPage = (set: (v: string) => void) => (v: string) => {
    set(v);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeading title="Users" subtitle="Change roles, or block accounts that should no longer log in." />
      {error && <Alert>{error}</Alert>}

      <Panel>
        <Toolbar>
          <SearchBox value={search} onChange={resetPage(setSearch)} placeholder="Search name, email, address…" />
          <FilterSelect label="All roles" value={role} onChange={resetPage(setRole)} options={ROLES.map((r) => ({ value: r, label: humanize(r) }))} />
          <FilterSelect
            label="All statuses"
            value={isActive}
            onChange={resetPage(setIsActive)}
            options={ACCOUNT_STATUSES.map((s) => ({ value: s, label: humanize(s) }))}
          />
        </Toolbar>
        <ListState loading={users.loading} error={users.error} hasData={!!users.data} empty={users.data?.length === 0} emptyText="No users found.">
          <Table head={["User", "Phone", "Joined", "Role", "Account"]}>
            {users.data?.map((u) => {
              const isMe = u._id === me?._id;
              // The backend rejects ADMINs editing SUPER_ADMINs; don't let anyone lock themselves out.
              const locked = isMe || (!isSuper && u.role === "SUPER_ADMIN") || savingId === u._id;
              const roleChoices = ROLES.filter((r) => isSuper || r !== "SUPER_ADMIN" || u.role === "SUPER_ADMIN");
              return (
                <tr key={u._id} className="hover:bg-slate-50/60">
                  <Td>
                    <div className="flex items-center gap-3">
                      <Initials name={u.name} />
                      <div className="min-w-0">
                        <p className="flex items-center gap-1 truncate font-semibold text-slate-900">
                          {u.name}
                          {u.isVerified && <BadgeCheck className="size-4 text-emerald-600" aria-label="Verified email" />}
                          {isMe && <span className="text-xs font-medium text-slate-400">(you)</span>}
                        </p>
                        <p className="truncate text-xs text-slate-500">{u.email}</p>
                      </div>
                      {u.isDeleted && <Badge value="Deleted" tone="red" />}
                    </div>
                  </Td>
                  <Td>{u.phone || "—"}</Td>
                  <Td className="whitespace-nowrap">{u.createdAt ? formatDate(u.createdAt) : "—"}</Td>
                  <Td>
                    {locked ? (
                      <Badge value={u.role} />
                    ) : (
                      <select
                        value={u.role}
                        onChange={(e) => update(u, { role: e.target.value }, `Make ${u.name} ${humanize(e.target.value)}?`)}
                        aria-label={`Role for ${u.name}`}
                        className={selectCls}
                      >
                        {roleChoices.map((r) => (
                          <option key={r} value={r}>
                            {humanize(r)}
                          </option>
                        ))}
                      </select>
                    )}
                  </Td>
                  <Td>
                    {locked ? (
                      <Badge value={u.isActive ?? "ACTIVE"} />
                    ) : (
                      <select
                        value={u.isActive ?? "ACTIVE"}
                        onChange={(e) => update(u, { isActive: e.target.value }, `Set ${u.name}'s account to ${humanize(e.target.value)}?`)}
                        aria-label={`Account status for ${u.name}`}
                        className={selectCls}
                      >
                        {ACCOUNT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {humanize(s)}
                          </option>
                        ))}
                      </select>
                    )}
                  </Td>
                </tr>
              );
            })}
          </Table>
          <Pagination meta={users.meta} page={page} onPage={setPage} />
        </ListState>
      </Panel>
    </div>
  );
}
