"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  BadgePercent,
  CheckCheck,
  Loader2,
  Package,
  Sparkles,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { NotificationType } from "@/generated/prisma/client";

export type NotificationDTO = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  href: string | null;
  readAt: Date | null;
  createdAt: Date;
};

const icons: Record<NotificationType, typeof Bell> = {
  ORDER: Package,
  PRICE_DROP: BadgePercent,
  BACK_IN_STOCK: Undo2,
  LOYALTY: Sparkles,
  SYSTEM: Bell,
};

export function NotificationsList({ initial }: { initial: NotificationDTO[] }) {
  const [items, setItems] = useState(initial);
  const [marking, setMarking] = useState(false);

  const unread = useMemo(() => items.filter((item) => !item.readAt).length, [items]);

  async function markAll() {
    setMarking(true);
    try {
      const response = await fetch("/api/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ all: true }),
      });
      if (!response.ok) throw new Error();
      const now = new Date();
      setItems((current) => current.map((item) => ({ ...item, readAt: item.readAt ?? now })));
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Could not update notifications.");
    } finally {
      setMarking(false);
    }
  }

  function markOne(id: string) {
    if (items.find((item) => item.id === id)?.readAt) return;
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, readAt: new Date() } : item)),
    );
    fetch("/api/notifications/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    }).catch(() => undefined);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[0.62rem] tracking-[0.22em] text-primary uppercase">
            Inbox
          </p>
          <h1 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {unread ? `${unread} unread update${unread === 1 ? "" : "s"}` : "You're all caught up"}
          </p>
        </div>
        {unread ? (
          <Button
            variant="outline"
            className="h-9 gap-1.5 px-4 text-xs"
            onClick={markAll}
            disabled={marking}
          >
            {marking ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <CheckCheck className="size-3.5" />
            )}
            Mark all read
          </Button>
        ) : null}
      </div>

      {items.length ? (
        <div className="overflow-hidden rounded-xl border border-border bg-white">
          <div className="divide-y divide-border">
            {items.map((item) => {
              const Icon = icons[item.type] ?? Bell;
              const content = (
                <>
                  <span
                    className={cn(
                      "mt-0.5 grid size-8 shrink-0 place-items-center rounded-full",
                      item.readAt
                        ? "bg-muted text-muted-foreground"
                        : "bg-primary/10 text-primary",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p
                        className={cn(
                          "text-xs",
                          item.readAt ? "font-medium text-ink/80" : "font-semibold text-ink",
                        )}
                      >
                        {item.title}
                      </p>
                      {!item.readAt ? <span className="size-1.5 rounded-full bg-primary" /> : null}
                    </div>
                    <p className="mt-0.5 text-[0.68rem] leading-relaxed text-muted-foreground">
                      {item.message}
                    </p>
                  </div>
                  <span className="shrink-0 text-[0.6rem] text-muted-foreground">
                    {formatDate(item.createdAt)}
                  </span>
                </>
              );

              return item.href ? (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => markOne(item.id)}
                  className={cn(
                    "flex items-start gap-3 p-4 transition-colors hover:bg-muted/30",
                    !item.readAt && "bg-primary/[0.02]",
                  )}
                >
                  {content}
                </Link>
              ) : (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => markOne(item.id)}
                  className={cn(
                    "flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-muted/30",
                    !item.readAt && "bg-primary/[0.02]",
                  )}
                >
                  {content}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-muted">
            <Bell className="size-6 text-muted-foreground" />
          </span>
          <h2 className="mt-4 font-heading text-lg font-semibold text-ink">No notifications</h2>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            Order updates, price drops and rewards will land here.
          </p>
        </div>
      )}
    </div>
  );
}
