import ErrorBoundary from "@/components/ErrorBoundary";
import ResourceListWrapper from "./ResourceListWrapper";

const ResourceList = () => {
  return (
    <ErrorBoundary>
      <ResourceListWrapper />
    </ErrorBoundary>
  );
};

export default ResourceList;
