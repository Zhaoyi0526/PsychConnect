import ErrorBoundary from "@/components/ErrorBoundary";
import CommunityListWrapper from "./CommunityListWrapper";

const CommunityList = () => {
  return (
    <ErrorBoundary>
      <CommunityListWrapper />
    </ErrorBoundary>
  );
};

export default CommunityList;
