import type { ChatInterrupt, ToolCallPart } from "@tanstack/ai-client";
import { TerminalIcon } from "lucide-react";
import { TraceLine, TraceIcon, TraceTitle } from "#/components/ui/trace";
import { Button } from "#/components/ui/button";
import {
  Item,
  ItemMedia,
  ItemContent,
  ItemTitle,
  ItemDescription,
  ItemActions,
} from "#/components/ui/item";
import { Badge } from "#/components/ui/badge";

function parseArguments(value: unknown): Record<string, unknown> | null {
  let parsed = value;

  if (typeof value === "string") {
    try {
      parsed = JSON.parse(value);
    } catch {
      return null;
    }
  }

  return typeof parsed === "object" && parsed !== null
    ? (parsed as Record<string, unknown>)
    : null;
}

export function ToolCall({
  toolcall,
  interrupt,
}: {
  toolcall: ToolCallPart;
  interrupt?: ChatInterrupt;
}) {
  const { state, id, name, approval, input } = toolcall;

  const args = parseArguments(toolcall.arguments);
  const argumentName = typeof args?.["name"] === "string" ? args["name"] : null;

  if (!approval)
    return (
      <TraceLine status={state !== "complete" ? "running" : undefined}>
        <TraceIcon>
          <TerminalIcon />
        </TraceIcon>
        <TraceTitle>
          {state === "complete" ? "Ran" : "Running"} {name}
        </TraceTitle>
        {argumentName && <Badge>{argumentName}</Badge>}
      </TraceLine>
    );

  if (state === "approval-requested" && interrupt && interrupt.canResolve) {
    return (
      <Item key={id} variant="outline" size="sm">
        <ItemMedia variant="icon">
          <TerminalIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Run {name}?</ItemTitle>
          <ItemDescription className="flex flex-col">
            <span>Tool Parameters</span>
            <code>{JSON.stringify(input, null, 2)}</code>
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button
            size="sm"
            variant="outline"
            onPointerDown={() => interrupt.resolveInterrupt(false)}
            disabled={!interrupt.canResolve}
          >
            Deny
          </Button>
          <Button
            size="sm"
            onPointerDown={() => interrupt.resolveInterrupt(true)}
            disabled={!interrupt.canResolve}
          >
            Approve
          </Button>
        </ItemActions>
      </Item>
    );
  }

  const status =
    state === "approval-requested"
      ? "pending"
      : state === "error"
        ? "error"
        : state === "approval-responded" && !approval?.approved
          ? "denied"
          : state === "complete"
            ? "ran"
            : "running";

  return (
    <TraceLine
      status={(status as "error" | "pending" | "running") ?? undefined}
    >
      <TraceIcon>
        <TerminalIcon />
      </TraceIcon>
      <TraceTitle>
        {status.toUpperCase()}: {name}
      </TraceTitle>
    </TraceLine>
  );
}
