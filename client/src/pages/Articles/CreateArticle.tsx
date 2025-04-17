import ErrorBoundary from "@/components/ErrorBoundary";
import CreateArticleWrapper from "./CreateArticleWrapper";

const CreateArticle = () => {
  return (
    <ErrorBoundary>
      <CreateArticleWrapper />
    </ErrorBoundary>
  );
};

export default CreateArticle;