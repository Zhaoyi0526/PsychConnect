import ErrorBoundary from "@/components/ErrorBoundary";
import AskQuestionWrapper from "./AskQuestionWrapper";

const AskQuestion = () => {
  return (
    <ErrorBoundary>
      <AskQuestionWrapper />
    </ErrorBoundary>
  );
};

export default AskQuestion;