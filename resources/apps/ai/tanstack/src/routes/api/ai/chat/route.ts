import { createFileRoute } from "@tanstack/react-router";
import {
  chat,
  chatParamsFromRequest,
  // decide,
  // subagentRoute,
  toServerSentEventsResponse,
} from "@tanstack/ai";

import { createOpenaiChat } from "@tanstack/ai-openai";
import { createOpenRouterText } from "@tanstack/ai-openrouter";
import { createAnthropicChat } from "@tanstack/ai-anthropic";
import { createCloudflareText } from "@tanstack/ai-cloudflare";
// import { typesafeDecider } from "@tanstack/ai-typesafe";

import { withPersistence, reconstructChat } from "@tanstack/ai-persistence";

import {
  persistence,
  //  ownsThread
} from "#/lib/ai/persistence";
// import { checkAuth } from "#/lib/auth/server";
import type { SelectableModel, ReasoningEffort } from "#/lib/ai/types";

import SYSTEM_PROMPT from "#/agents/prompts/system.md?raw";
import { DEFAULT_MODEL } from "#/agents/models";
import { skillsMiddleware } from "#/agents/skills/provider";
import { toolsSelector } from "#/agents/tools/provider";
// import { subAgentSelector } from "#/agents/subagents/provider";

export const Route = createFileRoute("/api/ai/chat")({
  server: {
    handlers: {
      GET,
      POST,
    },
  },
});

async function POST({ request }: { request: Request }) {
  const params = await chatParamsFromRequest(request);
  const { messages, threadId, runId, parentRunId, resume, forwardedProps } =
    params;
  const { model, reasoning } = forwardedProps as {
    model: SelectableModel;
    reasoning: ReasoningEffort;
  };

  const {
    metadata: { chefSlug },
    providers,
  } = model ?? DEFAULT_MODEL;
  const { id, inference } = providers[0];

  const adapter = (() => {
    switch (inference) {
      case "openrouter":
        return createOpenRouterText(
          // @ts-expect-error
          id,
          process.env.OPENROUTER_API_KEY!,
          {
            baseURL: process.env.OPENROUTER_BASE_URL!,
          },
        );
      case "cloudflare":
        return createCloudflareText(id, {
          accountId: process.env.CLOUDFLARE_ACCOUNT_ID!,
          apiKey: process.env.CLOUDFLARE_API_KEY!,
        });
      case "microsoft foundry":
        if (chefSlug === "anthropic") {
          return createAnthropicChat(
            // @ts-expect-error
            id,
            process.env.AZURE_OPENAI_API_KEY!,
            {
              baseURL: `${process.env.AZURE_AI_ENDPOINT}/anthropic`,
            },
          );
        }

        return createOpenaiChat(
          // @ts-expect-error
          id,
          process.env.AZURE_OPENAI_API_KEY!,
          {
            baseURL: `${process.env.AZURE_AI_ENDPOINT}/openai/v1`,
          },
        );
    }
  })();

  const stream = chat({
    adapter: adapter,
    messages: messages,
    threadId: threadId,
    runId: runId,
    parentRunId: parentRunId,
    resume: resume,
    systemPrompts: [SYSTEM_PROMPT],
    middleware: [
      withPersistence(persistence),
      skillsMiddleware(["fruit-recommender"]),
    ],
    tools: toolsSelector(["internet_search"]),
    // subagents: {
    //   agents: subAgentSelector(undefined, true),
    //   // strategy: "handoff",
    //   router: async ({ messages, agents, abortSignal }) => {
    //     const state = messages.at(-1);
    //     if (state === undefined) return "main";

    //     const route = subagentRoute(agents);
    //     const result = await decide({
    //       adapter: typesafeDecider("diffusiongemma-26b", {
    //         baseURL: process.env.TYPESAFE_BASE_URL,
    //       }),
    //       state,
    //       questions: route.questions,
    //       abortSignal,
    //     });
    //     const pick = route.pick(result);
    //     return pick;
    //   },
    // },
    // toolExecution: "sequential",
    retry: { maxRetries: 2, maxWaitMs: 300000 },
    reasoning: {
      level: inference === "microsoft foundry" ? "off" : (reasoning ?? "low"),
      summary: true,
    },
  });
  return toServerSentEventsResponse(stream);
}

async function GET({ request }: { request: Request }) {
  // const session = await checkAuth();

  // if (!session.user) {
  //   return new Response("Unauthorized", {
  //     status: 401,
  //   });
  // }

  return reconstructChat(persistence, request, {
    // Without this check, anyone who guesses a thread id can read the thread.
    // authorize: async ({ threadId }: { threadId: string }) =>
    // ownsThread(user.id, threadId),
  });
}
