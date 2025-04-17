import ErrorBoundary from "@/components/ErrorBoundary";
import HomeWrapper from "@/components/home/HomeWrapper";

const Home = () => {
  return (
    <ErrorBoundary>
      <HomeWrapper />
    </ErrorBoundary>
  );
};

export default Home;
