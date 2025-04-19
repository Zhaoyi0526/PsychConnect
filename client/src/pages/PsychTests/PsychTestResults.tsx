import { useParams, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Clock, Calendar, BarChart2, Brain, FileText, MessageCircle } from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import { formatDistanceToNow, format } from 'date-fns';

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
      
      <div className="max-w-3xl mx-auto">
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
              
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-4 flex items-center">
                  <BarChart2 className="h-5 w-5 mr-2" />
                  {t('Your Results')}
                </h3>
                
                {result.scaleScores ? (
                  <div className="space-y-4">
                    {(() => {
                      // Parse scale scores with error handling
                      let scaleScoresObj = {};
                      try {
                        scaleScoresObj = typeof result.scaleScores === 'string' 
                          ? JSON.parse(result.scaleScores) 
                          : result.scaleScores;
                      } catch (error) {
                        console.error('Error parsing scaleScores:', error);
                        return <p>{t('Error processing test scores')}</p>;
                      }
                      
                      return Object.entries(scaleScoresObj).map(([scale, score]) => (
                        <div key={scale}>
                          <div className="flex justify-between items-center mb-1">
                            <p className="font-medium">{scale}</p>
                            <p className="text-sm">{score}/100</p>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary rounded-full" 
                              style={{ width: `${typeof score === 'number' ? score : 0}%` }}
                            />
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                ) : (
                  <Card className="bg-muted/50">
                    <CardContent className="pt-6">
                      <div className="flex flex-col items-center text-center p-4">
                        <FileText className="h-8 w-8 text-muted-foreground mb-2" />
                        <h4 className="text-lg font-medium">{t('Interpretation Summary')}</h4>
                        <p className="text-muted-foreground mt-2">
                          {result.interpretationSummary || t('Your test results are being processed. A detailed interpretation will be available soon.')}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
              
              <div className="bg-muted/30 p-4 rounded-lg">
                <h4 className="font-medium mb-2">{t('Note')}</h4>
                <p className="text-sm text-muted-foreground">
                  {t('These results are for informational purposes only and do not constitute professional advice or diagnosis. If you have concerns about your mental health, please consult with a qualified healthcare provider.')}
                </p>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col md:flex-row gap-4 justify-between">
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