import { DbClient, DbProvider } from "@tanstack/react-db";
import { QueryClient } from "@tanstack/query-core";
import type { ReactNode } from "react";

const queryClient = new QueryClient();
const dbClient = new DbClient({ queryClient });

export function DbQueryProvider({ children }: { children: ReactNode }) {
  return <DbProvider client={dbClient}>{children}</DbProvider>;
}

// import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import type { ReactNode } from "react";

// // Create a client
// const queryClient = new QueryClient({
//   defaultOptions: {
//     queries: {
//       staleTime: 1000 * 60,
//     },
//   },
// });

// export function QueryProvider({ children }: { children: ReactNode }) {
//   return (
//     <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
//   );
// }
