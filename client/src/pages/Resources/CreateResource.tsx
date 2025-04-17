import ErrorBoundary from "@/components/ErrorBoundary";
import CreateResourceWrapper from "./CreateResourceWrapper";

const CreateResource = () => {
  return (
    <ErrorBoundary>
      <CreateResourceWrapper />
    </ErrorBoundary>
  );
};

export default CreateResource;