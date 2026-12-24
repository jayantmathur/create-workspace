/*

Reference doc for CRUD: https://www.prisma.io/docs/orm/v7/prisma-client/queries/crud#get-record-by-id-or-unique-field

*/

import { createServerFn } from "@tanstack/react-start";
import { prisma } from "#/server/prisma";
import type { Counter } from "#/generated/prisma/client";

const getAll = createServerFn({
  method: "GET",
}).handler(async () => await prisma.counter.findMany());

const get = createServerFn({
  method: "GET",
})
  .validator((data: Counter) => data)
  .handler(
    async ({ data }) =>
      await prisma.counter.findUnique({
        where: { name: data.name },
      }),
  );

const insert = createServerFn({
  method: "POST",
})
  .validator((data: Counter) => data)
  .handler(
    async ({ data }) =>
      await prisma.counter.create({
        data: { name: data.name ?? "New Counter" },
      }),
  );

const update = createServerFn({
  method: "POST",
})
  .validator((data: Counter) => data)
  .handler(
    async ({ data }) =>
      await prisma.counter.update({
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
  .validator((data: Counter) => data)
  .handler(
    async ({ data }) =>
      await prisma.counter.delete({
        where: { name: data.name },
      }),
  );

export { get, getAll, insert, update, remove };
