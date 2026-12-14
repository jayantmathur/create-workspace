// Reference doc for CRUD: https://www.prisma.io/docs/orm/v7/prisma-client/queries/crud#get-record-by-id-or-unique-field

import { createServerFn } from "@tanstack/react-start";
import { useMutation, useQuery } from "@tanstack/react-query";
import { prisma } from "#/lib/db/prisma";
import type { CounterModel } from "#/generated/prisma/models";

/*

Example use

import { createFileRoute } from "@tanstack/react-router";
* import { useMutations } from "#/lib/db/serverfns/counter";

export const Route = createFileRoute("/")({
  component: Home,
*  loader: async () => {
*    return { counters: await getAllCounters() };
*  },
});

function Home() {
*  const { counters: fetchedCounters } = Route.useLoaderData();

*  const { data: counters } = useQuery({
*    queryKey: ["counters"],
*    queryFn: () => getAllCounters(),
*    initialData: fetchedCounters,
*    refetchInterval: 5000,
*  });

*  const queryClient = useQueryClient();

  const handleIncrement = async (name: string) => {
*    const incrementer = useMutation({
*      mutationFn: (name: string) => incrementCounter({ data: name }),
*      onSuccess: () =>
*        queryClient.invalidateQueries({ queryKey: ["counters"] }),
    });

*    const updatedCounter = incrementer.mutate(name);
    console.log("Updated Counter", updatedCounter);
  };
}


*/

export const getAllCounters = createServerFn({
  method: "GET",
}).handler(async () => await prisma.counter.findMany());

export const getCounter = createServerFn({
  method: "GET",
})
  .validator((name: string) => name)
  .handler(
    async ({ data: name }) =>
      await prisma.counter.findUnique({
        where: { name },
      }),
  );

const incrementCounter = createServerFn({
  method: "POST",
})
  .validator((name: string) => name)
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
  .validator((name?: string) => name)
  .handler(
    async ({ data: name }) =>
      await prisma.counter.create({
        data: { name: name ?? "New Counter" },
      }),
  );

const deleteCounter = createServerFn({
  method: "POST",
})
  .validator((name: string) => name)
  .handler(
    async ({ data: name }) =>
      await prisma.counter.delete({
        where: { name },
      }),
  );

export const useMutations = () => {
  const { data, refetch } = useQuery<CounterModel[]>({
    queryKey: ["counters"],
    queryFn: () => getAllCounters(),
    refetchInterval: 5000,
  });

  const { mutate: add } = useMutation({
    mutationFn: (name: string) => createCounter({ data: name }),
    onSuccess: () => refetch(),
  });

  const { mutate: increment } = useMutation({
    mutationFn: (name: string) => incrementCounter({ data: name }),
    onSuccess: () => refetch(),
  });

  const { mutate: remove } = useMutation({
    mutationFn: (name: string) => deleteCounter({ data: name }),
    onSuccess: () => refetch(),
  });

  return {
    data,
    add,
    increment,
    remove,
  };
};
