import { createServerFn } from "@tanstack/react-start";
import { and, desc, eq } from "drizzle-orm";

import { db } from "#/db";
import { threads } from "#/db/schema/chat";
import { getUser } from "#/lib/auth/server";

// GET ALL THREADS
export const readThreads = createServerFn({
  method: "GET",
}).handler(async () => {
  const user = await getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  return db
    .select({
      id: threads.id,
      title: threads.title,
      createdAt: threads.createdAt,
      updatedAt: threads.updatedAt,
    })
    .from(threads)
    .where(eq(threads.userId, user.id))
    .orderBy(desc(threads.updatedAt));
});

// CREATE THREAD
export const createThread = createServerFn({
  method: "POST",
})
  .inputValidator((data: { title?: string }) => data)
  .handler(async ({ data }) => {
    const user = await getUser();

    if (!user) {
      throw new Error("Unauthorized");
    }

    const [thread] = await db
      .insert(threads)
      .values({
        id: crypto.randomUUID(),
        userId: user.id,
        title: data.title?.trim().slice(0, 200) || "New chat",
      })
      .returning();

    return thread;
  });

// DELETE THREAD
export const deleteThread = createServerFn({
  method: "POST",
})
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const user = await getUser();

    if (!user) {
      throw new Error("Unauthorized");
    }

    const deleted = await db
      .delete(threads)
      .where(and(eq(threads.id, data.id), eq(threads.userId, user.id)))
      .returning({ id: threads.id });

    return deleted.length > 0;
  });

// UPDATE THREAD
export const updateThread = createServerFn({
  method: "POST",
})
  .inputValidator((data: { id: string; title: string }) => data)
  .handler(async ({ data }) => {
    const user = await getUser();

    if (!user) {
      throw new Error("Unauthorized");
    }

    if (!data.title.trim() || data.title.length > 200) {
      throw new Error("Invalid title");
    }

    const [updated] = await db
      .update(threads)
      .set({
        title: data.title.trim(),
        updatedAt: new Date(),
      })
      .where(and(eq(threads.id, data.id), eq(threads.userId, user.id)))
      .returning();

    return updated;
  });
