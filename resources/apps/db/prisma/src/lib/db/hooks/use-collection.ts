import { useDbClient } from "@tanstack/react-db";

export function useCollection(collection) {
  return useDbClient().collection(collection);
}
