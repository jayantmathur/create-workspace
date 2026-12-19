import { memoryPersistence } from "@tanstack/ai-persistence";

export const persistence = memoryPersistence();

/* 

//
// Custom adapter for persistence using Drizzle ORM and the database connection.
//

import {
  defineAIPersistence,
  defineMessageStore,
} from "@tanstack/ai-persistence";
import type { ModelMessage } from "@tanstack/ai";
import { prisma } from "#/lib/prisma/server";

export const persistence = defineAIPersistence({
  stores: {
    messages: defineMessageStore({
      loadThread: async (threadId) => {
        const messages = await prisma.message.findMany({
          where: { threadId },
          orderBy: { sequence: "asc" },
        });

        return messages.map(
          (message) => message.data as unknown as ModelMessage,
        );
      },

      saveThread: async (threadId, messages) =>
        await prisma.$transaction(async (tx) => {
          await tx.thread.upsert({
            where: { id: threadId },
            create: { id: threadId },
            update: {},
          });

          await tx.message.deleteMany({
            where: { threadId },
          });

          if (messages.length > 0) {
            await tx.message.createMany({
              data: messages.map((message, sequence) => ({
                threadId,
                sequence,
                data: message as any,
              })),
            });
          }
        }),
    }),
  },
})

export async function ownsThread(
  userId: string,
  threadId: string,
) {
  const user = await prisma.thread.findFirst({
    where: { id: threadId, userId: userId },
  });

  return !!thread
}

*/
