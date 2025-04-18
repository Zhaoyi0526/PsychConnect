import { useQuery } from '@tanstack/react-query';
import { Link, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent, 
  CardFooter 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Brain, 
  Clock, 
  History, 
  ArrowRight, 
  Award 
} from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import NoDataMessage from '@/components/NoDataMessage';
import { formatDistanceToNow } from 'date-fns';

export default function UserTestResults() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  
  // Query user's test results
  const { data: results, isLoading, error } = useQuery({
    queryKey: ['/api/user/psychology-test-results'],
  });
  
  if (isLoading) return <LoadingSpinner />;
  if (error) return <div>{t('Something went wrong')}...</div>;
  
  // Format timestamp
  const formatTimeAgo = (dateString: string) => {
    if (!dateString) return t('Unknown');
    const date = new Date(dateString);
    return formatDistanceToNow(date, { addSuffix: true });
  };
  
  return (
    <div className="container mx-auto p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">{t('My Test Results')}</h1>
            <p className="text-muted-foreground">
              {t('View and analyze your completed psychology tests')}
            </p>
          </div>
          <Button asChild className="mt-4 md:mt-0">
            <Link to="/psychology-tests">
              {t('Take a New Test')}
            </Link>
          </Button>
        </div>
        
        <Separator className="my-6" />
        
        {results && results.length > 0 ? (
          <div className="space-y-4">
            {results.map((result: any) => (
              <motion.div
                key={result.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                whileHover={{ scale: 1.01 }}
              >
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <Badge variant="outline" className="mb-2">
                        <Brain className="h-4 w-4 mr-1" />
                        {result.test?.category || t('Psychological Test')}
                      </Badge>
                      <Badge>
                        <Award className="h-4 w-4 mr-1" />
                        {t('Completed')}
                      </Badge>
                    </div>
                    <CardTitle>{result.test?.title}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {result.test?.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center text-sm mb-2">
                      <History className="h-4 w-4 mr-1 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {t('Completed')}: {formatTimeAgo(result.completedAt)}
                      </span>
                      {result.duration && (
                        <>
                          <span className="mx-2">•</span>
                          <Clock className="h-4 w-4 mr-1 text-muted-foreground" />
                          <span className="text-muted-foreground">
                            {Math.floor(result.duration / 60)}m {result.duration % 60}s
                          </span>
                        </>
                      )}
                    </div>
                    
                    {result.scaleScores && (
                      <div className="mt-2">
                        <h3 className="text-sm font-medium mb-1">{t('Scale Scores')}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {(() => {
                            // Parse scale scores with error handling
                            let scaleScoresObj = {};
                            try {
                              scaleScoresObj = typeof result.scaleScores === 'string' 
                                ? JSON.parse(result.scaleScores) 
                                : result.scaleScores;
                            } catch (error) {
                              console.error('Error parsing scaleScores:', error);
                              return <p className="text-sm text-red-500">{t('Error processing test scores')}</p>;
                            }
                            
                            if (Object.keys(scaleScoresObj).length === 0) {
                              return <p className="text-sm text-muted-foreground">{t('No scale scores available')}</p>;
                            }
                            
                            const entries = Object.entries(scaleScoresObj);
                            return (
                              <>
                                {entries.slice(0, 2).map(([scale, score]) => (
                                  <div key={scale} className="flex items-center justify-between">
                                    <span className="text-sm truncate">{scale}</span>
                                    <Badge variant="secondary">{score}/100</Badge>
                                  </div>
                                ))}
                                {entries.length > 2 && (
                                  <div className="text-sm text-muted-foreground">
                                    +{entries.length - 2} {t('more scales')}
                                  </div>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      </div>
                    )}
                  </CardContent>
                  <CardFooter>
                    <Button 
                      variant="outline" 
                      onClick={() => setLocation(`/psychology-test-results/${result.id}`)}
                      className="w-full"
                    >
                      {t('View Full Results')}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <NoDataMessage
            message={t('You haven\'t completed any psychology tests yet')}
            actionLink="/psychology-tests"
            actionText={t('Take Your First Test')}
          />
        )}
      </motion.div>
    </div>
  );
}