import { DbClient, DbProvider } from "@tanstack/react-db";
import { QueryClient } from "@tanstack/query-core";
import type { ReactNode } from "react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10_000,
      refetchInterval: 30_000,
    },
  },
});
const dbClient = new DbClient({ queryClient });

export function DbClientProvider({ children }: { children: ReactNode }) {
  return <DbProvider client={dbClient}>{children}</DbProvider>;
}
