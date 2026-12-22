/*

Reference doc for CRUD: https://www.prisma.io/docs/orm/v7/prisma-client/queries/crud#get-record-by-id-or-unique-field

Example use

* import { useMutations as useThreadMutations } from "#/lib/ai/serverfns/threads";
import { Button } from "#/components/ui/button";

export function Component() {
*  const { data: threads, insert: upsertThread } = useThreadMutations();

  return (
    <>
      {!threads ? (
        ...
      ) : (
        <>
          {threads.map((thread) => {
            ...
          })}
        </>
      )}

*     <Button onPointerDown={() => upsertThread({ id, title, userId })}>
        Update Thread ({SAMPLE_THREAD_NAME})
      </Button>
    </>
  );
}

*/

import { createServerFn } from "@tanstack/react-start";
import { useMutation, useQuery } from "@tanstack/react-query";
import { prisma } from "#/server/prisma";
import type { Thread } from "#/generated/prisma/client";

export const getAllThreads = createServerFn({
  method: "GET",
}).handler(
  async () =>
    await prisma.thread.findMany({
      where: {
        NOT: {
          id: {
            contains: "subagent",
          },
        },
      },
    }),
);

export const getThread = createServerFn({
  method: "GET",
})
  .validator((id: Thread["id"]) => id)
  .handler(
    async ({ data: id }) =>
      await prisma.thread.findUnique({
        where: { id },
      }),
  );

const upsertThread = createServerFn({
  method: "POST",
})
  .validator((data: Pick<Thread, "id" | "title">) => data)
  .handler(
    async ({ data: { id, title } }) =>
      await prisma.thread.upsert({
        where: { id },
        create: {
          title: title,
        },
        update: {
          title: title,
        },
      }),
  );

const deleteThread = createServerFn({
  method: "POST",
})
  .validator((id: Thread["id"]) => id)
  .handler(
    async ({ data: id }) =>
      await prisma.thread.delete({
        where: { id },
      }),
  );

export const useMutations = () => {
  const { data, refetch } = useQuery<Thread[]>({
    queryKey: ["threads"],
    queryFn: () => getAllThreads(),
    refetchInterval: 5000,
  });

  const { mutateAsync: upsert } = useMutation({
    mutationFn: ({
      id,
      title,
      // userId,
    }: Pick<Thread, "id" | "title">) =>
      upsertThread({
        data: {
          id: id,
          title: title?.trim().slice(0, 200) ?? "New Thread",
          // userId: userId
        },
      }),
    onSuccess: () => refetch(),
  });

  const { mutateAsync: remove } = useMutation({
    mutationFn: (id: Thread["id"]) => deleteThread({ data: id }),
    onSuccess: () => refetch(),
  });

  return {
    data,
    insert: upsert,
    update: upsert,
    upsert,
    remove,
  };
};
