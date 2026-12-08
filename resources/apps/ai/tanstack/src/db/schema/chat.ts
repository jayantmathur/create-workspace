import { pgTable, text, jsonb, timestamp } from "drizzle-orm/pg-core";
import type { ModelMessage } from "@tanstack/ai";

export const threads = pgTable("threads", {
  id: text("id").primaryKey(),

  userId: text("user_id").notNull(),

  title: text("title").notNull().default("New conversation"),

  createdAt: timestamp("created_at").defaultNow().notNull(),

  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const threadMessages = pgTable("thread_messages", {
  threadId: text("thread_id")
    .primaryKey()
    .references(() => threads.id, {
      onDelete: "cascade",
    }),

  messages: jsonb("messages").$type<ModelMessage[]>().notNull().default([]),

  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
