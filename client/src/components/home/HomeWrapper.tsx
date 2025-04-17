import React from 'react';
import { useTranslation } from "react-i18next";
import HeroSection from "@/components/home/HeroSection";
import FeaturesGrid from "@/components/home/FeaturesGrid";
import LatestArticles from "@/components/home/LatestArticles";
import HotQuestions from "@/components/home/HotQuestions";
import ActiveCommunities from "@/components/home/ActiveCommunities";
import RecommendedResources from "@/components/home/RecommendedResources";
import JoinCTA from "@/components/home/JoinCTA";
import ErrorBoundary from "@/components/ErrorBoundary";

const HomeWrapper = () => {
  // Simplified components without context dependencies
  return (
    <>
      <ErrorBoundary>
        <HeroSection />
      </ErrorBoundary>
      
      <ErrorBoundary>
        <FeaturesGrid />
      </ErrorBoundary>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        <ErrorBoundary>
          <LatestArticles />
        </ErrorBoundary>
        
        <div className="space-y-8">
          <ErrorBoundary>
            <HotQuestions />
          </ErrorBoundary>
          
          <ErrorBoundary>
            <ActiveCommunities />
          </ErrorBoundary>
          
          <ErrorBoundary>
            <RecommendedResources />
          </ErrorBoundary>
        </div>
      </div>
      
      <ErrorBoundary>
        <JoinCTA />
      </ErrorBoundary>
    </>
  );
};

export default HomeWrapper;