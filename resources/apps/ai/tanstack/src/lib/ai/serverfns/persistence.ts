import { createServerFn } from "@tanstack/react-start";
import type { ModelMessage } from "@tanstack/ai";

import { prisma } from "#/server/prisma";
import type { Thread } from "#/generated/prisma/client";

export const loadThread = createServerFn()
  .validator((id: Thread["id"]) => id)
  .handler(async ({ data: id }) => {
    const messages = await prisma.message.findMany({
      where: { threadId: id },
      orderBy: { sequence: "asc" },
    });

    return messages.map((message) => message.data as unknown as ModelMessage);
  });

export const saveThread = createServerFn({ method: "POST" })
  .validator((data: Pick<Thread, "id" | "messsages">) => data)
  .handler(async ({ data }) => {
    await prisma.$transaction(async (tx) => {
      await tx.thread.upsert({
        where: { id: data.id },
        create: { id: data.id },
        update: {},
      });

      await tx.message.deleteMany({
        where: { threadId: data.id },
      });

      if (data.messages.length) {
        await tx.message.createMany({
          data: data.messages.map((message, sequence) => ({
            threadId: data.id,
            sequence,
            data: message,
          })),
        });
      }
    });
  });
