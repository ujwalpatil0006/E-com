"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Banknote,
  Check,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";
import { useCartStore } from "@/stores/cart-store";

type AddressDTO = {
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

type PreviewLine = {
  variantId: string;
  productId: string;
  productName: string;
  variantLabel: string | null;
  image: string | null;
  unitPrice: number;
  quantity: number;
  total: number;
};

type PreviewTotals = {
  lines: PreviewLine[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  couponCode: string | null;
  freeShippingRemaining: number;
};

type NewAddress = {
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

type MockPayment = {
  orderNumber: string;
  amount: number;
};

type RazorpayResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string; contact?: string };
  theme: { color: string };
  handler: (response: RazorpayResponse) => void;
  modal: { ondismiss: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

const emptyAddress: NewAddress = {
  label: "Home",
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

const phoneRegex = /^[6-9]\d{9}$/;
const pinRegex = /^\d{6}$/;

export function CheckoutForm({
  addresses,
  customerName,
  customerEmail,
  initialCoupon,
}: {
  addresses: AddressDTO[];
  customerName: string;
  customerEmail: string;
  initialCoupon?: string;
}) {
  const router = useRouter();
  const hydrated = useHydrated();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clear);

  const defaultAddressId =
    addresses.find((address) => address.isDefault)?.id ??
    addresses[0]?.id ??
    "new";

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddressId);
  const [newAddress, setNewAddress] = useState<NewAddress>({
    ...emptyAddress,
    fullName: customerName,
  });
  const [paymentMethod, setPaymentMethod] = useState<"RAZORPAY" | "COD">("RAZORPAY");
  const [couponInput, setCouponInput] = useState(initialCoupon ?? "");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(
    initialCoupon ? initialCoupon.trim().toUpperCase() : null,
  );
  const [couponError, setCouponError] = useState<string | null>(null);
  const [preview, setPreview] = useState<PreviewTotals | null>(null);
  const [loadedPreviewKey, setLoadedPreviewKey] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [paying, setPaying] = useState(false);
  const [mockPayment, setMockPayment] = useState<MockPayment | null>(null);

  const itemsKey = useMemo(
    () =>
      items
        .map((item) => `${item.variantId}:${item.quantity}`)
        .sort()
        .join("|"),
    [items],
  );

  const previewCacheKey = `${itemsKey}|${appliedCoupon ?? ""}`;
  const previewLoading =
    Boolean(hydrated && items.length) && loadedPreviewKey !== previewCacheKey;

  useEffect(() => {
    if (!hydrated || !items.length) {
      return;
    }

    const controller = new AbortController();
    const requestKey = `${itemsKey}|${appliedCoupon ?? ""}`;

    fetch("/api/checkout/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
        })),
        couponCode: appliedCoupon ?? undefined,
      }),
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error ?? "Could not price your bag.");
        }
        return data as PreviewTotals;
      })
      .then((data) => {
        setPreview(data);
        setLoadedPreviewKey(requestKey);
        setPreviewError(null);
      })
      .catch((error: Error) => {
        if (error.name === "AbortError") return;
        setLoadedPreviewKey(requestKey);
        setPreviewError(error.message);
        if (appliedCoupon) {
          setCouponError(error.message);
          setAppliedCoupon(null);
        }
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, itemsKey, appliedCoupon]);

  const summaryLines = preview?.lines ?? [];
  const localSubtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px]">
          <div className="h-[420px] animate-pulse rounded-xl bg-muted" />
          <div className="h-80 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-muted">
          <ShoppingBag className="size-7 text-muted-foreground" />
        </span>
        <h1 className="mt-5 font-heading text-2xl font-semibold text-ink">Your bag is empty</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Add a few pieces before heading to checkout.
        </p>
        <Button
          className="mt-5 h-10 px-5"
          render={
            <Link href="/shop">
              Continue shopping
              <ArrowRight className="size-4" />
            </Link>
          }
        />
      </div>
    );
  }

  function updateAddress<K extends keyof NewAddress>(key: K, value: NewAddress[K]) {
    setNewAddress((current) => ({ ...current, [key]: value }));
  }

  function validateAddress() {
    if (selectedAddressId !== "new") return true;

    if (newAddress.fullName.trim().length < 2) {
      setFormError("Enter the recipient's full name.");
      return false;
    }
    if (!phoneRegex.test(newAddress.phone.trim())) {
      setFormError("Enter a valid 10-digit mobile number.");
      return false;
    }
    if (newAddress.line1.trim().length < 4) {
      setFormError("Enter your street address.");
      return false;
    }
    if (newAddress.city.trim().length < 2 || newAddress.state.trim().length < 2) {
      setFormError("Enter your city and state.");
      return false;
    }
    if (!pinRegex.test(newAddress.postalCode.trim())) {
      setFormError("Enter a valid 6-digit PIN code.");
      return false;
    }
    return true;
  }

  function goToPayment() {
    setFormError(null);
    if (!validateAddress()) return;
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setAppliedCoupon(null);
      setCouponError(null);
      return;
    }
    setCouponError(null);
    setAppliedCoupon(code);
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError(null);
  }

  function finalize(orderNumber: string) {
    clearCart();
    toast.success("Order confirmed");
    router.push(`/checkout/success?order=${encodeURIComponent(orderNumber)}`);
  }

  async function verifyPayment(
    orderNumber: string,
    razorpay?: { paymentId: string; signature: string },
  ) {
    const response = await fetch("/api/checkout/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderNumber,
        razorpayPaymentId: razorpay?.paymentId,
        razorpaySignature: razorpay?.signature,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error ?? "Payment verification failed.");
    }

    finalize(orderNumber);
  }

  function loadRazorpayCheckout() {
    return new Promise<boolean>((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  async function openRazorpay({
    orderNumber,
    providerOrderId,
    keyId,
    amount,
  }: {
    orderNumber: string;
    providerOrderId: string | null;
    keyId: string | null;
    amount: number;
  }) {
    if (!providerOrderId || !keyId) {
      setFormError("Payment could not be initialised. Please try again.");
      setSubmitting(false);
      return;
    }

    const loaded = await loadRazorpayCheckout();
    if (!loaded || !window.Razorpay) {
      setFormError("Could not load the payment window. Check your connection and try again.");
      setSubmitting(false);
      return;
    }

    const selectedAddress = addresses.find((address) => address.id === selectedAddressId);
    const contact =
      selectedAddress?.phone ?? (selectedAddressId === "new" ? newAddress.phone : undefined);

    const checkout = new window.Razorpay({
      key: keyId,
      amount,
      currency: "INR",
      name: "VELORA",
      description: `Order ${orderNumber}`,
      order_id: providerOrderId,
      prefill: { name: customerName, email: customerEmail, contact },
      theme: { color: "#6658f5" },
      handler: (response) => {
        setPaying(true);
        verifyPayment(orderNumber, {
          paymentId: response.razorpay_payment_id,
          signature: response.razorpay_signature,
        })
          .catch((error: Error) => {
            setFormError(error.message);
            setPaying(false);
          });
      },
      modal: {
        ondismiss: () => {
          setFormError("Payment was cancelled. Your order is held for a short while.");
          setSubmitting(false);
        },
      },
    });

    setSubmitting(false);
    checkout.open();
  }

  async function placeOrder() {
    setFormError(null);
    if (!validateAddress()) {
      setStep(1);
      return;
    }

    setSubmitting(true);

    const payload = {
      items: items.map((item) => ({
        variantId: item.variantId,
        quantity: item.quantity,
      })),
      couponCode: appliedCoupon ?? undefined,
      paymentMethod,
      ...(selectedAddressId === "new"
        ? {
            address: {
              ...newAddress,
              line2: newAddress.line2.trim() || undefined,
            },
          }
        : { addressId: selectedAddressId }),
    };

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        setFormError(data.error ?? "Could not place your order.");
        setSubmitting(false);
        return;
      }

      if (!data.payment.requiresPayment) {
        finalize(data.orderNumber);
        return;
      }

      if (data.payment.mock) {
        setMockPayment({ orderNumber: data.orderNumber, amount: data.payment.amount });
        setSubmitting(false);
        return;
      }

      await openRazorpay({
        orderNumber: data.orderNumber,
        providerOrderId: data.payment.providerOrderId,
        keyId: data.payment.keyId,
        amount: data.payment.amount,
      });
    } catch {
      setFormError("We couldn't reach the checkout service. Please try again.");
      setSubmitting(false);
    }
  }

  async function payMock() {
    if (!mockPayment) return;
    setPaying(true);
    setFormError(null);

    try {
      await verifyPayment(mockPayment.orderNumber);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Payment failed.");
      setPaying(false);
    }
  }

  const selectedAddress = addresses.find((address) => address.id === selectedAddressId);
  const canPay = Boolean(preview) && !previewLoading && !previewError && !submitting;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[0.65rem] tracking-[0.22em] text-primary uppercase">
            Secure checkout
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Almost yours.
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Lock className="size-3.5" />
          Encrypted &amp; secure
        </div>
      </div>

      <ol className="mt-6 flex items-center gap-3 text-xs">
        <li className="flex items-center gap-1.5">
          <span
            className={cn(
              "grid size-6 place-items-center rounded-full border text-[0.65rem] font-semibold",
              step === 1
                ? "border-primary bg-primary text-white"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-600",
            )}
          >
            {step === 1 ? "1" : <Check className="size-3" />}
          </span>
          <span className={step === 1 ? "font-medium text-ink" : "text-muted-foreground"}>
            Shipping
          </span>
        </li>
        <span className="h-px w-8 bg-border" />
        <li className="flex items-center gap-1.5">
          <span
            className={cn(
              "grid size-6 place-items-center rounded-full border text-[0.65rem] font-semibold",
              step === 2
                ? "border-primary bg-primary text-white"
                : "border-border text-muted-foreground",
            )}
          >
            2
          </span>
          <span className={step === 2 ? "font-medium text-ink" : "text-muted-foreground"}>
            Payment
          </span>
        </li>
      </ol>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {step === 1 ? (
            <section className="rounded-xl border border-border bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-primary" />
                <h2 className="font-heading text-lg font-semibold text-ink">Delivery address</h2>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Where should we send your order?
              </p>

              {addresses.length ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {addresses.map((address) => {
                    const active = selectedAddressId === address.id;
                    return (
                      <button
                        key={address.id}
                        type="button"
                        onClick={() => {
                          setSelectedAddressId(address.id);
                          setFormError(null);
                        }}
                        className={cn(
                          "relative rounded-lg border p-4 text-left transition-colors",
                          active
                            ? "border-primary bg-primary/[0.04]"
                            : "border-border hover:border-primary/40",
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                            {address.label}
                          </span>
                          <span
                            className={cn(
                              "grid size-4 place-items-center rounded-full border",
                              active ? "border-primary bg-primary" : "border-border",
                            )}
                          >
                            {active ? <Check className="size-2.5 text-white" /> : null}
                          </span>
                        </div>
                        <p className="mt-2 text-sm font-medium text-ink">{address.fullName}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                          {address.line1}
                          {address.line2 ? `, ${address.line2}` : ""}, {address.city},{" "}
                          {address.state} {address.postalCode}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">{address.phone}</p>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setSelectedAddressId("new")}
                    className={cn(
                      "rounded-lg border border-dashed p-4 text-left transition-colors",
                      selectedAddressId === "new"
                        ? "border-primary bg-primary/[0.04]"
                        : "border-border hover:border-primary/40",
                    )}
                  >
                    <span className="text-sm font-medium text-ink">Use a new address</span>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Add a different delivery location
                    </p>
                  </button>
                </div>
              ) : null}

              {selectedAddressId === "new" ? (
                <div className="mt-5 grid gap-3 border-t border-border pt-5 sm:grid-cols-2">
                  <Field
                    id="fullName"
                    label="Full name"
                    value={newAddress.fullName}
                    onChange={(value) => updateAddress("fullName", value)}
                    placeholder="Aarav Mehta"
                    autoComplete="name"
                  />
                  <Field
                    id="phone"
                    label="Mobile number"
                    value={newAddress.phone}
                    onChange={(value) => updateAddress("phone", value)}
                    placeholder="9876543210"
                    inputMode="numeric"
                    autoComplete="tel"
                  />
                  <div className="sm:col-span-2">
                    <Field
                      id="line1"
                      label="Address"
                      value={newAddress.line1}
                      onChange={(value) => updateAddress("line1", value)}
                      placeholder="Flat, house no., building, street"
                      autoComplete="address-line1"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Field
                      id="line2"
                      label="Landmark (optional)"
                      value={newAddress.line2}
                      onChange={(value) => updateAddress("line2", value)}
                      placeholder="Area, landmark"
                      autoComplete="address-line2"
                    />
                  </div>
                  <Field
                    id="city"
                    label="City"
                    value={newAddress.city}
                    onChange={(value) => updateAddress("city", value)}
                    placeholder="Mumbai"
                    autoComplete="address-level2"
                  />
                  <Field
                    id="state"
                    label="State"
                    value={newAddress.state}
                    onChange={(value) => updateAddress("state", value)}
                    placeholder="Maharashtra"
                    autoComplete="address-level1"
                  />
                  <Field
                    id="postalCode"
                    label="PIN code"
                    value={newAddress.postalCode}
                    onChange={(value) => updateAddress("postalCode", value)}
                    placeholder="400001"
                    inputMode="numeric"
                    autoComplete="postal-code"
                  />
                  <Field
                    id="label"
                    label="Save as"
                    value={newAddress.label}
                    onChange={(value) => updateAddress("label", value)}
                    placeholder="Home"
                  />
                </div>
              ) : null}

              {formError ? <FormError message={formError} /> : null}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  href="/cart"
                  className="text-xs text-muted-foreground underline-offset-4 hover:text-ink hover:underline"
                >
                  Back to bag
                </Link>
                <Button className="h-10 gap-2 px-5" onClick={goToPayment}>
                  Continue to payment
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </section>
          ) : (
            <>
              <section className="rounded-xl border border-border bg-white p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Truck className="size-4 text-primary" />
                    <h2 className="font-heading text-lg font-semibold text-ink">Shipping to</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Change
                  </button>
                </div>
                {selectedAddress ? (
                  <div className="mt-3 text-sm">
                    <p className="font-medium text-ink">
                      {selectedAddress.fullName} · {selectedAddress.phone}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {selectedAddress.line1}
                      {selectedAddress.line2 ? `, ${selectedAddress.line2}` : ""},{" "}
                      {selectedAddress.city}, {selectedAddress.state}{" "}
                      {selectedAddress.postalCode}, {selectedAddress.country}
                    </p>
                  </div>
                ) : (
                  <div className="mt-3 text-sm">
                    <p className="font-medium text-ink">
                      {newAddress.fullName} · {newAddress.phone}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {newAddress.line1}
                      {newAddress.line2 ? `, ${newAddress.line2}` : ""}, {newAddress.city},{" "}
                      {newAddress.state} {newAddress.postalCode}, {newAddress.country}
                    </p>
                  </div>
                )}
              </section>

              <section className="rounded-xl border border-border bg-white p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <CreditCard className="size-4 text-primary" />
                  <h2 className="font-heading text-lg font-semibold text-ink">Payment</h2>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  All transactions are encrypted. We never store card details.
                </p>

                <div className="mt-4 space-y-3">
                  <PaymentOption
                    active={paymentMethod === "RAZORPAY"}
                    onSelect={() => setPaymentMethod("RAZORPAY")}
                    icon={<CreditCard className="size-4" />}
                    title="Cards, UPI & netbanking"
                    description="Pay securely via Razorpay. Test mode is enabled."
                    badges={["UPI", "VISA", "MC", "RuPay"]}
                  />
                  <PaymentOption
                    active={paymentMethod === "COD"}
                    onSelect={() => setPaymentMethod("COD")}
                    icon={<Banknote className="size-4" />}
                    title="Cash on delivery"
                    description="Pay the courier when your order arrives. No extra fee."
                    badges={["COD"]}
                  />
                </div>

                {formError ? <FormError message={formError} /> : null}

                <div className="mt-6 flex flex-col gap-3">
                  <Button
                    className="h-11 gap-2 text-sm font-semibold"
                    onClick={placeOrder}
                    disabled={!canPay}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Placing your order…
                      </>
                    ) : (
                      <>
                        <Lock className="size-4" />
                        {paymentMethod === "COD"
                          ? "Place order"
                          : `Pay ${preview ? formatCurrency(preview.total) : "securely"}`}
                      </>
                    )}
                  </Button>
                  <p className="text-center text-[0.65rem] leading-relaxed text-muted-foreground">
                    By placing this order you agree to VELORA&apos;s{" "}
                    <Link href="/terms" className="underline underline-offset-2">
                      terms of sale
                    </Link>{" "}
                    and{" "}
                    <Link href="/returns" className="underline underline-offset-2">
                      returns policy
                    </Link>
                    .
                  </p>
                </div>
              </section>
            </>
          )}
        </div>

        <aside className="lg:sticky lg:top-32 lg:self-start">
          <div className="rounded-xl border border-border bg-white">
            <div className="flex items-center justify-between border-b border-border p-5">
              <h2 className="font-heading text-base font-semibold text-ink">Order summary</h2>
              <span className="text-xs text-muted-foreground">
                {items.reduce((sum, item) => sum + item.quantity, 0)} items
              </span>
            </div>

            <div className="max-h-64 space-y-3 overflow-y-auto p-5">
              {summaryLines.length
                ? summaryLines.map((line) => {
                    const cartItem = items.find((item) => item.variantId === line.variantId);
                    return (
                      <div key={line.variantId} className="flex gap-3">
                        <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-muted">
                          {line.image ? (
                            <Image
                              src={line.image}
                              alt={line.productName}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-xs font-medium text-ink">
                            {line.productName}
                          </p>
                          <p className="mt-0.5 text-[0.65rem] text-muted-foreground">
                            {line.variantLabel ?? "One size"} · Qty {line.quantity}
                          </p>
                          <p className="mt-0.5 text-xs font-medium text-ink">
                            {formatCurrency(line.total)}
                          </p>
                        </div>
                        {cartItem && line.unitPrice < cartItem.price ? (
                          <span className="self-start rounded bg-primary/10 px-1.5 py-0.5 text-[0.55rem] font-semibold text-primary">
                            Flash
                          </span>
                        ) : null}
                      </div>
                    );
                  })
                : items.map((item) => (
                    <div key={item.variantId} className="flex gap-3">
                      <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-muted">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-xs font-medium text-ink">{item.name}</p>
                        <p className="mt-0.5 text-[0.65rem] text-muted-foreground">
                          {item.variantLabel} · Qty {item.quantity}
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-ink">
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  ))}
            </div>

            <div className="border-t border-border p-5">
              <div className="flex items-center gap-2">
                <Tag className="size-3.5 text-muted-foreground" />
                <Label htmlFor="coupon" className="text-xs font-medium text-ink">
                  Coupon
                </Label>
              </div>
              {appliedCoupon && preview?.couponCode ? (
                <div className="mt-2 flex items-center justify-between rounded-md border border-emerald-500/30 bg-emerald-500/5 px-3 py-2">
                  <div className="flex items-center gap-1.5 text-xs">
                    <Check className="size-3.5 text-emerald-600" />
                    <span className="font-mono font-semibold text-emerald-700">
                      {preview.couponCode}
                    </span>
                    <span className="text-emerald-700">
                      −{formatCurrency(preview.discount)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-muted-foreground hover:text-destructive"
                    aria-label="Remove coupon"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ) : (
                <div className="mt-2 flex gap-2">
                  <Input
                    id="coupon"
                    value={couponInput}
                    onChange={(event) => {
                      setCouponInput(event.target.value.toUpperCase());
                      setCouponError(null);
                    }}
                    placeholder="VELORA10"
                    className="h-9 font-mono text-xs uppercase"
                  />
                  <Button
                    variant="outline"
                    className="h-9 shrink-0 px-3 text-xs"
                    onClick={applyCoupon}
                    disabled={!couponInput.trim() || previewLoading}
                  >
                    Apply
                  </Button>
                </div>
              )}
              {couponError ? (
                <p className="mt-1.5 text-[0.65rem] text-destructive">{couponError}</p>
              ) : null}
            </div>

            <div className="space-y-2 border-t border-border p-5 text-sm">
              <SummaryRow label="Subtotal" value={formatCurrency(preview?.subtotal ?? localSubtotal)} />
              {preview && preview.discount > 0 ? (
                <SummaryRow
                  label="Coupon discount"
                  value={`−${formatCurrency(preview.discount)}`}
                  accent
                />
              ) : null}
              <SummaryRow
                label="Shipping"
                value={
                  preview
                    ? preview.shipping === 0
                      ? "Free"
                      : formatCurrency(preview.shipping)
                    : "—"
                }
              />
              <SummaryRow
                label="Tax (5%)"
                value={preview ? formatCurrency(preview.tax) : "—"}
              />
              <div className="flex items-center justify-between border-t border-border pt-2.5">
                <span className="font-medium text-ink">Total</span>
                <span className="font-heading text-lg font-semibold text-ink">
                  {preview ? formatCurrency(preview.total) : "—"}
                </span>
              </div>
              {preview && preview.freeShippingRemaining > 0 ? (
                <p className="pt-1 text-[0.65rem] text-muted-foreground">
                  Add {formatCurrency(preview.freeShippingRemaining)} more for free shipping.
                </p>
              ) : preview ? (
                <p className="flex items-center gap-1 pt-1 text-[0.65rem] text-emerald-600">
                  <Check className="size-3" /> Free shipping applied
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border p-5 text-[0.62rem] text-muted-foreground">
              <span className="flex items-center gap-1">
                <ShieldCheck className="size-3.5 text-emerald-600" /> Buyer protection
              </span>
              <span className="flex items-center gap-1">
                <Truck className="size-3.5" /> 4–6 day delivery
              </span>
            </div>
          </div>

          {previewError ? <FormError message={previewError} /> : null}
        </aside>
      </div>

      {mockPayment ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl border border-border bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-amber-500/10 px-2 py-1 text-[0.6rem] font-semibold tracking-wide text-amber-700 uppercase">
                Test mode
              </span>
              <button
                type="button"
                onClick={() => setMockPayment(null)}
                className="text-muted-foreground hover:text-ink"
                aria-label="Close"
              >
                <X className="size-4" />
              </button>
            </div>
            <h2 className="mt-4 font-heading text-xl font-semibold text-ink">Complete payment</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              No real money is charged. This simulates a verified Razorpay payment.
            </p>
            <div className="mt-4 rounded-lg border border-border bg-muted/40 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-heading text-lg font-semibold text-ink">
                  {formatCurrency(mockPayment.amount)}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[0.65rem] text-muted-foreground">
                <span>Order</span>
                <span className="font-mono">{mockPayment.orderNumber}</span>
              </div>
            </div>

            {formError ? <FormError message={formError} /> : null}

            <Button className="mt-4 h-10 w-full gap-2" onClick={payMock} disabled={paying}>
              {paying ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />}
              {paying ? "Verifying payment…" : `Pay ${formatCurrency(mockPayment.amount)}`}
            </Button>
            <button
              type="button"
              onClick={() => setMockPayment(null)}
              className="mt-3 w-full text-center text-xs text-muted-foreground hover:text-ink"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  inputMode,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  inputMode?: "text" | "numeric";
  autoComplete?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs font-medium text-ink">
        {label}
      </Label>
      <Input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        autoComplete={autoComplete}
        className="h-9 text-sm"
      />
    </div>
  );
}

function PaymentOption({
  active,
  onSelect,
  icon,
  title,
  description,
  badges,
}: {
  active: boolean;
  onSelect: () => void;
  icon: React.ReactNode;
  title: string;
  description: string;
  badges: string[];
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex w-full items-start gap-3 rounded-lg border p-3.5 text-left transition-colors",
        active
          ? "border-primary bg-primary/[0.04]"
          : "border-border hover:border-primary/40",
      )}
    >
      <span
        className={cn(
          "mt-0.5 grid size-8 place-items-center rounded-md",
          active ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
        )}
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-ink">{title}</span>
          <span
            className={cn(
              "grid size-4 shrink-0 place-items-center rounded-full border",
              active ? "border-primary bg-primary" : "border-border",
            )}
          >
            {active ? <Check className="size-2.5 text-white" /> : null}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {badges.map((badge) => (
            <span
              key={badge}
              className="rounded border border-border bg-white px-1.5 py-0.5 text-[0.55rem] font-semibold text-muted-foreground"
            >
              {badge}
            </span>
          ))}
        </div>
      </div>
    </button>
  );
}

function SummaryRow({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={accent ? "font-medium text-emerald-600" : "text-ink"}>{value}</span>
    </div>
  );
}

function FormError({ message }: { message: string }) {
  return (
    <p className="mt-3 rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive">
      {message}
    </p>
  );
}
