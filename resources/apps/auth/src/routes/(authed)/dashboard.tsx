import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "#/components/ui/button";
import { useSession, signOut, signUp } from "#/lib/auth/client";
import {
  getCounter,
  useMutations as useCounterMutations,
} from "#/lib/prisma/functions/counter";

export const Route = createFileRoute("/(authed)/dashboard")({
  loader: () => getCounter({ data: "clicker" }),
  component: RouteComponent,
});

function RouteComponent() {
  const initialCount = Route.useLoaderData();
  const { data: session } = useSession();
  const { update: incrementCounter } = useCounterMutations();

  const [count, setCount] = useState(initialCount?.value);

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
              const newCount = await incrementCounter("clicker");
              setCount(newCount.value);
            }}
          >
            Click me!
          </Button>

          <Button
            variant="destructive"
            onClick={async () => {
              await signOut();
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
