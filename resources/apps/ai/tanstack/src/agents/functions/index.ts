// import { createOpenaiChat } from "@tanstack/ai-openai";
// import { createAnthropicChat } from "@tanstack/ai-anthropic";
import { createCloudflareText } from "@tanstack/ai-cloudflare";
import { createOpenRouterText } from "@tanstack/ai-openrouter";

import { DEFAULT_MODEL, LIST_OF_MODELS } from "#/agents/models";

export function getAgent(chefSlug?: string) {
  const model = LIST_OF_MODELS.find(
    ({ metadata }) => metadata.chefSlug === chefSlug,
  );
  const { providers } = model ?? DEFAULT_MODEL;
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
      // case "microsoft foundry":
      //   if (chefSlug === "anthropic") {
      //     return createAnthropicChat(
      //       // @ts-expect-error
      //       id,
      //       process.env.AZURE_OPENAI_API_KEY!,
      //       {
      //         baseURL: `${process.env.AZURE_AI_ENDPOINT}/anthropic`,
      //       },
      //     );
      //   }

      //   return createOpenaiChat(
      //     // @ts-expect-error
      //     id,
      //     process.env.AZURE_OPENAI_API_KEY!,
      //     {
      //       baseURL: `${process.env.AZURE_AI_ENDPOINT}/openai/v1`,
      //     },
      //   );
    }
  })();

  return adapter;
}
