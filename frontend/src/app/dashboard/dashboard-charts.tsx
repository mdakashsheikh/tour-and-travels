"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Pie,
  PieChart,
  Rectangle,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type BarShapeProps,
} from "recharts";
import { formatPrice } from "@/lib/format";
import type { GroupCount } from "@/lib/types";
import { humanize } from "@/components/admin/admin-ui";

export interface TrendPoint {
  month: string; // "2026-08"
  bookings: number;
  revenue: number;
  newUsers: number;
}

// ---------- Colors ----------

export const palette = ["#10b981", "#0ea5e9", "#8b5cf6", "#f59e0b", "#f43f5e", "#14b8a6", "#6366f1", "#f97316"];

// Same meaning as the status badges: green = good, amber = waiting, red = problem.
const statusColor: Record<string, string> = {
  COMPLETE: "#10b981",
  PAID: "#10b981",
  ACTIVE: "#10b981",
  PENDING: "#f59e0b",
  UNPAID: "#f59e0b",
  GUIDE: "#f59e0b",
  CANCEL: "#94a3b8",
  CANCELLED: "#94a3b8",
  INACTIVE: "#94a3b8",
  FAILED: "#f43f5e",
  BLOCKED: "#f43f5e",
  REFUNDED: "#0ea5e9",
  ADMIN: "#0ea5e9",
  SUPER_ADMIN: "#8b5cf6",
  USER: "#14b8a6",
};

const colorFor = (id: string | null, i: number) => (id && statusColor[id]) || palette[i % palette.length];

const num = (n: number) => n.toLocaleString("en-US");

/** "2026-08" -> "Aug" (or "Aug 26" when `withYear`). */
function monthLabel(month: string, withYear = false) {
  const [y, m] = month.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, 1));
  return date.toLocaleDateString("en-US", { month: "short", ...(withYear && { year: "2-digit" }), timeZone: "UTC" });
}

/** Short money axis labels: 16800 -> "৳16.8k". */
function shortMoney(value: number) {
  const trim = (n: number) => n.toFixed(1).replace(/\.0$/, "");
  if (value >= 1_000_000) return `৳${trim(value / 1_000_000)}M`;
  if (value >= 1_000) return `৳${trim(value / 1_000)}k`;
  return `৳${value}`;
}

// ---------- Shared tooltip ----------

interface TooltipRow {
  name?: string | number;
  value?: number | string | (number | string)[];
  color?: string;
  dataKey?: string | number | ((obj: unknown) => unknown);
  payload?: { fill?: string };
}

function ChartTooltip({
  active,
  payload,
  label,
  money = [],
}: {
  active?: boolean;
  payload?: readonly TooltipRow[];
  label?: string | number;
  money?: string[];
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur">
      {label !== undefined && label !== "" && <p className="mb-1 font-bold text-ink">{label}</p>}
      {payload.map((row, i) => (
        <p key={i} className="flex items-center gap-2 text-slate-600">
          <span className="size-2 rounded-full" style={{ backgroundColor: row.payload?.fill ?? row.color }} />
          <span>{row.name}</span>
          <span className="ml-auto pl-3 font-bold text-ink">
            {money.includes(String(row.dataKey)) ? formatPrice(Number(row.value)) : num(Number(row.value))}
          </span>
        </p>
      ))}
    </div>
  );
}

const axisProps = {
  tickLine: false,
  axisLine: false,
  tick: { fill: "#94a3b8", fontSize: 12 },
} as const;

// ---------- Charts ----------

