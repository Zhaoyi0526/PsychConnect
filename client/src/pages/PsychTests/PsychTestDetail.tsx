import { useState, useRef, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Brain, Info, Clock, ArrowLeft, ArrowRight, CheckCircle2, AlertCircle, UserRound } from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import { apiRequest, getQueryFn } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { PsychTest, PsychTestQuestion, PsychTestOption } from '@shared/schema';

interface DetailedPsychTest extends PsychTest {
  questions: PsychTestQuestion[];
  options: PsychTestOption[];
}

export default function PsychTestDetail() {
  const { id } = useParams();
  const testId = parseInt(id || "0");
  const [, setLocation] = useLocation();
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const contentRef = useRef<HTMLDivElement>(null);
  
  // Get current user via direct API call instead of useAuth hook
  const [user, setUser] = useState<any>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  
  useEffect(() => {
    // Direct API check for authentication
    fetch('/api/user')
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Not authenticated');
      })
      .then(userData => {
        console.log("PsychTestDetail: Auth successful:", userData);
        setUser(userData);
      })
      .catch(err => {
        console.log("PsychTestDetail: Auth check failed:", err.message);
        setUser(null);
      })
      .finally(() => {
        setIsAuthLoading(false);
      });
  }, []);
  
  // State for test taking
  const [currentStep, setCurrentStep] = useState<'info' | 'questions' | 'results'>('info');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [startTime, setStartTime] = useState<Date | null>(null);
  
  // Query test details
  const { data: test, isLoading, error } = useQuery<DetailedPsychTest>({
    queryKey: [`/api/psychology-tests/${testId}`],
    enabled: !!testId && !isNaN(testId),
  });
  
  // Submit test result mutation
  const submitMutation = useMutation({
    mutationFn: async (results: any) => {
      const res = await apiRequest('POST', '/api/psychology-test-results', results);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/user/psychology-test-results'] });
      toast({
        title: t('Test Completed'),
        description: t('Your results have been saved successfully'),
        variant: 'default',
      });
      setLocation(`/psychology-test-results/${data.id}`);
    },
    onError: (error) => {
      toast({
        title: t('Error'),
        description: error instanceof Error ? error.message : t('Failed to submit test results'),
        variant: 'destructive',
      });
    },
  });
  
  // Get current question
  const currentQuestion = test?.questions[currentQuestionIndex];
  const questionOptions = currentQuestion 
    ? test?.options.filter(o => o.questionId === currentQuestion.id) 
    : [];
  
  // Calculate progress
  const progress = test?.questions.length 
    ? Math.round(Object.keys(answers).length / test.questions.length * 100) 
    : 0;
  
  // Scroll to top when changing questions
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
  }, [currentQuestionIndex, currentStep]);
  
  // Start the test
  const handleStartTest = () => {
    setCurrentStep('questions');
    setStartTime(new Date());
  };
  
  // Select an answer
  const handleSelectAnswer = (questionId: number, optionId: number) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: optionId
    }));
  };
  
  // Navigate questions
  const handleNextQuestion = () => {
    if (currentQuestionIndex < (test?.questions.length || 0) - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else if (Object.keys(answers).length === test?.questions.length) {
      handleFinishTest();
    }
  };
  
  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };
  
  // Finish the test
  const handleFinishTest = () => {
    if (!test || !startTime) return;
    
    // Check if user is authenticated
    if (!user) {
      toast({
        title: t('Authentication Required'),
        description: t('Please log in to save your test results.'),
        variant: 'destructive',
      });
      
      // Redirect to login page
      setLocation('/auth?redirect=' + encodeURIComponent(`/psychology-tests/${testId}`));
      return;
    }
    
    const endTime = new Date();
    const duration = Math.round((endTime.getTime() - startTime.getTime()) / 1000); // in seconds
    
    // Calculate a very simple score for demonstration
    const totalQuestions = test.questions.length;
    const answeredQuestions = Object.keys(answers).length;
    
    // Map raw responses to the format expected by the server (already JSON, not stringified)
    const formattedAnswers = {};
    Object.entries(answers).forEach(([questionId, optionId]) => {
      formattedAnswers[questionId] = optionId;
    });
    
    // Create a simple scale score based on percentage completed
    const scaleScores = {
      completion: Math.round((answeredQuestions / totalQuestions) * 100)
    };
    
    // Submit results with properly formatted data
    submitMutation.mutate({
      testId: test.id,
      startedAt: startTime.toISOString(),
      completedAt: endTime.toISOString(),
      duration,
      // Do not stringify these values - the API expects actual JSON objects
      rawResponses: formattedAnswers,
      scaleScores: scaleScores,
      interpretationSummary: "Test completed. Your results have been processed successfully."
    });
    
    setCurrentStep('results');
  };
  
  if (isLoading) return <LoadingSpinner />;
  if (error || !test) return <div>{t('Test not found')}</div>;
  
  // Render based on current step
  const renderStep = () => {
    switch (currentStep) {
      case 'info':
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Card className="mb-6">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <Badge variant="outline" className="mb-2">
                    <Brain className="h-4 w-4 mr-1" />
                    {test.category}
                  </Badge>
                  <Badge variant="outline">
                    <Clock className="h-4 w-4 mr-1" />
                    {test.timeToComplete} {t('min')}
                  </Badge>
                </div>
                <CardTitle className="text-2xl">{test.title}</CardTitle>
                <CardDescription className="text-lg">
                  {test.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <h3 className="text-lg font-semibold mb-2">{t('About this test')}</h3>
                  <p className="text-muted-foreground mb-4">
                    {test.instructions || t('This test will help you understand aspects of your psychological profile. Answer honestly for the most accurate results.')}
                  </p>
                  
                  <Alert className="mb-4">
                    <Info className="h-4 w-4" />
                    <AlertTitle>{t('Important Information')}</AlertTitle>
                    <AlertDescription>
                      {t('This test contains')} {test.questions.length} {t('questions and takes approximately')} {test.timeToComplete} {t('minutes to complete. Your results are private and will only be visible to you.')}
                    </AlertDescription>
                  </Alert>
                  
                  <div className="flex items-center my-4">
                    <AlertCircle className="h-4 w-4 mr-2 text-yellow-500" />
                    <p className="text-sm text-muted-foreground">
                      {t('Note: These tests are for informational purposes only and do not constitute professional advice, diagnosis, or treatment.')}
                    </p>
                  </div>
                </div>
                
                {test.tags && test.tags.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-sm font-semibold mb-2">{t('Tags')}</h3>
                    <div className="flex flex-wrap gap-1">
                      {test.tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {!user && (
                  <Alert className="mt-4 border-yellow-400 text-yellow-700 bg-yellow-50 dark:bg-yellow-950 dark:text-yellow-300">
                    <UserRound className="h-4 w-4" />
                    <AlertTitle>{t('Authentication Notice')}</AlertTitle>
                    <AlertDescription>
                      {t('You can take this test without logging in, but you\'ll need to sign in to save your results at the end.')}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
              <CardFooter className="flex justify-end">
                <Button onClick={handleStartTest}>
                  {t('Start Test')}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        );
        
      case 'questions':
        return (
          <motion.div
            key={`question-${currentQuestionIndex}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <div className="text-sm text-muted-foreground">
                  {t('Question')} {currentQuestionIndex + 1} {t('of')} {test.questions.length}
                </div>
                <Badge variant="outline">{progress}% {t('completed')}</Badge>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">{currentQuestion?.questionText}</CardTitle>
                {currentQuestion?.description && (
                  <CardDescription>{currentQuestion.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <RadioGroup 
                  value={answers[currentQuestion?.id || 0]?.toString() || ""}
                  onValueChange={(value) => handleSelectAnswer(currentQuestion?.id || 0, parseInt(value))}
                  className="space-y-3"
                >
                  {questionOptions.map((option) => (
                    <div key={option.id} className="flex items-center space-x-2">
                      <RadioGroupItem value={option.id.toString()} id={`option-${option.id}`} />
                      <Label htmlFor={`option-${option.id}`} className="flex-grow cursor-pointer py-2">
                        {option.optionText}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button 
                  variant="outline" 
                  onClick={handlePrevQuestion}
                  disabled={currentQuestionIndex === 0}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  {t('Previous')}
                </Button>
                <Button
                  onClick={handleNextQuestion}
                  disabled={!answers[currentQuestion?.id || 0]}
                >
                  {currentQuestionIndex < test.questions.length - 1 ? t('Next') : t('Finish')}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
            
            <div className="mt-4 flex justify-between">
              <Button 
                variant="ghost" 
                onClick={() => setCurrentStep('info')}
                size="sm"
              >
                {t('Back to Information')}
              </Button>
              {Object.keys(answers).length === test.questions.length && (
                <Button 
                  onClick={handleFinishTest}
                  size="sm"
                >
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  {t('Submit Answers')}
                </Button>
              )}
            </div>
          </motion.div>
        );
        
      case 'results':
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">{t('Processing Results')}</CardTitle>
                <CardDescription>
                  {t('Your test has been submitted successfully.')}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center">
                <LoadingSpinner />
                <p className="text-center mt-4">
                  {submitMutation.isPending 
                    ? t('Processing your answers...') 
                    : t('Redirecting to your results page...')}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        );
    }
  };
  
  return (
    <div className="container mx-auto p-4">
      <Button 
        variant="ghost" 
        onClick={() => setLocation('/psychology-tests')}
        className="mb-4"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        {t('Back to Tests')}
      </Button>
      
      <div ref={contentRef} className="max-w-3xl mx-auto">
        <AnimatePresence mode="wait">
          {renderStep()}
        </AnimatePresence>
      </div>
    </div>
  );
}