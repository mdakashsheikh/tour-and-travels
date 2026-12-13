"use client";

import { useMemo, useState } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import type { Tour, TourType } from "@/lib/types";
import { Alert, Button, Input } from "@/components/ui";
import { IconButton, ListState, PageHeading, Panel, Table, Td, useApiData } from "@/components/admin/admin-ui";

export function TourTypesView() {
  const types = useApiData<TourType[]>("/tour/tour-types");
  // Only the tourType field is needed to count tours per type.
  const tours = useApiData<Tour[]>("/tour?limit=1000&fields=tourType");
  const [name, setName] = useState("");
  const [adding, setAdding] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [error, setError] = useState("");

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    tours.data?.forEach((t) => m.set(t.tourType, (m.get(t.tourType) ?? 0) + 1));
    return m;
  }, [tours.data]);

  async function run(action: () => Promise<unknown>) {
    setError("");
    try {
      await action();
      types.reload();
      return true;
    } catch (err) {
      setError(errorMessage(err));
      return false;
    }
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setAdding(true);
    if (await run(() => api("/tour/create-tour-type", { method: "POST", body: { name: name.trim() } }))) setName("");
    setAdding(false);
  }

  async function saveEdit(id: string) {
    if (!editName.trim()) return;
    if (await run(() => api(`/tour/tour-type/${id}`, { method: "PATCH", body: { name: editName.trim() } }))) setEditId(null);
  }

  async function remove(t: TourType) {
    if (!window.confirm(`Delete tour type "${t.name}"?`)) return;
    await run(() => api(`/tour/tour-type/${t._id}`, { method: "DELETE" }));
  }

  return (
    <div className="space-y-6">
      <PageHeading title="Tour types" subtitle="Categories like Adventure, Beach or Cultural that tours belong to." />
      {error && <Alert>{error}</Alert>}

      <Panel>
        <form onSubmit={add} className="flex flex-wrap gap-2 border-b border-slate-100 p-4">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="New tour type name" aria-label="New tour type name" className="!py-2 sm:max-w-xs" />
          <Button type="submit" loading={adding} className="!py-2">
            <Plus className="size-4" /> Add type
          </Button>
        </form>

        <ListState loading={types.loading} error={types.error} hasData={!!types.data} empty={types.data?.length === 0} emptyText="No tour types yet.">
          <Table head={["Name", "Tours", ""]}>
            {types.data?.map((t) => (
              <tr key={t._id}>
                <Td>
                  {editId === t._id ? (
                    <Input
                      autoFocus
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEdit(t._id);
                        if (e.key === "Escape") setEditId(null);
                      }}
                      aria-label="Tour type name"
                      className="!py-1.5"
                    />
                  ) : (
                    <span className="font-semibold text-slate-900">{t.name}</span>
                  )}
                </Td>
                <Td>{tours.data ? counts.get(t._id) ?? 0 : "…"}</Td>
                <Td>
                  <div className="flex justify-end gap-1">
                    {editId === t._id ? (
                      <>
                        <IconButton label="Save" onClick={() => saveEdit(t._id)}>
                          <Check className="size-4" />
                        </IconButton>
                        <IconButton label="Cancel" onClick={() => setEditId(null)}>
                          <X className="size-4" />
                        </IconButton>
                      </>
                    ) : (
                      <>
                        <IconButton
                          label="Rename"
                          onClick={() => {
                            setEditId(t._id);
                            setEditName(t.name);
                          }}
                        >
                          <Pencil className="size-4" />
                        </IconButton>
                        <IconButton label="Delete" tone="danger" onClick={() => remove(t)}>
                          <Trash2 className="size-4" />
                        </IconButton>
                      </>
                    )}
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
        </ListState>
      </Panel>
    </div>
  );
}
