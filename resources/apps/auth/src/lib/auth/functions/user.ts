/*

Reference doc for CRUD: https://www.prisma.io/docs/orm/v7/prisma-client/queries/crud#get-record-by-id-or-unique-field

Example use

* import { useMutations as useUserMutations } from "#/lib/prisma/functions/user";
import { Button } from "#/components/ui/button";

export function Component() {
*  const { data: users, update: updateUser } = useUserMutations();

  return (
    <>
      {!users ? (
        ...
      ) : (
        <>
          {users.map((user) => {
            ...
          })}
        </>
      )}

*     <Button onPointerDown={() => updateUser(SAMPLE_USER_ID)}>
        Update User ({SAMPLE_USER_NAME})
      </Button>
    </>
  );
}

*/

import { createServerFn } from "@tanstack/react-start";
import { useMutation, useQuery } from "@tanstack/react-query";
import { prisma } from "#/lib/prisma/server";
import type { User } from "#/generated/prisma/client";

type UserInputs = Pick<User, "name" | "email">;

export const getAllUsers = createServerFn({
  method: "GET",
}).handler(async () => await prisma.user.findMany());

export const getUser = createServerFn({
  method: "GET",
})
  .validator((id: User["id"]) => id)
  .handler(
    async ({ data: id }) =>
      await prisma.user.findUnique({
        where: { id },
      }),
  );

const createUser = createServerFn({
  method: "POST",
})
  .validator((data: UserInputs) => data)
  .handler(
    async ({ data: { name, email } }) =>
      await prisma.user.create({
        data: { name: name, email: email },
      }),
  );

const updateUser = createServerFn({
  method: "POST",
})
  .validator((data: { id: User["id"]; inputs: UserInputs }) => data)
  .handler(
    async ({ data: { id, inputs } }) =>
      await prisma.user.update({
        where: { id },
        data: inputs,
      }),
  );

const deleteUser = createServerFn({
  method: "POST",
})
  .validator((id: User["id"]) => id)
  .handler(
    async ({ data: id }) =>
      await prisma.user.delete({
        where: { id },
      }),
  );

export const useMutations = () => {
  const { data, refetch } = useQuery<User[]>({
    queryKey: ["counters"],
    queryFn: () => getAllUsers(),
    refetchInterval: 5000,
  });

  const { mutateAsync: insert } = useMutation({
    mutationFn: ({ name, email }: UserInputs) =>
      createUser({ data: { name: name ?? "New User", email } }),
    onSuccess: () => refetch(),
  });

  const { mutateAsync: update } = useMutation({
    mutationFn: (id: User["id"]) => updateUser({ data: id }),
    onSuccess: () => refetch(),
  });

  const { mutateAsync: remove } = useMutation({
    mutationFn: (id: User["id"]) => deleteUser({ data: id }),
    onSuccess: () => refetch(),
  });

  return {
    data,
    insert,
    update,
    remove,
  };
};
