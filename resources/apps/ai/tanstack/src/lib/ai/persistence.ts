/* 

Custom adapter for persistence using Drizzle ORM and the database connection.

* import { defineAIPersistence, defineMessageStore } from "@tanstack/ai-persistence";
* import { db } from "#/db";

* export const persistence = defineAIPersistence({
  stores: {
    messages: defineMessageStore({
      // Return [] for a thread that was never saved, never null.
      loadThread: (threadId) => db.threads.messages(threadId),
      // The full transcript, not a delta. Overwrite what you had.
      saveThread: (threadId, messages) => db.threads.save(threadId, messages),
    }),
  },
});

*/

export const persistence = sessionStoragePersistence();
