import { createServerFn } from "@tanstack/react-start";
import { checkAuth } from "./server";
import { pg as prisma } from "#/db";

export const getCounter = createServerFn({
  method: "GET",
}).handler(async () => {
  const session = await checkAuth();

  const { user } = session;

  const [result] = await prisma
    .select()
    .from(counter)
    .where(eq(counter.userId, user.id));

  return result?.value ?? 0;
});

export const incrementCounter = createServerFn({
  method: "POST",
}).handler(async () => {
  const user = await checkAuth();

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
