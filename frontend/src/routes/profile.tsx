import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PageHeader, Panel } from "@/components/kit";
import { usePhone } from "@/components/phone/PhoneProvider";
import { apiGet } from "@/lib/api";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/profile")({
  head: () => pageHead("Profile", "Signed-in account details for this workspace."),
  component: ProfilePage,
});

type ProfileUser = {
  name?: string;
  email?: string;
  role?: string;
  team?: string;
  tenantId?: string;
  tenantName?: string;
  status?: string;
};

function ProfilePage() {
  const phone = usePhone();
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [extension, setExtension] = useState<string>("Not available");

  useEffect(() => {
    let cancelled = false;
    void apiGet<{ user?: ProfileUser }>("auth/me")
      .then((payload) => {
        if (!cancelled) setUser(payload.user ?? null);
      })
      .catch((cause: unknown) => {
        if (!cancelled) setError(cause instanceof Error ? cause.message : "Could not load profile");
      });
    void apiGet<{ identity?: { username?: string } }>("voice/sip-credentials")
      .then((payload) => {
        if (!cancelled) setExtension(payload.identity?.username || "Not available");
      })
      .catch(() => {
        if (!cancelled) setExtension("Not available");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const softphone = phone.call
    ? phone.call.status === "connected"
      ? "On call"
      : "Call in progress"
    : "Softphone ready";

  const rows = [
    ["Name", user?.name || "—"],
    ["Email", user?.email || "—"],
    ["Role", user?.role || "—"],
    ["Organization", user?.tenantName || user?.tenantId || "—"],
    ["Team", user?.team || "—"],
    ["Status", user?.status || "—"],
    ["Extension", extension],
    ["Softphone", softphone],
  ];

  return (
    <AppShell>
      <PageHeader
        title="Profile"
        description="Your signed-in account. Name and password stay read-only because this workspace has no profile update endpoint."
      />
      <Panel title="Account">
        {error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : (
          <dl className="grid gap-3 sm:grid-cols-2">
            {rows.map(([label, value]) => (
              <div key={label} className="surface-recessed rounded-[18px] px-4 py-3">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {label}
                </dt>
                <dd className="mt-1 text-sm font-medium text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </Panel>
    </AppShell>
  );
}
