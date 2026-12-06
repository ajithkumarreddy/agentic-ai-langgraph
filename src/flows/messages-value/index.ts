import {
  END,
  MessagesValue,
  START,
  StateGraph,
  StateSchema,
} from "@langchain/langgraph";
import { AIMessage, HumanMessage } from "langchain";

// graph state
const GraphState = new StateSchema({
  messages: MessagesValue,
});

// nodes
const generateResponse = (state: typeof GraphState.State) => {
  const lastMessage = state.messages.at(-1);

  console.log("User message:", lastMessage?.content);

  return {
    messages: [new AIMessage("LangGraph helps build stateful AI workflows.")],
  };
};

// graph
const workflow = new StateGraph(GraphState)
  .addNode("generate_response", generateResponse)
  .addEdge(START, "generate_response")
  .addEdge("generate_response", END);

const app = workflow.compile();

// main function
async function main() {
  const result = await app.invoke({
    messages: [new HumanMessage("What is LangGraph?")],
  });

  console.log("\nConversation:");

  for (const message of result.messages) {
    console.log(`${message.type}: ${message.content}`);
  }
}

main().catch(console.error);
