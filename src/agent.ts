import { StateGraph } from "@langchain/langgraph";

import { serve } from "@hono/node-server";
import 'dotenv/config';
import { Hono } from "hono";
import { llm } from "./utils/llm.js";
import { makeLlmCall, makeToolNode, shouldContinue } from "./utils/nodes.js";
import { MessagesAnnotation } from "./utils/state.js";
import { add, divide, multiply, subtract } from "./utils/tools.js";

const tools = [add, subtract, multiply, divide];
const toolsByName = Object.fromEntries(tools.map((tool) => [tool.name, tool]));
const llmWithTools = llm.bindTools(tools);

const llmCall = makeLlmCall(llmWithTools);
const toolNode = makeToolNode(toolsByName);

const builder = new StateGraph(MessagesAnnotation)
  .addNode("llmCall", llmCall)
  .addNode("tools", toolNode)
  .addEdge("__start__", "llmCall")
  .addConditionalEdges("llmCall", shouldContinue, {
    Action: "tools",
    __end__: "__end__",
  })
  .addEdge("tools", "llmCall");
  // .compile();

  export const graph = builder.compile({
    // The LangGraph Studio/Cloud API will automatically add a checkpointer
    // only uncomment if running locally
    // checkpointer: new MemorySaver(),
  });

graph.name = "New Agent";

// Invoke
const messages = [
  {
    role: "user",
    content: "Multiply 3 and 4"
  },
];

const app = new Hono();

app.get("/workflow", async (c) => {
  const result = await graph.invoke(
    { messages },
    { configurable: { thread_id: Date.now().toString() } }
  );
  console.log(result.messages);

  return c.json(result);
});

serve({ fetch: app.fetch, port: 3000 }, (info) => {
  console.log(`🚀 Server running: http://localhost:${info.port}`);
});