import ErrorBoundary from "@/components/ErrorBoundary";
import JournalListWrapper from "./JournalListWrapper";

const JournalList = () => {
  return (
    <ErrorBoundary>
      <JournalListWrapper />
    </ErrorBoundary>
  );
};

export default JournalList;
