import { ToolMessage } from '@langchain/core/messages';
import { MessagesAnnotation } from "./state.js";

// LLM with tools: must have an invoke method accepting an array of messages
// and returning a Promise of the LLM result
export type LlmWithTools = {
  invoke(messages: any[]): Promise<any>;
};

// Tools by name: each tool must have an async invoke method
export type ToolsByName = Record<string, { invoke: (args: any) => Promise<any> }>;

function hasToolCalls(msg: any): msg is { tool_calls: any[] } {
  return Array.isArray(msg?.tool_calls);
}

// Factory for the LLM node
function makeLlmCall(llmWithTools: LlmWithTools) {
  return async function llmCall(state: typeof MessagesAnnotation.State) {
    const result = await llmWithTools.invoke([
      {
        role: "system",
        content: "You are a helpful assistant tasked with performing arithmetic on a set of inputs."
      },
      ...state.messages,
    ]);
    return { messages: [result] };
  }
}

// Factory for the tool node
function makeToolNode(toolsByName: ToolsByName) {
  return async function toolNode(state: typeof MessagesAnnotation.State) {
    const results: ToolMessage[] = [];
    const lastMessage = state.messages[state.messages.length - 1];
    if (hasToolCalls(lastMessage) && lastMessage.tool_calls.length) {
      for (const toolCall of lastMessage.tool_calls) {
        const tool = toolsByName[toolCall.name];
        const observation = await tool.invoke(toolCall.args);
        results.push(
          new ToolMessage({
            content: String(observation),
            tool_call_id: toolCall.id,
          })
        );
      }
    }
    return { messages: results };
  }
}

// Conditional edge function for routing
function shouldContinue(state: typeof MessagesAnnotation.State) {
  const messages = state.messages;
  const lastMessage = messages[messages.length - 1];
  if (hasToolCalls(lastMessage) && lastMessage.tool_calls.length) {
    return "Action";
  }
  return "__end__";
}

export { makeLlmCall, makeToolNode, shouldContinue };
