"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Loader2, Lock, Mail, UserRound } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SettingsForm({
  name: initialName,
  email,
  phone: initialPhone,
  hasPassword,
}: {
  name: string;
  email: string;
  phone: string;
  hasPassword: boolean;
}) {
  const router = useRouter();
  const { update } = useSession();
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  async function saveProfile() {
    setSavingProfile(true);
    setProfileError(null);

    try {
      const response = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone }),
      });
      const data = await response.json();

      if (!response.ok) {
        setProfileError(data.error ?? "Could not save your profile.");
        setSavingProfile(false);
        return;
      }

      await update({ name });
      toast.success("Profile updated");
      router.refresh();
    } catch {
      setProfileError("We couldn't reach the server. Please try again.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function savePassword() {
    setPasswordError(null);

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setSavingPassword(true);

    try {
      const response = await fetch("/api/account/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await response.json();

      if (!response.ok) {
        setPasswordError(data.error ?? "Could not update your password.");
        setSavingPassword(false);
        return;
      }

      toast.success("Password updated");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setPasswordError("We couldn't reach the server. Please try again.");
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-[0.62rem] tracking-[0.22em] text-primary uppercase">
          Preferences
        </p>
        <h1 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Keep your details up to date for smoother deliveries.
        </p>
      </div>

      <section className="rounded-xl border border-border bg-white p-5">
        <div className="flex items-center gap-1.5 text-[0.62rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
          <UserRound className="size-3.5" /> Profile
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="settings-name" className="text-xs">
              Full name
            </Label>
            <Input
              id="settings-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-9 text-sm"
              autoComplete="name"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="settings-phone" className="text-xs">
              Mobile number
            </Label>
            <Input
              id="settings-phone"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="h-9 text-sm"
              inputMode="numeric"
              placeholder="9876543210"
              autoComplete="tel"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="settings-email" className="text-xs">
              Email
            </Label>
            <div className="relative">
              <Mail className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="settings-email"
                value={email}
                readOnly
                className="h-9 bg-muted/40 pl-9 text-sm text-muted-foreground"
              />
            </div>
            <p className="text-[0.62rem] text-muted-foreground">
              Email is used for sign in and order updates.
            </p>
          </div>
        </div>

        {profileError ? (
          <p className="mt-3 rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive">
            {profileError}
          </p>
        ) : null}

        <Button
          className="mt-4 h-9 px-4 text-xs"
          onClick={saveProfile}
          disabled={savingProfile}
        >
          {savingProfile ? <Loader2 className="size-3.5 animate-spin" /> : null}
          Save changes
        </Button>
      </section>

      <section className="rounded-xl border border-border bg-white p-5">
        <div className="flex items-center gap-1.5 text-[0.62rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
          <Lock className="size-3.5" /> Password
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {hasPassword
            ? "Use at least 8 characters with a letter and a number."
            : "Set a password to enable email and password sign in."}
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {hasPassword ? (
            <div className="space-y-1.5">
              <Label htmlFor="current-password" className="text-xs">
                Current password
              </Label>
              <Input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                className="h-9 text-sm"
                autoComplete="current-password"
              />
            </div>
          ) : null}
          <div className="space-y-1.5">
            <Label htmlFor="new-password" className="text-xs">
              New password
            </Label>
            <Input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className="h-9 text-sm"
              autoComplete="new-password"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirm-password" className="text-xs">
              Confirm new password
            </Label>
            <Input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="h-9 text-sm"
              autoComplete="new-password"
            />
          </div>
        </div>

        {passwordError ? (
          <p className="mt-3 rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive">
            {passwordError}
          </p>
        ) : null}

        <Button
          className="mt-4 h-9 px-4 text-xs"
          onClick={savePassword}
          disabled={savingPassword || !newPassword}
          variant="outline"
        >
          {savingPassword ? <Loader2 className="size-3.5 animate-spin" /> : null}
          Update password
        </Button>
      </section>
    </div>
  );
}
