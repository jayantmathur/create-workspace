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
import { prisma } from "#/lib/db/prisma";
import type { Thread } from "#/generated/prisma/client";

export const persistence = defineAIPersistence({
  stores: {
    messages: defineMessageStore({
      loadThread: async (threadId) => {
        const { messages } = await prisma.thread.findUnique({
          where: { id: threadId },
          select: { messages: true }
        });

        return messages ?? []
      },

      saveThread: async (threadId, transcript) => await prisma.thread.upsert({
          where: { id: threadId },
          create: {
            id: crypto.randomUUID(),
            title: "New Thread",
            messages: transcript
          },
          update: {
            messages: transcript,
          },
        })),
    }),
  },
})

export async function ownsThread(
  userId: string,
  threadId: string,
) {
  const user = await prisma.thread.findFirst({
    where: { AND: { id: threadId, userId: userId} },
  });

  return !!thread
}

*/
