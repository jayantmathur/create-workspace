// Docs on query methods for prisma@7: https://www.prisma.io/docs/orm/v7/prisma-client/queries/crud

import { createServerFn } from "@tanstack/react-start";
import { pg as prisma } from "#/db";

/*

Example use

* import { getUser, getTeams } from '#/lib/db/serverfns';

export const Route = createFileRoute("/")({
  component: Home,
*  loader: () => {
*    return getTeams();
*  },
  ...
});


function Home() {
*  const teams  = Route.useLoaderData(); 
*  const user = await getUser("sample_id")
  ...
}

*/

export const getTeams = createServerFn({ method: "GET" }).handler(async () => {
  return prisma.team.findMany();
});

export const getUser = createServerFn({ method: "POST" }).handler(
  async (id: { id: string }) => {
    return prisma.user.findUnique({
      where: { id: id },
    });
  },
);
