import { useDbClient } from "@tanstack/react-db";
import type { CollectionOptions, UtilsRecord } from "@tanstack/react-db";

export function useCollection<
  T extends object,
  TKey extends string | number = string | number,
  TUtils extends UtilsRecord = UtilsRecord,
>(collection: CollectionOptions<T, TKey, never, TUtils>) {
  return useDbClient().collection(collection);
}
