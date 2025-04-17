import ErrorBoundary from "@/components/ErrorBoundary";
import ArticleListWrapper from "./ArticleListWrapper";

const ArticleList = () => {
  return (
    <ErrorBoundary>
      <ArticleListWrapper />
    </ErrorBoundary>
  );
};

export default ArticleList;
