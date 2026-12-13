"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import type { Meta } from "@/lib/types";
import { Alert, Spinner } from "@/components/ui";

// ---------- Data loading ----------

interface ApiState<T> {
  key: string;
  data?: T;
  meta?: Meta;
  error?: string;
}

/**
 * Loads `path` from the API and keeps the last result on screen while a new
 * request (new path or reload()) is in flight. Pass null to skip loading.
 */
export function useApiData<T>(path: string | null) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<ApiState<T>>({ key: "" });
  const key = path ? `${path}#${version}` : "";

  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    api<T>(path)
      .then((res) => !cancelled && setState({ key, data: res.data, meta: res.meta }))
      .catch((err) => !cancelled && setState((prev) => ({ ...prev, key, error: errorMessage(err) })));
    return () => {
      cancelled = true;
    };
  }, [path, key]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return {
    data: state.data,
    meta: state.meta,
    error: state.key === key ? state.error : undefined,
    loading: !!path && state.key !== key,
    reload,
  };
}

/** Builds "?a=1&b=2" from non-empty values only. */
export function queryString(params: Record<string, string | number | undefined>) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") qs.set(k, String(v));
  const s = qs.toString();
  return s ? `?${s}` : "";
}

// ---------- Layout pieces ----------

export function PageHeading({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>{children}</div>;
}

export function Toolbar({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-4">{children}</div>;
}

/** Search box that applies on Enter or after typing pauses. */
export function SearchBox({ value, onChange, placeholder = "Search" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const [text, setText] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function update(v: string) {
    setText(v);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange(v.trim()), 400);
  }

  return (
    <label className="relative flex min-w-56 flex-1 items-center sm:max-w-xs">
      <Search className="pointer-events-none absolute left-3 size-4 text-slate-400" />
      <input
        type="search"
        value={text}
        onChange={(e) => update(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            clearTimeout(timer.current);
            onChange(text.trim());
          }
        }}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-sm focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/15"
      />
    </label>
  );
}

export function FilterSelect({
  value,
  onChange,
  label,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/15"
    >
      <option value="">{label}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

// ---------- Table ----------

export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            {head.map((h, i) => (
              <th key={i} className="px-4 py-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ className = "", children }: { className?: string; children?: React.ReactNode }) {
  return <td className={`px-4 py-3 align-middle text-slate-700 ${className}`}>{children}</td>;
}

/** Loading / error / empty states for a list. Renders children when there are rows. */
export function ListState({
  loading,
  error,
  empty,
  emptyText = "Nothing here yet.",
  hasData,
  children,
}: {
  loading: boolean;
  error?: string;
  empty: boolean;
  emptyText?: string;
  hasData: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      {error && (
        <div className="p-4">
          <Alert>{error}</Alert>
        </div>
      )}
      {!hasData && loading ? (
        <div className="grid h-48 place-items-center">
          <Spinner />
        </div>
      ) : empty ? (
        !error && <p className="p-10 text-center text-sm text-slate-500">{emptyText}</p>
      ) : (
        <div className={loading ? "pointer-events-none opacity-60 transition" : "transition"}>{children}</div>
      )}
    </div>
  );
}

export function Pagination({ meta, page, onPage }: { meta?: Meta; page: number; onPage: (p: number) => void }) {
  if (!meta || meta.total === 0) return null;
  const totalPage = Math.max(1, meta.totalPage);
  const from = (page - 1) * meta.limit + 1;
  const to = Math.min(page * meta.limit, meta.total);
  return (
    <div className="flex items-center justify-between gap-4 border-t border-slate-100 px-4 py-3 text-sm text-slate-600">
      <span>
        {from}–{to} of {meta.total}
      </span>
      <div className="flex items-center gap-1">
        <IconButton label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <ChevronLeft className="size-4" />
        </IconButton>
        <span className="px-2 font-semibold">
          {page} / {totalPage}
        </span>
        <IconButton label="Next page" disabled={page >= totalPage} onClick={() => onPage(page + 1)}>
          <ChevronRight className="size-4" />
        </IconButton>
      </div>
    </div>
  );
}

// ---------- Small controls ----------

export function IconButton({
  label,
  tone = "default",
  className = "",
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string; tone?: "default" | "danger" }) {
  const tones = {
    default: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
    danger: "text-rose-600 hover:bg-rose-50",
  };
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid size-8 place-items-center rounded-lg transition disabled:cursor-not-allowed disabled:opacity-40 ${tones[tone]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

const badgeTones: Record<string, string> = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  amber: "bg-amber-50 text-amber-800 ring-amber-600/20",
  red: "bg-rose-50 text-rose-700 ring-rose-600/20",
  slate: "bg-slate-100 text-slate-700 ring-slate-500/20",
  blue: "bg-sky-50 text-sky-700 ring-sky-600/20",
  violet: "bg-violet-50 text-violet-700 ring-violet-600/20",
};

const statusTone: Record<string, keyof typeof badgeTones> = {
  PAID: "green",
  COMPLETE: "green",
  ACTIVE: "green",
  PENDING: "amber",
  UNPAID: "amber",
  INACTIVE: "slate",
  REFUNDED: "blue",
  CANCEL: "slate",
  CANCELLED: "slate",
  FAILED: "red",
  BLOCKED: "red",
  SUPER_ADMIN: "violet",
  ADMIN: "blue",
  GUIDE: "amber",
  USER: "slate",
};

export function Badge({ value, tone }: { value: string; tone?: keyof typeof badgeTones }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${badgeTones[tone ?? statusTone[value] ?? "slate"]}`}>
      {humanize(value)}
    </span>
  );
}

/** "SUPER_ADMIN" -> "Super admin"; mixed-case text passes through. */
export function humanize(value: string | null | undefined) {
  if (!value) return "Unknown";
  if (value !== value.toUpperCase()) return value;
  const words = value.replace(/_/g, " ").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

// ---------- Modal ----------

export function Modal({
  title,
  open,
  onClose,
  wide,
  children,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  wide?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`m-auto w-[calc(100%-2rem)] rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-sm ${wide ? "max-w-3xl" : "max-w-lg"}`}
    >
      {open && (
        <div className="flex max-h-[85vh] flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h2 className="text-lg font-extrabold text-ink">{title}</h2>
            <IconButton label="Close" onClick={onClose}>
              <X className="size-4" />
            </IconButton>
          </div>
          <div className="overflow-y-auto px-6 py-5">{children}</div>
        </div>
      )}
    </dialog>
  );
}

export function Textarea({ className = "", ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/15 ${className}`}
      {...props}
    />
  );
}

export function Initials({ name, className = "" }: { name: string; className?: string }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  return (
    <span className={`grid size-9 shrink-0 place-items-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700 ${className}`}>
      {initials || "?"}
    </span>
  );
}
