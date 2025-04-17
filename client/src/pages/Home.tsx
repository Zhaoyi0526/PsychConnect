import { useTranslation } from "react-i18next";
import HeroSection from "@/components/home/HeroSection";
import FeaturesGrid from "@/components/home/FeaturesGrid";
import LatestArticles from "@/components/home/LatestArticles";
import HotQuestions from "@/components/home/HotQuestions";
import ActiveCommunities from "@/components/home/ActiveCommunities";
import RecommendedResources from "@/components/home/RecommendedResources";
import JoinCTA from "@/components/home/JoinCTA";
import { useAuth } from "@/context/AuthContext";

const Home = () => {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();

  return (
    <>
      <HeroSection />
      <FeaturesGrid />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        <LatestArticles />
        
        <div className="space-y-8">
          <HotQuestions />
          <ActiveCommunities />
          <RecommendedResources />
        </div>
      </div>
      
      {!isAuthenticated && <JoinCTA />}
    </>
  );
};

export default Home;
