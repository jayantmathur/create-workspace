import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { eq, sql } from "drizzle-orm";

import { auth } from "./auth";
import { db } from "#/db/drizzle";
import { counter } from "#/db/schema/counter";

async function getUser() {
  const session = await auth.api.getSession({
    headers: getRequest().headers,
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  return session.user;
}

export const getCounter = createServerFn({
  method: "GET",
}).handler(async () => {
  const session = await auth.api.getSession({
    headers: getRequest().headers,
  });

  if (!session) return 0;

  const [result] = await db
    .select()
    .from(counter)
    .where(eq(counter.userId, session.user.id));

  return result?.value ?? 0;
});

export const incrementCounter = createServerFn({
  method: "POST",
}).handler(async () => {
  const user = await getUser();

  const [result] = await db
    .insert(counter)
    .values({
      userId: user.id,
      value: 1,
    })
    .onConflictDoUpdate({
      target: counter.userId,
      set: {
        value: sql`${counter.value} + 1`,
      },
    })
    .returning({ value: counter.value });

  return result.value;
});
