import { useState } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Button } from "#/components/ui/button";
import { useSession, signOut, signUp } from "#/lib/auth/client";
import { getCounter, incrementCounter } from "#/lib/auth/counter";

export const Route = createFileRoute("/(authed)/dashboard")({
  loader: () => getCounter(),
  component: RouteComponent,
});

function RouteComponent() {
  const { invalidate } = useRouter();
  const initialCount = Route.useLoaderData();
  const { data: session } = useSession();

  const [count, setCount] = useState(initialCount);

  return (
    <>
      {!session ? (
        <Button
          onClick={async () => {
            const email = "test@temp.com";
            const password = "password@123";
            await signUp.email({
              name: email.split("@")[0],
              email,
              password,
            });
            console.log("Signed up test user", { email });
          }}
        >
          Sign up test user
        </Button>
      ) : (
        <>
          <h1>Hello, {session.user.name}</h1>

          <h2>Clicks: {count}</h2>

          <Button
            variant="outline"
            onClick={async () => {
              const newCount = await incrementCounter();
              setCount(newCount);
            }}
          >
            Click me!
          </Button>

          <Button
            variant="destructive"
            onClick={async () => {
              await signOut();
              await invalidate();
            }}
          >
            Sign out
          </Button>
        </>
      )}

      <Button asChild>
        <Link to="/">Home</Link>
      </Button>
    </>
  );
}
