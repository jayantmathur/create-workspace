import { collectionOptions } from "@tanstack/react-db";
import { QueryClient } from "@tanstack/query-core";
import { queryCollectionOptions } from "@tanstack/query-db-collection";

import { getAll, insert, update, remove } from "#/lib/auth/serverfns/user";

const COLLECTION_NAME = "users";

export const collection = collectionOptions(COLLECTION_NAME, (client) =>
  queryCollectionOptions({
    id: COLLECTION_NAME,
    queryKey: [COLLECTION_NAME],
    queryClient: client.requireDependency<QueryClient>("queryClient"),
    queryFn: () => getAll(),
    refetchInterval: 5_000,
    getKey: (item) => item.id,
    // Handle all CRUD operations
    onInsert: async ({ transaction, collection }) => {
      const { modified: newItem } = transaction.mutations[0];
      await insert({ data: newItem });
      await collection.utils.refetch();
    },
    onUpdate: async ({ transaction, collection }) => {
      const { modified } = transaction.mutations[0];
      await update({ data: modified });
      await collection.utils.refetch();
    },
    onDelete: async ({ transaction, collection }) => {
      const { original } = transaction.mutations[0];
      await remove({ data: original });
      await collection.utils.refetch();
    },
  }),
);

/*

import { useLiveQuery } from '@tanstack/react-db'
import { collection as USERS } from "#/lib/auth/collections/user";
import { useCollection } from "#/lib/db/hooks/use-collection;




const userCollection = useCollection(USERS)

const { data: users } = useLiveQuery((query) =>
    query.from({ user: userCollection }),
);

const user = users.find((item) => item.name === SAMPLE_USER);

function updateUser(email: string) {
    if (user) {
      userCollection.update(user.id, (draft) => {
        draft.email = email;
      });
    } else {
      userCollection.insert({...});
    }
  }


*/
