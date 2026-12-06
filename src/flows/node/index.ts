import { END, START, StateGraph, StateSchema } from "@langchain/langgraph";
import z from "zod";
import model from "../../model/index.js";

// graph state
const GraphState = new StateSchema({
  question: z.string(),
  topic: z.string(),
  answer: z.string(),
});

// nodes - sync and async
const identifyTopic = (state: typeof GraphState.State) => {
  console.log("Identify Topic Node:", state.question);

  return {
    topic: "LangGraph",
  };
};

const generateAnswer = async (state: typeof GraphState.State) => {
  // async node with LLM invoke
  console.log("Generate Answer Node:", state.topic);

  const response = await model.invoke([
    {
      role: "user",
      content: `Answer this question: ${state.question}`,
    },
  ]);

  return {
    answer: response.content.toString(),
  };
};

// graph
const workflow = new StateGraph(GraphState)
  .addNode("identify_topic", identifyTopic)
  .addNode("generate_answer", generateAnswer)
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
