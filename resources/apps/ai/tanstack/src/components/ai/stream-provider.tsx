import { createContext, useContext, type ReactNode } from "react";
import {
  useChat,
  fetchServerSentEvents,
  sessionStoragePersistence,
} from "@tanstack/ai-react";
import { createStore } from "@tanstack/react-store";

import { DEFAULT_MODEL } from "#/agents/models";
import type { SelectableModel, ReasoningEffort } from "#/lib/ai/types";
import type { Thread } from "#/generated/prisma/client";

type ChatProviderProps = {
  children: ReactNode;
  threadId: string;
  model: SelectableModel;
  reasoning: ReasoningEffort;
};

const ChatContext = createContext<ReturnType<typeof useChat> | null>(null);

export function ChatProvider({
  children,
  threadId,
  model,
  reasoning,
}: ChatProviderProps) {
  const chat = useChat({
    threadId,
    connection: fetchServerSentEvents("/api/ai/chat"),
    forwardedProps: { model, reasoning },
    persistence: true, // to keep the chat in memory and persist in the database (via the persistence adapter)
    // persistence: sessionStoragePersistence(), // to keep the chat in browser (tab) session storage ONLY
  });

  return <ChatContext.Provider value={chat}>{children}</ChatContext.Provider>;
}

export function useChatContext() {
  const chat = useContext(ChatContext);

  if (!chat) {
    throw new Error("useChatContext must be used within ChatProvider");
  }

  return chat;
}

type ThreadsStore = {
  current: Thread;
  model: SelectableModel;
  reasoning: ReasoningEffort;
};

export const store = createStore<ThreadsStore>({
  current: {
    id: crypto.randomUUID(),
    messages: [],
    title: "New chat",
    createdAt: new Date(),
    updatedAt: new Date(),
  } as Thread,
  model: DEFAULT_MODEL,
  reasoning: "minimal",
});

export const actions = {
  setThread(thread: Thread) {
    store.setState((prev) => ({
      ...prev,
      current: thread ?? prev.current,
    }));
  },

  setModel(model: SelectableModel): void {
    store.setState((prev) => ({
      ...prev,
      model: model ?? prev.model,
    }));
  },

  setReasoning(reasoning: ReasoningEffort): void {
    store.setState((prev) => ({
      ...prev,
      reasoning: reasoning ?? prev.reasoning,
    }));
  },
};
