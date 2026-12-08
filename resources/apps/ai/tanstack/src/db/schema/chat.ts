import {
  pgTable,
  text,
  timestamp,
  jsonb,
  uuid,
  index,
} from "drizzle-orm/pg-core";

import { user } from "./auth";

// export const users = pgTable("users", {
//   id: uuid("id").primaryKey().defaultRandom(),
//   email: text("email").notNull().unique(),
// });

export const threads = pgTable(
  "threads",
  {
    id: text("id").primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),

    title: text("title").notNull().default("New chat"),

    createdAt: timestamp("created_at").defaultNow().notNull(),

    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    userIdx: index("threads_user_idx").on(table.userId),
  }),
);

export const messages = pgTable("messages", {
  threadId: text("thread_id")
    .primaryKey()
    .references(() => threads.id, { onDelete: "cascade" }),

  // Complete TanStack AI message transcript
  data: jsonb("data").notNull(),

  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
