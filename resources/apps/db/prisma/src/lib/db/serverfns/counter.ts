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
  .validator((name: Counter["name"]) => name)
  .handler(
    async ({ data: name }) =>
      await prisma.counter.findUnique({
        where: { name },
      }),
  );

const insert = createServerFn({
  method: "POST",
})
  .validator((name?: Counter["name"]) => name)
  .handler(
    async ({ data: name }) =>
      await prisma.counter.create({
        data: { name: name ?? "New Counter" },
      }),
  );

const update = createServerFn({
  method: "POST",
})
  .validator(
    (data: { name: Counter["name"]; value: Counter["value"] | undefined }) =>
      data,
  )
  .handler(
    async ({ data: { name, value } }) =>
      await prisma.counter.update({
        where: { name },
        data: { value: value ?? { increment: 1 } },
      }),
  );

const remove = createServerFn({
  method: "POST",
})
  .validator((name: Counter["name"]) => name)
  .handler(
    async ({ data: name }) =>
      await prisma.counter.delete({
        where: { name },
      }),
  );

export { get, getAll, insert, update, remove };
