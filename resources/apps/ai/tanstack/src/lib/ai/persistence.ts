import {
  memoryPersistence,
  //   defineAIPersistence,
  //   defineMessageStore,
} from "@tanstack/ai-persistence";

/* 

Custom adapter for persistence using Drizzle ORM and the database connection.


import { eq } from "drizzle-orm";
import { db } from "#/db";
import { threadMessages } from "#/db/schema/chat";

export const persistence = defineAIPersistence({
  stores: {
    messages: defineMessageStore({
      // Load conversation
      async loadThread(threadId) {
        const [result] = await db
          .select({ messages: threadMessages.messages })
          .from(threadMessages)
          .where(eq(threadMessages.threadId, threadId));

        return result?.messages ?? [];
      },

      // Save entire conversation
      async saveThread(threadId, messages) {
        await db
          .update(threadMessages)
          .set({
            messages,
            updatedAt: new Date(),
          })
          .where(eq(threadMessages.threadId, threadId));
      },
    }),
  },
});

*/

export const persistence = memoryPersistence();
