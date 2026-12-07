import { pgTable, text, integer } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const counter = pgTable("counter", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  value: integer("value").notNull().default(0),
});
