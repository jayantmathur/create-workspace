import { memoryPersistence } from "@tanstack/ai-persistence";

export const persistence = memoryPersistence();

/* 

//
// Custom adapter for persistence using Drizzle ORM and the database connection.
//

import {
  defineAIPersistence,
  defineMessageStore,
} from '@tanstack/ai-persistence'

import { and, eq } from 'drizzle-orm'
import { db } from '#/db'
import { messages, threads } from '#/db/schema/chat'

export const persistence = defineAIPersistence({
  stores: {
    messages: defineMessageStore({
      loadThread: async (threadId) => {
        const [result] = await db
          .select()
          .from(messages)
          .where(eq(messages.threadId, threadId))
          .limit(1)

        return result?.data ?? []
      },

      saveThread: async (threadId, transcript) => {
        await db
          .insert(messages)
          .values({
            threadId,
            data: transcript,
            updatedAt: new Date(),
          })
          .onConflictDoUpdate({
            target: messages.threadId,
            set: {
              data: transcript,
              updatedAt: new Date(),
            },
          })
      },
    }),
  },
})

export async function ownsThread(
  userId: string,
  threadId: string,
) {
  const [thread] = await db
    .select({ id: threads.id })
    .from(threads)
    .where(
      and(
        eq(threads.id, threadId),
        eq(threads.userId, userId),
      ),
    )
    .limit(1)

  return !!thread
}

*/
