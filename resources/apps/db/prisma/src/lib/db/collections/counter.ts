import { collectionOptions } from "@tanstack/react-db";
import { QueryClient } from "@tanstack/query-core";
import { queryCollectionOptions } from "@tanstack/query-db-collection";

import type { Counter } from "#/generated/prisma/client";

import { getAll, insert, update, remove } from "#/lib/db/serverfns/counter";

const COLLECTION_NAME = "counters";

export const collection = collectionOptions(COLLECTION_NAME, (client) =>
  queryCollectionOptions<{
    id: string;
    text: string;
    completed: boolean;
    createdAt: string;
  }>({
    id: COLLECTION_NAME,
    queryKey: [COLLECTION_NAME],
    queryClient: client.requireDependency<QueryClient>("queryClient"),
    queryFn: getAll(),
    getKey: (item) => item.id,
    // Handle all CRUD operations
    onInsert: async ({ transaction, collection }) => {
      const { modified: newItem } = transaction.mutations[0];
      await insert();
      await collection.utils.refetch();
    },
    onUpdate: async ({ transaction, collection }) => {
      const { original, modified } = transaction.mutations[0];
      await fetch(`/api/counters/${original.id}`, {
        method: "PUT",
        body: JSON.stringify(modified),
      });
      await collection.utils.refetch();
    },
    onDelete: async ({ transaction, collection }) => {
      const { original } = transaction.mutations[0];
      await fetch(`/api/counters/${original.id}`, { method: "DELETE" });
      await collection.utils.refetch();
    },
  }),
);

/*

import { useLiveQuery } from '@tanstack/react-db'
import { collection as COUNTERS } from "#/lib/db/collections/counters";
import { useCollection } from "#/lib/db/hooks/use-collection;




const countersCollection = useCollection(COUNTERS)

const { data: counters } = useLiveQuery((query) =>
    query.from({ counter: counterCollection }),
);

const counter = counters.find((item) => item.name === SAMPLE_COUNTER);

function updateCounter(value: number) {
    if (counter) {
      counterCollection.update(counter.id, (draft) => {
        draft.value = value;
      });
    } else {
      counterCollection.insert({
        id: crypto.randomUUID(),
        name: SAMPLE_COUNTER,
        value: 0,
      });
    }
  }


*/
