/*

Reference doc for CRUD: https://www.prisma.io/docs/orm/v7/prisma-client/queries/crud#get-record-by-id-or-unique-field

*/

import { createServerFn } from "@tanstack/react-start";
import { prisma } from "#/server/prisma";
import type { User } from "#/generated/prisma/client";

const getAll = createServerFn({
  method: "GET",
}).handler(async () => await prisma.user.findMany());

const get = createServerFn({
  method: "GET",
})
  .validator((data: User) => data)
  .handler(
    async ({ data }) =>
      await prisma.user.findUnique({
        where: { name: data.name },
      }),
  );

const insert = createServerFn({
  method: "POST",
})
  .validator((data: User) => data)
  .handler(
    async ({ data }) =>
      await prisma.user.create({
        data: { name: data.name ?? "New User" },
      }),
  );

const update = createServerFn({
  method: "POST",
})
  .validator((data: User) => data)
  .handler(
    async ({ data }) =>
      await prisma.user.update({
        where: { name: data.name },
        data: {
          value: data.value,
          // ?? { increment: 1 }
        },
      }),
  );

const remove = createServerFn({
  method: "POST",
})
  .validator((data: User) => data)
  .handler(
    async ({ data }) =>
      await prisma.user.delete({
        where: { name: data.name },
      }),
  );

export { get, getAll, insert, update, remove };
