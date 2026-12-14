// Docs on query methods for prisma@7: https://www.prisma.io/docs/orm/v7/prisma-client/queries/crud

import { createServerFn } from "@tanstack/react-start";
import { prisma } from "#/lib/db/prisma";

/*

Example use

* import { getUser, getAllUsers } from '#/lib/auth/serverfns/user';

export const Route = createFileRoute("/")({
  component: Home,
*  loader: () => {
*    return getAllUsers();
*  },
  ...
});


function Home() {
*  const users = Route.useLoaderData(); 
*  const specificUser = await getUser("sample_id")
  ...
}

*/

export const getAllUsers = createServerFn({ method: "GET" }).handler(
  async () => {
    return prisma.user.findMany();
  },
);

export const getUser = createServerFn({ method: "POST" })
  .validator((id: string) => id)
  .handler(async ({ data: id }) => {
    return prisma.user.findUnique({
      where: { id },
    });
  });
