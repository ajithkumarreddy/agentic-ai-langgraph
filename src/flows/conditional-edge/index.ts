import { END, START, StateGraph, StateSchema } from "@langchain/langgraph";
import z from "zod";

const GraphState = new StateSchema({
  query: z.string(),
  topic: z.string(),
  response: z.string(),
});

// nodes
const identifyTopic = (state: typeof GraphState.State) => {
  const query = state.query.toLowerCase();

  let topic = "general";

  if (query.includes("payment") || query.includes("invoice")) {
    topic = "billing";
  } else if (
    query.includes("error") ||
    query.includes("bug") ||
    query.includes("technical")
  ) {
    topic = "technical";
  }

  console.log("Identified topic:", topic);

  return {
    topic,
  };
};

const billingAgent = async (state: typeof GraphState.State) => {
  console.log("Executing billing agent");

  return {
    response: "Handling billing-related query",
  };
};

const technicalAgent = async (state: typeof GraphState.State) => {
  console.log("Executing technical agent");

  return {
    response: "Handling technical-related query",
  };
};

const generalAgent = async (state: typeof GraphState.State) => {
  console.log("Executing general agent");

  return {
    response: "Handling general query",
  };
};

// conditional routing
const routeByTopic = (
  state: typeof GraphState.State,
): "billing_agent" | "technical_agent" | "general_agent" => {
  if (state.topic === "billing") {
    return "billing_agent";
  }

  if (state.topic === "technical") {
    return "technical_agent";
  }

  return "general_agent";
};

// graph
const workflow = new StateGraph(GraphState)
  .addNode("identify_topic", identifyTopic)
  .addNode("billing_agent", billingAgent)
  .addNode("payment_agent", technicalAgent)
  .addNode("general_agent", generalAgent)
  // execution
  .addEdge(START, "identify_topic")
  // conditional edge
  .addConditionalEdges("identify_topic", routeByTopic, [
    "billing_agent",
    "payment_agent",
    "general_agent",
  ])
  .addEdge("billing_agent", END)
  .addEdge("payment_agent", END)
  .addEdge("general_agent", END);

const app = workflow.compile();

// main function
async function main() {
  const result = await app.invoke({
    query: "I have an issue with my payment",
  });

  console.log("Final state: ", result);
}

main().catch(console.error);
