"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { ReturnStatus } from "@/generated/prisma/client";

export function AdminReturnActions({
  id,
  status,
}: {
  id: string;
  status: ReturnStatus;
}) {
  const router = useRouter();
  const [working, setWorking] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function update(next: "APPROVED" | "REJECTED" | "COMPLETED") {
    setWorking(next);
    setError(null);

    try {
      const response = await fetch(`/api/admin/returns/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Could not update this return.");
        setWorking(null);
        return;
      }

      toast.success(`Return ${next.toLowerCase()}`);
      setWorking(null);
      router.refresh();
    } catch {
      setError("We couldn't reach the server. Please try again.");
      setWorking(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {status === "REQUESTED" ? (
          <>
            <Button
              className="h-7 gap-1 px-2 text-[0.65rem]"
              onClick={() => update("APPROVED")}
              disabled={Boolean(working)}
            >
              {working === "APPROVED" ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Check className="size-3" />
              )}
              Approve
            </Button>
            <Button
              variant="outline"
              className="h-7 gap-1 px-2 text-[0.65rem] text-destructive"
              onClick={() => update("REJECTED")}
              disabled={Boolean(working)}
            >
              <X className="size-3" />
              Decline
            </Button>
          </>
        ) : null}
        {status === "APPROVED" ? (
          <Button
            className="h-7 gap-1 px-2 text-[0.65rem]"
            onClick={() => update("COMPLETED")}
            disabled={Boolean(working)}
          >
            {working === "COMPLETED" ? (
              <Loader2 className="size-3 animate-spin" />
            ) : (
              <Check className="size-3" />
            )}
            Mark refunded
          </Button>
        ) : null}
      </div>
      {error ? <p className="mt-1 text-[0.62rem] text-destructive">{error}</p> : null}
    </div>
  );
}
