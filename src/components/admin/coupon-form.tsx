"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, TicketPercent } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function dateInput(offsetDays: number) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

export function CouponForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<"PERCENTAGE" | "FIXED">("PERCENTAGE");
  const [value, setValue] = useState("10");
  const [minOrder, setMinOrder] = useState("");
  const [maxDiscount, setMaxDiscount] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [startsAt, setStartsAt] = useState(dateInput(0));
  const [expiresAt, setExpiresAt] = useState(dateInput(30));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    const toPaise = (input: string) =>
      input.trim() ? Math.round(Number(input) * 100) : 0;
    const toNullablePaise = (input: string) =>
      input.trim() ? Math.round(Number(input) * 100) : null;
    const toNullableInt = (input: string) =>
      input.trim() ? Math.round(Number(input)) : null;

    const payload = {
      code: code.trim(),
      description: description.trim(),
      type,
      value: type === "PERCENTAGE" ? Math.round(Number(value)) : toPaise(value),
      minOrderValue: toPaise(minOrder),
      maxDiscount: type === "PERCENTAGE" ? toNullablePaise(maxDiscount) : null,
      usageLimit: toNullableInt(usageLimit),
      startsAt: new Date(`${startsAt}T00:00:00`).toISOString(),
      expiresAt: new Date(`${expiresAt}T23:59:59`).toISOString(),
      isActive: true,
    };

    try {
      const response = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Could not create this coupon.");
        setSaving(false);
        return;
      }

      toast.success(`Coupon ${data.code} created`);
      setCode("");
      setDescription("");
      setValue("10");
      setMinOrder("");
      setMaxDiscount("");
      setUsageLimit("");
      setSaving(false);
      setOpen(false);
      router.refresh();
    } catch {
      setError("We couldn't reach the server. Please try again.");
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <Button className="h-9 w-full gap-1.5 text-xs" onClick={() => setOpen(true)}>
        <Plus className="size-3.5" />
        New coupon
      </Button>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-2.5 rounded-xl border border-border bg-white p-4">
      <div className="flex items-center gap-1.5">
        <TicketPercent className="size-3.5 text-primary" />
        <h2 className="font-heading text-sm font-semibold text-ink">New coupon</h2>
      </div>
      <Field label="Code" htmlFor="coupon-code">
        <Input
          id="coupon-code"
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          placeholder="FESTIVE15"
          required
          minLength={3}
          className="font-mono text-xs uppercase"
        />
      </Field>
      <Field label="Description" htmlFor="coupon-description">
        <Input
          id="coupon-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="15% off festive edit"
        />
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Type" htmlFor="coupon-type">
          <select
            id="coupon-type"
            value={type}
            onChange={(event) => setType(event.target.value as "PERCENTAGE" | "FIXED")}
            className="h-9 w-full rounded-lg border border-border bg-white px-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="PERCENTAGE">Percentage</option>
            <option value="FIXED">Fixed amount</option>
          </select>
        </Field>
        <Field label={type === "PERCENTAGE" ? "Value (%)" : "Value (₹)"} htmlFor="coupon-value">
          <Input
            id="coupon-value"
            type="number"
            min={1}
            step="1"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            required
          />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Min order (₹)" htmlFor="coupon-min">
          <Input
            id="coupon-min"
            type="number"
            min={0}
            value={minOrder}
            onChange={(event) => setMinOrder(event.target.value)}
            placeholder="0"
          />
        </Field>
        <Field
          label={type === "PERCENTAGE" ? "Max discount (₹)" : "Max discount"}
          htmlFor="coupon-max"
        >
          <Input
            id="coupon-max"
            type="number"
            min={0}
            value={maxDiscount}
            onChange={(event) => setMaxDiscount(event.target.value)}
            placeholder="No cap"
            disabled={type === "FIXED"}
          />
        </Field>
      </div>
      <Field label="Usage limit" htmlFor="coupon-limit">
        <Input
          id="coupon-limit"
          type="number"
          min={1}
          value={usageLimit}
          onChange={(event) => setUsageLimit(event.target.value)}
          placeholder="Unlimited"
        />
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Starts" htmlFor="coupon-start">
          <Input
            id="coupon-start"
            type="date"
            value={startsAt}
            onChange={(event) => setStartsAt(event.target.value)}
            required
          />
        </Field>
        <Field label="Expires" htmlFor="coupon-expiry">
          <Input
            id="coupon-expiry"
            type="date"
            value={expiresAt}
            onChange={(event) => setExpiresAt(event.target.value)}
            required
          />
        </Field>
      </div>
      {error ? (
        <p className="rounded-md border border-destructive/20 bg-destructive/5 px-2.5 py-2 text-[0.65rem] text-destructive">
          {error}
        </p>
      ) : null}
      <div className="flex gap-2">
        <Button type="submit" className="h-8 flex-1 text-xs" disabled={saving}>
          {saving ? <Loader2 className="size-3.5 animate-spin" /> : null}
          Create coupon
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-8 text-xs"
          onClick={() => setOpen(false)}
          disabled={saving}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <Label htmlFor={htmlFor} className="text-[0.65rem]">
        {label}
      </Label>
      {children}
    </div>
  );
}
