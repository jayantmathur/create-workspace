// Reference doc for CRUD: https://www.prisma.io/docs/orm/v7/prisma-client/queries/crud#get-record-by-id-or-unique-field

import { createServerFn } from "@tanstack/react-start";
import { prisma } from "#/lib/db/prisma";

export const getAllCounters = createServerFn({
  method: "GET",
}).handler(async () => {
  return await prisma.counter.findMany();
});

export const getCounter = createServerFn({
  method: "GET",
})
  .validator((name: string) => name)
  .handler(async ({ data: name }) => {
    return prisma.counter.findUnique({
      where: { name },
    });
  });

export const incrementCounter = createServerFn({
  method: "POST",
})
  .validator((name: string) => name)
  .handler(async ({ data: name }) => {
    const update = await prisma.counter.update({
      where: { name },
      data: { value: { increment: 1 } },
    });
    return update.value;
  });

export const createCounter = createServerFn({
  method: "POST",
})
  .validator((name?: string) => name)
  .handler(async ({ data: name }) => {
    const creation = await prisma.counter.create({
      data: { name: name ?? "New Counter" },
    });
    return creation;
  });

export const deleteCounter = createServerFn({
  method: "POST",
})
  .validator((name: string) => name)
  .handler(async ({ data: name }) => {
    const deletion = await prisma.counter.delete({
      where: { name },
    });
    return deletion;
  });
