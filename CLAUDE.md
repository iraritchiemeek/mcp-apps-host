@AGENTS.md

# Commands

- `pnpm dev` — Start Next.js dev server
- `pnpm build` — Production build
- `pnpm lint` — ESLint (full)
- `pnpm lint:quick` — oxlint (sub-1s, correctness-focused)
- `pnpm type-check` — TypeScript type checking
- `pnpm format` — Prettier auto-format
- `pnpm format:check` — Prettier check only
- `pnpm knip` — Dead code / unused dependency detection
- `pnpm check` — Full suite: type-check + oxlint + format:check

## Workflow Rules

1. **After every edit:** Run `pnpm lint:quick` to catch errors immediately.
2. **After every round of changes:** Run `pnpm type-check` to verify type safety.
3. **Before committing:** Run `pnpm check` (type-check + lint + format:check).
4. **Scope discipline:** Touch the minimum files necessary. Do not refactor, improve, or clean up unrelated code.
5. **One concern per commit:** Separate functional changes from formatting/lint fixes.

## Code Patterns

### Wrong vs Right: Indexed Access

`noUncheckedIndexedAccess` is enabled — array/object index access returns `T | undefined`.

```typescript
// WRONG: assumes array element exists
const first = items[0].name;

// RIGHT: guard the access
const first = items[0];
if (!first) throw new Error("Expected at least one item");
return first.name;
```

### Wrong vs Right: Client Components

```typescript
// WRONG: missing "use client" directive in component using hooks
import { useState } from "react";
export default function Counter() { ... }

// RIGHT: add "use client" at the top of the file
"use client";
import { useState } from "react";
export default function Counter() { ... }
```

### Wrong vs Right: AI SDK Route Handler

```typescript
// WRONG: using deprecated API patterns
import { OpenAIStream, StreamingTextResponse } from "ai";

// RIGHT: use current AI SDK patterns
import { streamText, convertToModelMessages, type UIMessage } from "ai";
import { anthropic } from "@ai-sdk/anthropic";

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();
  const result = streamText({
    model: anthropic("claude-sonnet-4-6"),
    messages: await convertToModelMessages(messages),
  });
  return result.toUIMessageStreamResponse();
}
```

## Known Quality Patterns

- `import "./globals.css"` in layout.tsx — side-effect import, oxlint `import/no-unassigned-import` is disabled for this reason
- `tailwindcss` and `postcss` are in `knip.json` ignoreDependencies — they're consumed by PostCSS config, not directly imported
- ESLint is kept for Next.js-specific rules (core-web-vitals, typescript); oxlint handles general correctness
