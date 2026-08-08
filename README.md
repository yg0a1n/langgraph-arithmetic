# langgraph-arithmetic

A minimal [LangGraph](https://langchain-ai.github.io/langgraphjs/) example: an agent that
answers arithmetic questions by calling tools, exposed over HTTP and inspectable in LangGraph
Studio.

Small on purpose — the point is the **shape of the graph**, not the maths. It's a working
skeleton to start from when building a tool-calling agent.

## What it does

The graph has two nodes and loops between them:

```
__start__ → llmCall ⇄ tools → __end__
```

- **`llmCall`** sends the conversation to the model (`gpt-4o`, via `@langchain/openai`) with
  the arithmetic tools bound to it.
- **`tools`** runs whatever tool calls the model asked for and appends the results to the
  conversation.
- A conditional edge sends the result back to `llmCall` as long as the model keeps requesting
  tools, and ends the run when it stops.

Four arithmetic tools are defined in `src/utils/tools.ts` — add, subtract, multiply, divide —
each with a typed schema (`zod`).

> **Known issue:** addition is currently unreachable — the `add` tool is declared under the
> name `multiply`, so it never reaches the model. See [#1](https://github.com/yg0a1n/langgraph-arithmetic/issues/1).

On top of the graph, `src/agent.ts` starts a [Hono](https://hono.dev/) server on port **3000**
exposing one route:

| Route | What it does |
|---|---|
| `GET /workflow` | Runs the graph and returns the full message history as JSON |

The prompt that route runs is hardcoded in `src/agent.ts` (`"Multiply 3 and 4"`) — change it
there to try something else.

## Requirements

- **Node.js 20** (the version declared in `langgraph.json`)
- **pnpm**
- An **OpenAI API key** — [platform.openai.com](https://platform.openai.com/api-keys)
- Optionally a **LangSmith API key** for tracing — [smith.langchain.com](https://smith.langchain.com/)

## Setup

```bash
pnpm install
cp .env.example .env
```

Then fill in `.env`:

| Variable | Required | Role |
|---|---|---|
| `OPENAI_API_KEY` | yes | Calls to `gpt-4o` |
| `LANGSMITH_TRACING` | no | Set to `true` to send traces to LangSmith |
| `LANGSMITH_ENDPOINT` | no | LangSmith endpoint, e.g. `https://api.smith.langchain.com` |
| `LANGSMITH_API_KEY` | no | LangSmith API key |
| `LANGSMITH_PROJECT` | no | Project the traces are grouped under |

## Run

```bash
pnpm build
```

`build` runs `tsc && node dist/agent.js`: it compiles **and starts the server**, so this one
command also runs the agent — and calling `/workflow` will hit the OpenAI API.

```bash
curl http://localhost:3000/workflow
```

## LangGraph Studio

`langgraph.json` exposes the graph under the name `agent` (`./src/agent.ts:graph`), so it can
be opened in Studio:

```bash
npx @langchain/langgraph-cli@latest dev
```

Then open [Studio pointed at the local server](https://smith.langchain.com/studio?baseUrl=http://localhost:2024).

Note that the graph is compiled **without** a checkpointer: the Studio and Cloud APIs add one
themselves. To keep state when running locally, uncomment the `MemorySaver` in `src/agent.ts`.

## Project layout

```
src/
  agent.ts          → builds the graph, wires the tools, serves /workflow
  utils/
    llm.ts          → the ChatOpenAI model (gpt-4o)
    tools.ts        → the four arithmetic tools
    nodes.ts        → llmCall and tools node factories, plus the routing function
    state.ts        → re-export of MessagesAnnotation (the conversation state)
langgraph.json      → graph declaration for the LangGraph CLI and Studio
```

## More

More LangChain and LangGraph templates: `npm create langgraph`
