/*

Reference doc for CRUD: https://www.prisma.io/docs/orm/v7/prisma-client/queries/crud#get-record-by-id-or-unique-field

Example use

* import { useMutations as useCounterMutations } from "#/lib/prisma/functions/counter";
import { Button } from "#/components/ui/button";

export function Component() {
*  const { data: counters, update: incrementCounter } = useCounterMutations();

  return (
    <>
      {!counters ? (
        ...
      ) : (
        <>
          {counters.map((counter) => {
            ...
          })}
        </>
      )}

*     <Button onPointerDown={() => incrementCounter(SAMPLE_COUNTER_NAME)}>
        Increment Counter ({SAMPLE_COUNTER_NAME})
      </Button>
    </>
  );
}

*/

import { createServerFn } from "@tanstack/react-start";
import { useMutation, useQuery } from "@tanstack/react-query";
import { prisma } from "#/lib/prisma/server";
import type { Counter } from "#/generated/prisma/client";

export const getAllCounters = createServerFn({
  method: "GET",
}).handler(async () => await prisma.counter.findMany());

export const getCounter = createServerFn({
  method: "GET",
})
  .validator((name: Counter["name"]) => name)
  .handler(
    async ({ data: name }) =>
      await prisma.counter.findUnique({
        where: { name },
      }),
  );

const incrementCounter = createServerFn({
  method: "POST",
})
  .validator((name: Counter["name"]) => name)
  .handler(
    async ({ data: name }) =>
      await prisma.counter.update({
        where: { name },
        data: { value: { increment: 1 } },
      }),
  );

const createCounter = createServerFn({
  method: "POST",
})
  .validator((name?: Counter["name"]) => name)
  .handler(
    async ({ data: name }) =>
      await prisma.counter.create({
        data: { name: name ?? "New Counter" },
      }),
  );

const deleteCounter = createServerFn({
  method: "POST",
})
  .validator((name: Counter["name"]) => name)
  .handler(
    async ({ data: name }) =>
      await prisma.counter.delete({
        where: { name },
      }),
  );

export const useMutations = () => {
  const { data, refetch } = useQuery<Counter[]>({
    queryKey: ["counters"],
    queryFn: () => getAllCounters(),
    refetchInterval: 5000,
  });

  const { mutateAsync: insert } = useMutation({
    mutationFn: (name: Counter["name"]) => createCounter({ data: name }),
    onSuccess: () => refetch(),
  });

  const { mutateAsync: update } = useMutation({
    mutationFn: (name: Counter["name"]) => incrementCounter({ data: name }),
    onSuccess: () => refetch(),
  });

  const { mutateAsync: remove } = useMutation({
    mutationFn: (name: Counter["name"]) => deleteCounter({ data: name }),
    onSuccess: () => refetch(),
  });

  return {
    data,
    insert,
    update,
    remove,
  };
};
