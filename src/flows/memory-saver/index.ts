import {
  END,
  MemorySaver,
  MessagesValue,
  START,
  StateGraph,
  StateSchema,
} from "@langchain/langgraph";
import { HumanMessage, SystemMessage } from "langchain";
import model from "../../model/index.js";

// graph state
const GraphState = new StateSchema({
  messages: MessagesValue,
});

// nodes
const generateResponse = async (state: typeof GraphState.State) => {
  console.log("\nMessages received by LLM:");

  for (const message of state.messages) {
    console.log(`${message.getType()}: ${message.content}`);
  }

  const response = await model.invoke([
    new SystemMessage(
      "You are a helpful technical assistant. " +
        "Remember the conversation context and answer follow-up questions.",
    ),
    ...state.messages,
  ]);

  return {
    messages: [response],
  };
};

// graph
const workflow = new StateGraph(GraphState)
  .addNode("generate_response", generateResponse)
  .addEdge(START, "generate_response")
  .addEdge("generate_response", END);

// checkpointer
const checkpointer = new MemorySaver();

// compile graph with checkpointer
const app = workflow.compile({
  checkpointer,
});

// thread config
const config = {
  configurable: {
    thread_id: "conversation-001",
  },
};

// main function
async function chat(question: string) {
  const result = await app.invoke(
    {
      messages: [new HumanMessage(question)],
    },
    config,
  );

  const lastMessage = result.messages.at(-1);

  console.log("\nAssistant:", lastMessage?.content);
}

// conversational chat
async function main() {
  await chat("My name is Ajith. I am learning LangGraph.");

  await chat("What am I learning?");

  await chat("What is my name?");
}

main().catch(console.error);