/** Tiny trend line for KPI cards. */
export function Sparkline({ data, dataKey, color }: { data: TrendPoint[]; dataKey: keyof Omit<TrendPoint, "month">; color: string }) {
  const id = `spark-${dataKey}`;
  return (
    <div className="h-12">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} fill={`url(#${id})`} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Revenue (area, left axis) and bookings (bars, right axis) per month. */
export function RevenueBookingsChart({ data }: { data: TrendPoint[] }) {
  const rows = data.map((d) => ({ ...d, label: monthLabel(d.month, true) }));
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={rows} margin={{ top: 10, right: 0, bottom: 0, left: -10 }}>
          <defs>
            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#f1f5f9" />
          <XAxis dataKey="label" {...axisProps} />
          <YAxis yAxisId="money" {...axisProps} tickFormatter={shortMoney} width={60} />
          <YAxis yAxisId="count" orientation="right" {...axisProps} allowDecimals={false} width={30} />
          <Tooltip content={<ChartTooltip money={["revenue"]} />} cursor={{ fill: "#f8fafc" }} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
          <Bar yAxisId="count" dataKey="bookings" name="Bookings" fill="#0ea5e9" radius={[6, 6, 0, 0]} maxBarSize={22} />
          <Area
            yAxisId="money"
            type="monotone"
            dataKey="revenue"
            name="Revenue"
            stroke="#10b981"
            strokeWidth={2.5}
            fill="url(#revenueFill)"
            dot={{ r: 3, fill: "#10b981", strokeWidth: 0 }}
            activeDot={{ r: 5 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

/** New sign-ups per month. */
export function NewUsersChart({ data }: { data: TrendPoint[] }) {
  const rows = data.map((d) => ({ ...d, label: monthLabel(d.month) }));
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ top: 10, right: 8, bottom: 0, left: -20 }}>
          <defs>
            <linearGradient id="usersFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#f1f5f9" />
          <XAxis dataKey="label" {...axisProps} />
          <YAxis {...axisProps} allowDecimals={false} />
          <Tooltip content={<ChartTooltip />} />
          <Area type="monotone" dataKey="newUsers" name="New users" stroke="#8b5cf6" strokeWidth={2.5} fill="url(#usersFill)" dot={{ r: 3, fill: "#8b5cf6", strokeWidth: 0 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Donut with the total in the middle and a legend with percentages below. */
export function DonutChart({ rows, totalLabel }: { rows: GroupCount[]; totalLabel: string }) {
  const data = [...rows]
    .sort((a, b) => b.count - a.count)
    .map((row, i) => ({ name: humanize(row._id), value: row.count, fill: colorFor(row._id, i) }));
  const total = data.reduce((sum, row) => sum + row.value, 0);

  return (
    <div>
      <div className="relative h-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={total ? data : [{ name: "None", value: 1, fill: "#f1f5f9" }]}
              dataKey="value"
              nameKey="name"
              innerRadius="68%"
              outerRadius="95%"
              paddingAngle={total && data.filter((d) => d.value > 0).length > 1 ? 3 : 0}
              cornerRadius={6}
              stroke="none"
            />
            {total > 0 && <Tooltip content={<ChartTooltip />} />}
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <p className="text-2xl font-extrabold leading-none text-ink">{num(total)}</p>
          <p className="mt-1 text-[11px] font-medium uppercase tracking-wide text-slate-400">{totalLabel}</p>
        </div>
      </div>
      <ul className="mt-4 space-y-2">
        {data.map((row) => (
          <li key={row.name} className="flex items-center gap-2 text-sm">
            <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: row.fill }} />
            <span className="min-w-0 flex-1 truncate font-medium text-slate-600">{row.name}</span>
            <span className="font-bold text-ink">{num(row.value)}</span>
            <span className="w-10 text-right text-xs text-slate-400">{total ? Math.round((row.value / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ColoredBar(props: BarShapeProps) {
  const fill = (props.payload as { fill?: string } | undefined)?.fill ?? props.fill;
  return <Rectangle {...props} fill={fill} />;
}

/** Horizontal bars, one color per row. */
export function HorizontalBarChart({ rows, name }: { rows: { label: string; count: number }[]; name: string }) {
  const data = [...rows].sort((a, b) => b.count - a.count).map((row, i) => ({ ...row, fill: palette[i % palette.length] }));
  return (
    <div style={{ height: Math.max(160, data.length * 44 + 20) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }} barCategoryGap={10}>
          <CartesianGrid horizontal={false} stroke="#f1f5f9" />
          <XAxis type="number" {...axisProps} allowDecimals={false} />
          <YAxis type="category" dataKey="label" {...axisProps} tick={{ fill: "#475569", fontSize: 12, fontWeight: 600 }} width={110} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f8fafc" }} />
          <Bar dataKey="count" name={name} radius={[0, 8, 8, 0]} maxBarSize={26} shape={ColoredBar} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
