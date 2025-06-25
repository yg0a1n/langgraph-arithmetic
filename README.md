# langgraph-arithmetic

## Required API Keys

To use this application, you need:

- **OpenAI API Key**: Create your key at [OpenAI Platform](https://platform.openai.com/api-keys)
- **LangSmith API Key**: Get your key at [LangSmith](https://smith.langchain.com/)

## Environment Setup

1. Copy the sample environment file:
   ```bash
   cp .env.sample .env
   ```
2. Fill in your `.env` file with your credentials:
   ```bash
   OPENAI_API_KEY=sk-...         # Your OpenAI key
   LANGCHAIN_API_KEY=ls_...      # Your LangSmith key
   LANGCHAIN_ENDPOINT=https://api.smith.langchain.com  # LangSmith endpoint
   LANGCHAIN_PROJECT=default     # Your LangSmith project name
   ```

## Build & Launch

```bash
pnpm install
pnpm run build
npx @langchain/langgraph-cli@latest dev
```

- `pnpm run build` compiles the TypeScript sources.
- `npx @langchain/langgraph-cli@latest dev` starts the local dev server for your graph.

## LangSmith & LangGraph Studio

- Access your graph in LangSmith Studio: [LangSmith Studio](https://smith.langchain.com/studio?baseUrl=http://localhost:2024)
- To track or visualize runs, ensure your `.env` is configured. Integration is automatic with LangChain/LangGraph tools.

## More

Find more LangChain/LangGraph templates: `npm create langgraph`
