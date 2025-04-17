import ErrorBoundary from "@/components/ErrorBoundary";
import CreateCommunityWrapper from "./CreateCommunityWrapper";

const CreateCommunity = () => {
  return (
    <ErrorBoundary>
      <CreateCommunityWrapper />
    </ErrorBoundary>
  );
};

export default CreateCommunity;