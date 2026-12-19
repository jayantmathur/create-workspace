import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/auth")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <main className="bg-muted-foreground w-full h-svh grid place-items-center">
      <Outlet />
    </main>
  );
}
