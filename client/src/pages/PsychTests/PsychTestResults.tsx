import { useParams, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Clock, Calendar, Brain, MessageCircle } from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import { format } from 'date-fns';

// Import specialized result components
import BigFiveResult from '@/components/Results/BigFiveResult';
import PHQ9Result from '@/components/Results/PHQ9Result';
import GAD7Result from '@/components/Results/GAD7Result';
import MBTIResult from '@/components/Results/MBTIResult';
import HollandResult from '@/components/Results/HollandResult';
import PSS10Result from '@/components/Results/PSS10Result';
import BurnoutResult from '@/components/Results/BurnoutResult';
import RosenbergResult from '@/components/Results/RosenbergResult';
import SocialAnxietyResult from '@/components/Results/SocialAnxietyResult';
import GenericResult from '@/components/Results/GenericResult';

// Test result mapping to appropriate components
const TEST_RESULT_COMPONENTS = {
  // Map test IDs to their respective result components
  // Big Five Personality Test
  "1001": BigFiveResult,
  // PHQ-9 Depression Screening
  "1002": PHQ9Result,
  // MBTI Style Personality Assessment
  "1003": MBTIResult,
  // GAD-7 Anxiety Screening
  "1004": GAD7Result,
  // Holland Career Interest (RIASEC)
  "1005": HollandResult,
  // Perceived Stress Scale (PSS-10)
  "2002": PSS10Result,
  // Burnout Assessment (MBI-GS) 
  "1006": BurnoutResult,
  // Rosenberg Self-Esteem Scale
  "1007": RosenbergResult,
  // Social Anxiety Screening
  "1008": SocialAnxietyResult,
};

export default function PsychTestResults() {
  const { id } = useParams();
  const resultId = parseInt(id);
  const [, setLocation] = useLocation();
  const { t } = useTranslation();
  
  // Query test result details
  const { data: result, isLoading, error } = useQuery({
    queryKey: [`/api/psychology-test-results/${resultId}`],
    enabled: !!resultId && !isNaN(resultId),
  });
  
  if (isLoading) return <LoadingSpinner />;
  if (error || !result) return <div>{t('Result not found')}</div>;
  
  // Format timestamp
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, 'PPpp'); // e.g., "Apr 29, 2025, 3:30 PM"
  };
  
  // Format duration
  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };
  
  // Parse interpretation summary if it's a string
  let interpretationSummary = {};
  try {
    interpretationSummary = typeof result.interpretationSummary === 'string'
      ? JSON.parse(result.interpretationSummary)
      : result.interpretationSummary || {};
  } catch (error) {
    console.error('Error parsing interpretationSummary:', error);
  }
  
  // Parse scale scores if it's a string
  let scaleScores = {};
  try {
    scaleScores = typeof result.scaleScores === 'string'
      ? JSON.parse(result.scaleScores)
      : result.scaleScores || {};
  } catch (error) {
    console.error('Error parsing scaleScores:', error);
  }
  
  // Prepare data for the specialized result components
  const resultData = {
    testId: result.test?.id,
    testTitle: result.test?.title,
    resultBand: scaleScores.type || interpretationSummary.level || 'Completed',
    resultText: typeof interpretationSummary === 'string' 
      ? interpretationSummary 
      : interpretationSummary.type || interpretationSummary.summary || '',
    traitBreakdown: scaleScores,
    overallScore: scaleScores.total || scaleScores.score,
    suggestedCareers: scaleScores.careers || []
  };
  
  // Determine which component to use based on test ID
  const ResultComponent = result.test?.id 
    ? TEST_RESULT_COMPONENTS[result.test.id.toString()]
    : null;
  
  return (
    <div className="container mx-auto p-4">
      <Button 
        variant="ghost" 
        onClick={() => setLocation('/user/psychology-test-results')}
        className="mb-4"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        {t('Back to My Results')}
      </Button>
      
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="mb-6">
            <CardHeader>
              <div className="flex justify-between items-start">
                <Badge variant="outline" className="mb-2">
                  <Brain className="h-4 w-4 mr-1" />
                  {result.test?.category || t('Psychological Test')}
                </Badge>
                <Badge>
                  {t('Completed')}
                </Badge>
              </div>
              <CardTitle className="text-2xl">{result.test?.title}</CardTitle>
              <CardDescription className="text-lg">
                {result.test?.description}
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">{t('Completed')}</p>
                    <p>{result.completedAt ? formatDate(result.completedAt) : t('Unknown')}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Clock className="h-5 w-5 mr-2 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">{t('Time Taken')}</p>
                    <p>{result.duration ? formatDuration(result.duration) : t('Unknown')}</p>
                  </div>
                </div>
              </div>
              
              <Separator className="my-4" />
              
              {/* Render the specialized component if available, otherwise use GenericResult */}
              {ResultComponent ? (
                <ResultComponent data={resultData} />
              ) : (
                <GenericResult data={resultData} />
              )}
            </CardContent>
            
            <CardFooter className="flex flex-col md:flex-row gap-4 justify-between mt-4">
              <div className="flex gap-2 w-full md:w-auto">
                <Button 
                  variant="outline"
                  className="flex-1 md:flex-auto"
                  onClick={() => setLocation(`/psychology-tests/${result.test?.id}`)}
                >
                  {t('Retake Test')}
                </Button>
                <Button 
                  variant="secondary"
                  className="flex-1 md:flex-auto"
                  onClick={() => setLocation('/psychology-tests')}
                >
                  {t('Explore More Tests')}
                </Button>
              </div>
              <Button 
                className="w-full md:w-auto"
                onClick={() => {
                  // Prepare a message with test result information for Chat & Chill
                  setLocation(`/ai-clinic`);
                  // We'll add the functionality to pass test results to Chat & Chill in a future update
                }}
              >
                <MessageCircle className="mr-2 h-4 w-4" />
                {t('Discuss with AI')}
              </Button>
            </CardFooter>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}