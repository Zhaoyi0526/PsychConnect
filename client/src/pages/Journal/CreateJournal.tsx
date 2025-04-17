import ErrorBoundary from "@/components/ErrorBoundary";
import CreateJournalWrapper from "./CreateJournalWrapper";

const CreateJournal = () => {
  return (
    <ErrorBoundary>
      <CreateJournalWrapper />
    </ErrorBoundary>
  );
};

export default CreateJournal;