"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, ExternalLink, ImagePlus, Pencil, Plus, Trash2, Undo2 } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { Division, Tour, TourType } from "@/lib/types";
import { Alert, Button, Field, Input, Select } from "@/components/ui";
import { SafeImage } from "@/components/safe-image";
import {
  FilterSelect,
  IconButton,
  ListState,
  Modal,
  PageHeading,
  Pagination,
  Panel,
  queryString,
  SearchBox,
  Table,
  Td,
  Textarea,
  Toolbar,
  useApiData,
} from "@/components/admin/admin-ui";

const PAGE_SIZE = 10;

/** Details customers need before booking. The form requires them; older tours may still lack some. */
function missingDetails(t: Tour) {
  const missing: string[] = [];
  if (!t.startDate || !t.endDate) missing.push("dates");
  if (!t.departureLocation?.trim()) missing.push("departure");
  if (!t.included?.length && !t.amenities?.length) missing.push("facilities");
  return missing;
}

export function ToursView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [division, setDivision] = useState("");
  const [tourType, setTourType] = useState("");
  const [editing, setEditing] = useState<Tour | "new" | null>(null);
  const [actionError, setActionError] = useState("");

  // "Add tour" on the overview links here with ?new=1.
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const wantsNew = params.get("new") === "1";
  const formTarget = editing ?? (wantsNew ? "new" : null);

  const tours = useApiData<Tour[]>(
    `/tour${queryString({ page, limit: PAGE_SIZE, searchTerm: search, division, tourType })}`,
  );
  const divisions = useApiData<Division[]>("/division");
  const types = useApiData<TourType[]>("/tour/tour-types");

  const divisionName = useMemo(() => new Map(divisions.data?.map((d) => [d._id, d.name])), [divisions.data]);
  const typeName = useMemo(() => new Map(types.data?.map((t) => [t._id, t.name])), [types.data]);

  function closeForm() {
    setEditing(null);
    if (wantsNew) router.replace(pathname);
  }

  async function remove(tour: Tour) {
    if (!window.confirm(`Delete "${tour.title}"? This cannot be undone.`)) return;
    setActionError("");
    try {
      await api(`/tour/${tour._id}`, { method: "DELETE" });
      tours.reload();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  const resetPage = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeading
        title="Tours"
        subtitle="Create, edit and remove the tours shown on the website."
        actions={
          <Button onClick={() => setEditing("new")} className="!py-2">
            <Plus className="size-4" /> Add tour
          </Button>
        }
      />

      {actionError && <Alert>{actionError}</Alert>}

      <Panel>
        <Toolbar>
          <SearchBox value={search} onChange={resetPage(setSearch)} placeholder="Search title, location…" />
          <FilterSelect
            label="All destinations"
            value={division}
            onChange={resetPage(setDivision)}
            options={(divisions.data ?? []).map((d) => ({ value: d._id, label: d.name }))}
          />
          <FilterSelect
            label="All tour types"
            value={tourType}
            onChange={resetPage(setTourType)}
            options={(types.data ?? []).map((t) => ({ value: t._id, label: t.name }))}
          />
        </Toolbar>

        <ListState
          loading={tours.loading}
          error={tours.error}
          hasData={!!tours.data}
          empty={tours.data?.length === 0}
          emptyText={search || division || tourType ? "No tours match these filters." : "No tours yet. Add your first one."}
        >
          <Table head={["Tour", "Destination", "Type", "Price from", "Dates", "Guests", ""]}>
            {tours.data?.map((t) => (
              <tr key={t._id} className="hover:bg-slate-50/60">
                <Td>
                  <div className="flex items-center gap-3">
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      <SafeImage src={t.images?.[0]} seed={t.slug} alt="" sizes="48px" className="object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="max-w-64 truncate font-semibold text-slate-900">{t.title}</p>
                      <p className="max-w-64 truncate text-xs text-slate-500">{t.location || "No location"}</p>
                      {missingDetails(t).length > 0 && (
                        <p
                          className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20"
                          title="Edit this tour to add the missing details"
                        >
                          <AlertTriangle className="size-3" /> Missing {missingDetails(t).join(", ")}
                        </p>
                      )}
                    </div>
                  </div>
                </Td>
                <Td>{divisionName.get(t.division) ?? "—"}</Td>
                <Td>{typeName.get(t.tourType) ?? "—"}</Td>
                <Td className="font-semibold">{t.costFrom ? formatPrice(t.costFrom) : "—"}</Td>
                <Td className="whitespace-nowrap text-xs">
                  {t.startDate ? formatDate(t.startDate) : "—"}
                  {t.endDate && <span className="block text-slate-500">to {formatDate(t.endDate)}</span>}
                </Td>
                <Td>{t.maxGuest ?? "—"}</Td>
                <Td>
                  <div className="flex justify-end gap-1">
                    <Link
                      href={`/tours/${t.slug}`}
                      target="_blank"
                      aria-label="View on website"
                      title="View on website"
                      className="grid size-8 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
                    >
                      <ExternalLink className="size-4" />
                    </Link>
                    <IconButton label="Edit" onClick={() => setEditing(t)}>
                      <Pencil className="size-4" />
                    </IconButton>
                    <IconButton label="Delete" tone="danger" onClick={() => remove(t)}>
                      <Trash2 className="size-4" />
                    </IconButton>
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
          <Pagination meta={tours.meta} page={page} onPage={setPage} />
        </ListState>
      </Panel>

      <Modal title={formTarget === "new" ? "Add tour" : "Edit tour"} open={!!formTarget} onClose={closeForm} wide>
        {formTarget && (
          <TourForm
            key={formTarget === "new" ? "new" : formTarget._id}
            tour={formTarget === "new" ? null : formTarget}
            divisions={divisions.data ?? []}
            types={types.data ?? []}
            onDone={() => {
              closeForm();
              tours.reload();
            }}
          />
        )}
      </Modal>
    </div>
  );
}

// ---------- Form ----------

const listFields = [
  { key: "included", label: "Included *", hint: "One item per line, e.g. Hotel stay. Fill this or Amenities." },
  { key: "excluded", label: "Not included", hint: "One item per line" },
  { key: "amenities", label: "Amenities *", hint: "One item per line, e.g. AC bus, Wi-Fi. Fill this or Included." },
  { key: "tourPlan", label: "Tour plan", hint: "One step per line, e.g. Day 1: Arrive in Sylhet" },
] as const;

type ListKey = (typeof listFields)[number]["key"];

function toDateInput(value?: string) {
  return value ? value.slice(0, 10) : "";
}

function TourForm({
  tour,
  divisions,
  types,
  onDone,
}: {
  tour: Tour | null;
  divisions: Division[];
  types: TourType[];
  onDone: () => void;
}) {
  const [form, setForm] = useState({
    title: tour?.title ?? "",
    description: tour?.description ?? "",
    location: tour?.location ?? "",
    division: tour?.division ?? "",
    tourType: tour?.tourType ?? "",
    costFrom: tour?.costFrom?.toString() ?? "",
    maxGuest: tour?.maxGuest?.toString() ?? "",
    minAge: tour?.minAge?.toString() ?? "",
    startDate: toDateInput(tour?.startDate),
    endDate: toDateInput(tour?.endDate),
    departureLocation: tour?.departureLocation ?? "",
    arrivalLocation: tour?.arrivalLocation ?? "",
  });
  const [lists, setLists] = useState<Record<ListKey, string>>({
    included: (tour?.included ?? []).join("\n"),
    excluded: (tour?.excluded ?? []).join("\n"),
    amenities: (tour?.amenities ?? []).join("\n"),
    tourPlan: (tour?.tourPlan ?? []).join("\n"),
  });
  const [files, setFiles] = useState<File[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Object URLs for previews; revoked when files change or the form closes.
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const title = form.title.trim();
    if (!title) return setError("Title is required.");
    if (!form.division) return setError("Choose a destination.");
    if (!form.tourType) return setError("Choose a tour type.");
    if (!form.startDate || !form.endDate) return setError("Add the start and end dates.");
    if (form.endDate < form.startDate) return setError("End date must be after the start date.");
    if (!form.departureLocation.trim()) return setError("Add where the tour departs from.");
    const hasLine = (text: string) => text.split("\n").some((line) => line.trim());
    if (!hasLine(lists.included) && !hasLine(lists.amenities)) return setError("Add at least one item under Included or Amenities.");

    const numbers: Record<string, number> = {};
    for (const key of ["costFrom", "maxGuest", "minAge"] as const) {
      if (form[key] === "") continue;
      const n = Number(form[key]);
      if (!Number.isFinite(n) || n < 0) return setError("Price, guests and age must be positive numbers.");
      numbers[key] = n;
    }

    const data: Record<string, unknown> = {
      title,
      description: form.description.trim(),
      location: form.location.trim(),
      division: form.division,
      tourType: form.tourType,
      departureLocation: form.departureLocation.trim(),
      arrivalLocation: form.arrivalLocation.trim(),
      ...numbers,
    };
    data.startDate = form.startDate;
    data.endDate = form.endDate;
    for (const { key } of listFields) {
      data[key] = lists[key].split("\n").map((s) => s.trim()).filter(Boolean);
    }
    if (tour && removed.length) data.deleteImages = removed;

    // The backend reads JSON fields from "data" and images from "files".
    const body = new FormData();
    body.append("data", JSON.stringify(data));
    files.forEach((f) => body.append("files", f));

    setError("");
    setSaving(true);
    try {
      if (tour) await api(`/tour/${tour._id}`, { method: "PATCH", body });
      else await api("/tour/create", { method: "POST", body });
      onDone();
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {error && <Alert>{error}</Alert>}

      <Field label="Title" htmlFor="title">
        <Input id="title" value={form.title} onChange={set("title")} required />
      </Field>
      <Field label="Description" htmlFor="description">
        <Textarea id="description" rows={4} value={form.description} onChange={set("description")} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Destination" htmlFor="division">
          <Select id="division" value={form.division} onChange={set("division")} required>
            <option value="">Choose…</option>
            {divisions.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Tour type" htmlFor="tourType">
          <Select id="tourType" value={form.tourType} onChange={set("tourType")} required>
            <option value="">Choose…</option>
            {types.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Location" htmlFor="location">
          <Input id="location" value={form.location} onChange={set("location")} />
        </Field>
        <Field label="Price from (৳ per guest)" htmlFor="costFrom">
          <Input id="costFrom" type="number" min={0} value={form.costFrom} onChange={set("costFrom")} />
        </Field>
        <Field label="Start date *" htmlFor="startDate">
          <Input id="startDate" type="date" value={form.startDate} onChange={set("startDate")} required />
        </Field>
        <Field label="End date *" htmlFor="endDate">
          <Input id="endDate" type="date" value={form.endDate} min={form.startDate || undefined} onChange={set("endDate")} required />
        </Field>
        <Field label="Departure from *" htmlFor="departureLocation" hint="e.g. Dhaka, Sayedabad bus stand">
          <Input id="departureLocation" value={form.departureLocation} onChange={set("departureLocation")} required />
        </Field>
        <Field label="Arrival at" htmlFor="arrivalLocation">
          <Input id="arrivalLocation" value={form.arrivalLocation} onChange={set("arrivalLocation")} />
        </Field>
        <Field label="Max guests" htmlFor="maxGuest">
          <Input id="maxGuest" type="number" min={1} value={form.maxGuest} onChange={set("maxGuest")} />
        </Field>
        <Field label="Minimum age" htmlFor="minAge">
          <Input id="minAge" type="number" min={0} value={form.minAge} onChange={set("minAge")} />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {listFields.map(({ key, label, hint }) => (
          <Field key={key} label={label} htmlFor={key} hint={hint}>
            <Textarea id={key} rows={4} value={lists[key]} onChange={(e) => setLists((l) => ({ ...l, [key]: e.target.value }))} />
          </Field>
        ))}
      </div>

      <div>
        <p className="text-sm font-semibold text-slate-700">Images</p>
        <div className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {tour?.images?.map((url) => {
            const isRemoved = removed.includes(url);
            return (
              <div key={url} className="relative aspect-square overflow-hidden rounded-xl bg-slate-100">
                <SafeImage src={url} seed={url} alt="" sizes="120px" className={`object-cover ${isRemoved ? "opacity-30 grayscale" : ""}`} />
                <button
                  type="button"
                  onClick={() => setRemoved((r) => (isRemoved ? r.filter((u) => u !== url) : [...r, url]))}
                  className={`absolute right-1 top-1 grid size-7 place-items-center rounded-full shadow ${isRemoved ? "bg-white text-slate-700" : "bg-rose-600 text-white"}`}
                  aria-label={isRemoved ? "Keep image" : "Remove image"}
                  title={isRemoved ? "Keep image" : "Remove image"}
                >
                  {isRemoved ? <Undo2 className="size-3.5" /> : <Trash2 className="size-3.5" />}
                </button>
              </div>
            );
          })}
          {previews.map((src, i) => (
            <div key={src} className="relative aspect-square overflow-hidden rounded-xl ring-2 ring-emerald-500">
              <Image src={src} alt="" fill unoptimized className="object-cover" />
              <button
                type="button"
                onClick={() => setFiles((f) => f.filter((_, j) => j !== i))}
                className="absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-rose-600 text-white shadow"
                aria-label="Remove new image"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}
          <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-slate-300 text-slate-500 transition hover:border-emerald-500 hover:text-emerald-700">
            <span className="flex flex-col items-center gap-1 text-xs font-semibold">
              <ImagePlus className="size-5" /> Add
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(e) => {
                const picked = Array.from(e.target.files ?? []);
                setFiles((f) => [...f, ...picked]);
                e.target.value = "";
              }}
            />
          </label>
        </div>
        <p className="mt-2 text-xs text-slate-500">New images are uploaded when you save. Keep the total under 4 MB per save.</p>
      </div>

      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Button type="submit" loading={saving}>
          {tour ? "Save changes" : "Create tour"}
        </Button>
      </div>
    </form>
  );
}
