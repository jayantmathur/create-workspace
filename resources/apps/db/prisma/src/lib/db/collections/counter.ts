import {
  createCollection,
  localStorageCollectionOptions,
} from "@tanstack/react-db";

import type { Counter } from "#/generated/prisma/client";

import {
  getAllCounters,
  createCounter,
  updateCounter,
  deleteCounter,
} from "#/lib/db/serverfns/counter";

export const counterCollection = createCollection(
  localStorageCollectionOptions<Counter>({
    id: "counters",
    storageKey: "counters",
    getKey: (item) => item.id,

    onInsert: async ({ transaction }) => {
      await Promise.all(
        transaction.mutations.map((mutation) =>
          createCounter({
            data: {
              id: String(mutation.modified.id),
              name: mutation.modified.name,
              value: mutation.modified.value,
            },
          }),
        ),
      );
    },

    onUpdate: async ({ transaction }) => {
      await Promise.all(
        transaction.mutations.map((mutation) =>
          updateCounter({
            data: mutation.modified,
          }),
        ),
      );
    },

    onDelete: async ({ transaction }) => {
      await Promise.all(
        transaction.mutations.map((mutation) =>
          deleteCounter({
            data: { id: mutation.original.id },
          }),
        ),
      );
    },
  }),
);

export async function syncCollection() {
  const counters = await getAllCounters();

  for (const item of counters) {
    if (counterCollection.has(item.id)) {
      counterCollection.update(item.id, (draft) => {
        Object.assign(draft, item);
      });
    } else {
      counterCollection.insert(item);
    }
  }
}
