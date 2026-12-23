import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/superadmin")({
  beforeLoad: () => {
    throw redirect({ to: "/platform/$section", params: { section: "dashboard" } });
  },
});
