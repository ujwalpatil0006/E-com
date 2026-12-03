"use client";

import { useState } from "react";
import { Loader2, MapPin, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export type AccountAddress = {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

type FormState = {
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

const emptyForm: FormState = {
  label: "Home",
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  isDefault: false,
};

function sortAddresses(addresses: AccountAddress[]) {
  return [...addresses].sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
}

export function AddressBook({ initialAddresses }: { initialAddresses: AccountAddress[] }) {
  const [addresses, setAddresses] = useState(sortAddresses(initialAddresses));
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  function startNew() {
    setEditingId(null);
    setForm({ ...emptyForm, isDefault: addresses.length === 0 });
    setError(null);
    setOpen(true);
  }

  function startEdit(address: AccountAddress) {
    setEditingId(address.id);
    setForm({
      label: address.label,
      fullName: address.fullName,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2 ?? "",
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
      isDefault: address.isDefault,
    });
    setError(null);
    setOpen(true);
  }

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save() {
    setSaving(true);
    setError(null);

    const payload = {
      ...form,
      line2: form.line2.trim() || undefined,
    };

    try {
      const response = await fetch(
        editingId ? `/api/addresses/${editingId}` : "/api/addresses",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Could not save this address.");
        setSaving(false);
        return;
      }

      const address = data.address as AccountAddress;
      setAddresses((current) => {
        const next = editingId
          ? current.map((entry) => (entry.id === address.id ? address : entry))
          : [...current, address];
        return sortAddresses(
          address.isDefault ? next.map((entry) => ({ ...entry, isDefault: entry.id === address.id })) : next,
        );
      });
      toast.success(editingId ? "Address updated" : "Address added");
      setOpen(false);
      setSaving(false);
    } catch {
      setError("We couldn't reach the server. Please try again.");
      setSaving(false);
    }
  }

  async function setDefault(address: AccountAddress) {
    if (address.isDefault) return;
    setBusyId(address.id);
    try {
      const response = await fetch(`/api/addresses/${address.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDefault: true }),
      });
      if (!response.ok) throw new Error();
      setAddresses((current) =>
        sortAddresses(
          current.map((entry) => ({ ...entry, isDefault: entry.id === address.id })),
        ),
      );
      toast.success("Default address updated");
    } catch {
      toast.error("Could not update the default address.");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(address: AccountAddress) {
    setBusyId(address.id);
    try {
      const response = await fetch(`/api/addresses/${address.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error();
      const remaining = addresses.filter((entry) => entry.id !== address.id);
      setAddresses(
        address.isDefault && remaining.length
          ? sortAddresses(
              remaining.map((entry, index) => ({ ...entry, isDefault: index === 0 })),
            )
          : remaining,
      );
      toast.success("Address removed");
      setConfirmDeleteId(null);
    } catch {
      toast.error("Could not remove this address.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-ink">
            Addresses
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Save delivery locations for a faster checkout.
          </p>
        </div>
        <Button className="h-9 gap-1.5 px-4 text-xs" onClick={startNew}>
          <Plus className="size-3.5" />
          Add address
        </Button>
      </div>

      {addresses.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {addresses.map((address) => (
            <article
              key={address.id}
              className={cn(
                "rounded-xl border bg-white p-5",
                address.isDefault ? "border-primary/40" : "border-border",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[0.62rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  {address.label}
                </span>
                {address.isDefault ? (
                  <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[0.55rem] font-semibold text-primary">
                    <Star className="size-2.5 fill-primary" />
                    Default
                  </span>
                ) : null}
              </div>
              <p className="mt-2 text-sm font-medium text-ink">{address.fullName}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {address.line1}
                {address.line2 ? `, ${address.line2}` : ""},<br />
                {address.city}, {address.state} {address.postalCode}
                <br />
                {address.country} · {address.phone}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-1 border-t border-border pt-3">
                <button
                  type="button"
                  onClick={() => startEdit(address)}
                  className="flex items-center gap-1 rounded px-1.5 py-1 text-[0.65rem] font-medium text-muted-foreground hover:bg-muted hover:text-ink"
                >
                  <Pencil className="size-3" />
                  Edit
                </button>
                {!address.isDefault ? (
                  <button
                    type="button"
                    onClick={() => setDefault(address)}
                    disabled={busyId === address.id}
                    className="flex items-center gap-1 rounded px-1.5 py-1 text-[0.65rem] font-medium text-muted-foreground hover:bg-muted hover:text-ink"
                  >
                    {busyId === address.id ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : (
                      <Star className="size-3" />
                    )}
                    Make default
                  </button>
                ) : null}
                <div className="ml-auto">
                  {confirmDeleteId === address.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => remove(address)}
                        disabled={busyId === address.id}
                        className="rounded px-1.5 py-1 text-[0.65rem] font-semibold text-destructive hover:bg-destructive/10"
                      >
                        {busyId === address.id ? "Removing…" : "Confirm"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded px-1.5 py-1 text-[0.65rem] text-muted-foreground hover:bg-muted"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(address.id)}
                      className="flex items-center gap-1 rounded px-1.5 py-1 text-[0.65rem] font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-3" />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-muted">
            <MapPin className="size-6 text-muted-foreground" />
          </span>
          <h2 className="mt-4 font-heading text-lg font-semibold text-ink">No saved addresses</h2>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            Add one now and checkout will be quicker next time.
          </p>
          <Button className="mt-4 h-9 px-4 text-xs" onClick={startNew}>
            Add your first address
          </Button>
        </div>
      )}

      {open ? (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm">
          <div className="my-8 w-full max-w-lg rounded-xl border border-border bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-heading text-lg font-semibold text-ink">
                  {editingId ? "Edit address" : "New address"}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  We deliver across India in 4–6 days.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-muted-foreground hover:text-ink"
                aria-label="Close"
              >
                <X className="size-4" />
              </button>
            </div>

            <form
              className="mt-4 grid gap-3 sm:grid-cols-2"
              onSubmit={(event) => {
                event.preventDefault();
                save();
              }}
            >
              <AddressField
                id="addr-fullName"
                label="Full name"
                value={form.fullName}
                onChange={(value) => update("fullName", value)}
                required
              />
              <AddressField
                id="addr-phone"
                label="Mobile number"
                value={form.phone}
                onChange={(value) => update("phone", value)}
                pattern="[6-9][0-9]{9}"
                required
              />
              <div className="sm:col-span-2">
                <AddressField
                  id="addr-line1"
                  label="Address"
                  value={form.line1}
                  onChange={(value) => update("line1", value)}
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <AddressField
                  id="addr-line2"
                  label="Landmark (optional)"
                  value={form.line2}
                  onChange={(value) => update("line2", value)}
                />
              </div>
              <AddressField
                id="addr-city"
                label="City"
                value={form.city}
                onChange={(value) => update("city", value)}
                required
              />
              <AddressField
                id="addr-state"
                label="State"
                value={form.state}
                onChange={(value) => update("state", value)}
                required
              />
              <AddressField
                id="addr-postal"
                label="PIN code"
                value={form.postalCode}
                onChange={(value) => update("postalCode", value)}
                pattern="[0-9]{6}"
                required
              />
              <AddressField
                id="addr-label"
                label="Save as"
                value={form.label}
                onChange={(value) => update("label", value)}
              />
              <label className="flex items-center gap-2 text-xs text-muted-foreground sm:col-span-2">
                <input
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={(event) => update("isDefault", event.target.checked)}
                  className="size-3.5 accent-[var(--primary)]"
                />
                Make this my default delivery address
              </label>

              {error ? (
                <p className="rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive sm:col-span-2">
                  {error}
                </p>
              ) : null}

              <div className="mt-1 flex gap-2 sm:col-span-2">
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 flex-1 text-xs"
                  onClick={() => setOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button type="submit" className="h-9 flex-1 text-xs" disabled={saving}>
                  {saving ? <Loader2 className="size-3.5 animate-spin" /> : null}
                  {editingId ? "Save changes" : "Add address"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function AddressField({
  id,
  label,
  value,
  onChange,
  required,
  pattern,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  pattern?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs">
        {label}
      </Label>
      <Input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        pattern={pattern}
        className="h-9 text-sm"
      />
    </div>
  );
}
