import { END, START, StateGraph, StateSchema } from "@langchain/langgraph";
import z from "zod";

// graph state
const GraphState = new StateSchema({
  attempts: z.number(),
  answer: z.string(),
  isComplete: z.boolean(),
});

// nodes
const generateAnswer = (state: typeof GraphState.State) => {
  const attempts = state.attempts + 1;

  console.log(`Generating answer - Attempt ${attempts}`);

  return {
    attempts,
    answer: `Generated answer version ${attempts}`,
  };
};

const checkAnswer = (state: typeof GraphState.State) => {
  console.log("Checking answer:", state.answer);

  const isComplete = state.attempts >= 3;

  console.log("Is complete:", isComplete);

  return {
    isComplete,
  };
};

// conditional routing loop
const routeAfterCheck = (state: typeof GraphState.State) => {
  if (state.isComplete) {
    return END;
  }

  return "generate_answer";
};

// graph
const workflow = new StateGraph(GraphState)
  .addNode("generate_answer", generateAnswer)
  .addNode("check_answer", checkAnswer)
  .addEdge(START, "generate_answer")
  .addEdge("generate_answer", "check_answer")
  // conditional loop check
  .addConditionalEdges("check_answer", routeAfterCheck, [
    "generate_answer",
    END,
  ]);

const app = workflow.compile();

// main function
async function main() {
  const result = await app.invoke(
    {
      attempts: 0,
      answer: "",
      isComplete: false,
    },
    {
      recursionLimit: 10,
    },
  );

  console.log("Final state:", result);
}

main().catch(console.error);
