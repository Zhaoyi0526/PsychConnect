import ErrorBoundary from "@/components/ErrorBoundary";
import QuestionListWrapper from "./QuestionListWrapper";

const QuestionList = () => {
  return (
    <ErrorBoundary>
      <QuestionListWrapper />
    </ErrorBoundary>
  );
};

export default QuestionList;
