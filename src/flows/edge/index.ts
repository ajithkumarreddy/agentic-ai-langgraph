import { END, START, StateGraph, StateSchema } from "@langchain/langgraph";
import z from "zod";

// graph state
const GraphState = new StateSchema({
  question: z.string(),
  topic: z.string(),
  answer: z.string(),
});

// Nodes
const identifyTopic = (state: typeof GraphState.State) => {
  console.log("Identify Topic Node:", state.question);

  return {
    topic: "LangGraph",
  };
};

const generateAnswer = (state: typeof GraphState.State) => {
  console.log("Generate Answer Node:", state.topic);

  return {
    answer: `${state.topic} is a framework for building stateful AI workflows.`,
  };
};

// graph
const workflow = new StateGraph(GraphState)
  .addNode("identify_topic", identifyTopic)
  .addNode("generate_answer", generateAnswer)
  // Edge
  .addEdge(START, "identify_topic")
  .addEdge("identify_topic", "generate_answer")
  .addEdge("generate_answer", END);

const app = workflow.compile();

// main function
async function main() {
  const result = await app.invoke({
    question: "What is langgraph?",
  });

  console.log("Final state: ", result);
}

main().catch(console.error);
