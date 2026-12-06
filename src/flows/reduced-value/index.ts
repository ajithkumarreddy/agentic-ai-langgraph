import {
  ReducedValue,
  START,
  END,
  StateGraph,
  StateSchema,
} from "@langchain/langgraph";
import z from "zod";

// graph state
const GraphState = new StateSchema({
  question: z.string().default(""),
  messages: new ReducedValue(
    z.array(z.string()).default(() => []),
    {
      reducer: (current, update) => [...current, ...update],
    },
  ),
});

// nodes
const userNode = async (state: typeof GraphState.State) => {
  return {
    messages: [`User: ${state.question}`],
  };
};

const assistantNode = async (state: typeof GraphState.State) => {
  const answer = "LangGraph is a framework for building stateful workflows.";

  return {
    messages: [`Assistant: ${answer}`],
  };
};

// graph
const workflow = new StateGraph(GraphState)
  .addNode("user_node", userNode)
  .addNode("assistant_node", assistantNode)
  .addEdge(START, "user_node")
  .addEdge("user_node", "assistant_node")
  .addEdge("assistant_node", END);

const app = workflow.compile();

// main function
async function main() {
  const result = await app.invoke({
    question: "What is langgraph?",
  });

  console.log("Final state: ", result);
}

main().catch(console.error);
