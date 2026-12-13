"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { ImagePlus, Pencil, Plus, Trash2 } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import type { Division, Tour } from "@/lib/types";
import { Alert, Button, Field, Input } from "@/components/ui";
import { SafeImage } from "@/components/safe-image";
import { IconButton, ListState, Modal, PageHeading, Textarea, useApiData } from "@/components/admin/admin-ui";

export function DivisionsView() {
  const divisions = useApiData<Division[]>("/division");
  const tours = useApiData<Tour[]>("/tour?limit=1000&fields=division");
  const [editing, setEditing] = useState<Division | "new" | null>(null);
  const [error, setError] = useState("");

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    tours.data?.forEach((t) => m.set(t.division, (m.get(t.division) ?? 0) + 1));
    return m;
  }, [tours.data]);

  async function remove(d: Division) {
    if (!window.confirm(`Delete "${d.name}"?`)) return;
    setError("");
    try {
      await api(`/division/${d._id}`, { method: "DELETE" });
      divisions.reload();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title="Destinations"
        subtitle="The divisions of Bangladesh that tours are grouped under."
        actions={
          <Button onClick={() => setEditing("new")} className="!py-2">
            <Plus className="size-4" /> Add destination
          </Button>
        }
      />
      {error && <Alert>{error}</Alert>}

      <ListState loading={divisions.loading} error={divisions.error} hasData={!!divisions.data} empty={divisions.data?.length === 0} emptyText="No destinations yet.">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {divisions.data?.map((d) => (
            <div key={d._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="relative aspect-[16/9] bg-slate-100">
                <SafeImage src={d.thumbnail} seed={d.slug} alt="" sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
              </div>
              <div className="flex items-start gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-extrabold text-ink">{d.name}</h3>
                  <p className="text-xs text-slate-500">
                    {tours.data ? `${counts.get(d._id) ?? 0} tours` : "…"} · /{d.slug}
                  </p>
                  {d.description && <p className="mt-2 line-clamp-2 text-sm text-slate-600">{d.description}</p>}
                </div>
                <IconButton label="Edit" onClick={() => setEditing(d)}>
                  <Pencil className="size-4" />
                </IconButton>
                <IconButton label="Delete" tone="danger" onClick={() => remove(d)}>
                  <Trash2 className="size-4" />
                </IconButton>
              </div>
            </div>
          ))}
        </div>
      </ListState>

      <Modal title={editing === "new" ? "Add destination" : "Edit destination"} open={!!editing} onClose={() => setEditing(null)}>
        {editing && (
          <DivisionForm
            key={editing === "new" ? "new" : editing._id}
            division={editing === "new" ? null : editing}
            onDone={() => {
              setEditing(null);
              divisions.reload();
            }}
          />
        )}
      </Modal>
    </div>
  );
}

function DivisionForm({ division, onDone }: { division: Division | null; onDone: () => void }) {
  const [name, setName] = useState(division?.name ?? "");
  const [description, setDescription] = useState(division?.description ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Name is required.");

    const data: Record<string, string> = { description: description.trim() };
    // Sending an unchanged name would regenerate the slug and break existing links.
    if (!division || name.trim() !== division.name) data.name = name.trim();

    const body = new FormData();
    body.append("data", JSON.stringify(data));
    if (file) body.append("file", file);

    setError("");
    setSaving(true);
    try {
      if (division) await api(`/division/${division._id}`, { method: "PATCH", body });
      else await api("/division/create", { method: "POST", body });
      onDone();
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && <Alert>{error}</Alert>}
      <Field label="Name" htmlFor="div-name">
        <Input id="div-name" value={name} onChange={(e) => setName(e.target.value)} required />
      </Field>
      <Field label="Description" htmlFor="div-desc">
        <Textarea id="div-desc" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
      </Field>
      <div>
        <p className="text-sm font-semibold text-slate-700">Cover image</p>
        <label className="relative mt-2 grid aspect-[16/9] cursor-pointer place-items-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 text-slate-500 transition hover:border-emerald-500 hover:text-emerald-700">
          {preview ? (
            <Image src={preview} alt="" fill unoptimized className="object-cover" />
          ) : division?.thumbnail ? (
            <SafeImage src={division.thumbnail} seed={division.slug} alt="" sizes="480px" className="object-cover" />
          ) : (
            <span className="flex flex-col items-center gap-1 text-sm font-semibold">
              <ImagePlus className="size-6" /> Choose an image
            </span>
          )}
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        {(preview || division?.thumbnail) && <p className="mt-1 text-xs text-slate-500">Click the image to replace it.</p>}
      </div>
      <div className="flex justify-end border-t border-slate-100 pt-4">
        <Button type="submit" loading={saving}>
          {division ? "Save changes" : "Create destination"}
        </Button>
      </div>
    </form>
  );
}
