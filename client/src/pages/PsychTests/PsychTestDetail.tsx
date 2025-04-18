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

// Helper functions for test scoring
function calculateCategoryScore(questionIds: number[], answers: Record<number, number>, options: PsychTestOption[]): number {
  let total = 0;
  
  questionIds.forEach(qId => {
    if (answers[qId]) {
      // Find the option that was selected
      const selectedOption = options.find(o => o.id === answers[qId]);
      if (selectedOption) {
        // Get the value of the option (assuming option values are 1-5)
        const optionValue = selectedOption.optionValue !== null 
          ? Number(selectedOption.optionValue) 
          : 1;
        total += optionValue;
      }
    }
  });
  
  return total;
}

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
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
    
    // Calculate scores based on test type
    const totalQuestions = test.questions.length;
    const answeredQuestions = Object.keys(answers).length;
    
    // For debugging purposes
    console.log('Answers object:', answers);
    
    // Calculate more meaningful scores based on the test type
    let scaleScores = {};
    let interpretationSummary = "";
    
    // Process test results based on test type
    if (test.title.includes("Stress Management")) {
      // Stress Management Assessment scores
      const awarenessTotalScore = calculateCategoryScore([21, 22], answers, test.options);
      const copingTotalScore = calculateCategoryScore([23, 24, 25], answers, test.options);
      const resilienceTotalScore = calculateCategoryScore([26, 27, 28], answers, test.options);
      const relaxationTotalScore = calculateCategoryScore([29, 30], answers, test.options);
      const supportTotalScore = calculateCategoryScore([31, 32], answers, test.options);
      
      // Calculate percentage scores (0-100)
      const awarenessScore = Math.round((awarenessTotalScore / 10) * 100);
      const copingScore = Math.round((copingTotalScore / 15) * 100);
      const resilienceScore = Math.round((resilienceTotalScore / 15) * 100);
      const relaxationScore = Math.round((relaxationTotalScore / 10) * 100);
      const supportScore = Math.round((supportTotalScore / 10) * 100);
      
      // Overall stress management score
      const overallScore = Math.round(
        (awarenessScore + copingScore + resilienceScore + relaxationScore + supportScore) / 5
      );
      
      scaleScores = {
        overall: overallScore,
        awareness: awarenessScore,
        coping: copingScore,
        resilience: resilienceScore,
        relaxation: relaxationScore,
        support: supportScore
      };
      
      // Generate interpretation
      if (overallScore >= 80) {
        interpretationSummary = "Your stress management skills are excellent. You demonstrate strong awareness of your stress triggers, effective coping mechanisms, high resilience, good relaxation practices, and a solid support system. Continue maintaining these beneficial habits.";
      } else if (overallScore >= 60) {
        interpretationSummary = "Your stress management skills are good. You have developed effective strategies in most areas, but there may be room for improvement in specific dimensions. Consider strengthening the areas where you scored lower.";
      } else if (overallScore >= 40) {
        interpretationSummary = "Your stress management skills are moderate. While you have some effective strategies, there are several areas that would benefit from further development. Consider learning new coping mechanisms and stress reduction techniques.";
      } else {
        interpretationSummary = "You may be struggling with stress management. Your results suggest opportunities for significant improvement across multiple dimensions. Consider consulting with a mental health professional to develop a personalized stress management plan.";
      }
    } 
    else if (test.title.includes("Emotional Intelligence")) {
      // Emotional Intelligence Assessment scores
      const selfAwarenessTotalScore = calculateCategoryScore([33, 34, 35], answers, test.options);
      const selfRegulationTotalScore = calculateCategoryScore([36, 37, 38], answers, test.options);
      const motivationTotalScore = calculateCategoryScore([39, 40, 41], answers, test.options);
      const empathyTotalScore = calculateCategoryScore([42, 43, 44], answers, test.options);
      const socialSkillsTotalScore = calculateCategoryScore([45, 46, 47], answers, test.options);
      
      // Calculate percentage scores (0-100)
      const selfAwarenessScore = Math.round((selfAwarenessTotalScore / 15) * 100);
      const selfRegulationScore = Math.round((selfRegulationTotalScore / 15) * 100);
      const motivationScore = Math.round((motivationTotalScore / 15) * 100);
      const empathyScore = Math.round((empathyTotalScore / 15) * 100);
      const socialSkillsScore = Math.round((socialSkillsTotalScore / 15) * 100);
      
      // Overall EQ score
      const overallScore = Math.round(
        (selfAwarenessScore + selfRegulationScore + motivationScore + empathyScore + socialSkillsScore) / 5
      );
      
      scaleScores = {
        overall: overallScore,
        selfAwareness: selfAwarenessScore,
        selfRegulation: selfRegulationScore,
        motivation: motivationScore,
        empathy: empathyScore,
        socialSkills: socialSkillsScore
      };
      
      // Generate interpretation
      if (overallScore >= 80) {
        interpretationSummary = "Your emotional intelligence is very high. You demonstrate excellent self-awareness, emotional regulation, motivation, empathy, and social skills. These strengths contribute positively to your personal and professional relationships.";
      } else if (overallScore >= 60) {
        interpretationSummary = "Your emotional intelligence is good. You have well-developed emotional skills in most areas, with some opportunities for growth. Focus on strengthening the specific dimensions where you scored lower.";
      } else if (overallScore >= 40) {
        interpretationSummary = "Your emotional intelligence is moderate. While you have some emotional strengths, several areas would benefit from further development. Consider practices that enhance your emotional awareness and interpersonal effectiveness.";
      } else {
        interpretationSummary = "You may have opportunities to significantly develop your emotional intelligence. Consider working with a coach or counselor to enhance your emotional skills across all dimensions.";
      }
    }
    else if (test.title.includes("Big Five")) {
      // Big Five Personality Assessment scores
      const opennessScore = calculateCategoryScore([1, 2, 3, 4], answers, test.options);
      const conscientiousnessScore = calculateCategoryScore([5, 6, 7, 8], answers, test.options);
      const extraversionScore = calculateCategoryScore([9, 10, 11, 12], answers, test.options);
      const agreeablenessScore = calculateCategoryScore([13, 14, 15, 16], answers, test.options);
      const neuroticismScore = calculateCategoryScore([17, 18, 19, 20], answers, test.options);
      
      // Convert to percentages (0-100)
      const openness = Math.round((opennessScore / 20) * 100);
      const conscientiousness = Math.round((conscientiousnessScore / 20) * 100);
      const extraversion = Math.round((extraversionScore / 20) * 100);
      const agreeableness = Math.round((agreeablenessScore / 20) * 100);
      const neuroticism = Math.round((neuroticismScore / 20) * 100);
      
      scaleScores = {
        openness,
        conscientiousness,
        extraversion,
        agreeableness,
        neuroticism
      };
      
      // Generate interpretation based on dominant traits
      const traits = [
        { name: "openness", score: openness },
        { name: "conscientiousness", score: conscientiousness },
        { name: "extraversion", score: extraversion },
        { name: "agreeableness", score: agreeableness },
        { name: "neuroticism", score: neuroticism }
      ];
      
      // Sort by score to find dominant traits
      traits.sort((a, b) => b.score - a.score);
      const highTraits = traits.filter(t => t.score >= 70);
      const lowTraits = traits.filter(t => t.score <= 30);
      
      let traitDescription = "";
      
      if (highTraits.length > 0) {
        traitDescription += "Your results show high scores in: " + 
          highTraits.map(t => capitalizeFirst(t.name)).join(", ") + ". ";
      }
      
      if (lowTraits.length > 0) {
        traitDescription += "You scored lower in: " + 
          lowTraits.map(t => capitalizeFirst(t.name)).join(", ") + ". ";
      }
      
      interpretationSummary = `Your Big Five personality profile reveals your unique psychological traits. ${traitDescription}
      
High Openness suggests you're creative and open to new experiences. High Conscientiousness indicates you're organized and responsible. High Extraversion shows you're sociable and energetic. High Agreeableness means you're cooperative and compassionate. Lower Neuroticism suggests emotional stability.

These traits influence your work style, relationships, and overall approach to life. Understanding them can help you leverage strengths and navigate challenges more effectively.`;
    }
    else {
      // Default simple completion score for other tests
      scaleScores = { completion: Math.round((answeredQuestions / totalQuestions) * 100) };
      interpretationSummary = "Test completed. Your results have been processed successfully.";
    }
    
    // Building the submission object with proper string conversion
    const payload = {
      testId: test.id,
      startedAt: startTime.toISOString(),
      completedAt: endTime.toISOString(),
      duration,
      // Convert to strings - this seems to be what the backend validation expects
      rawResponses: JSON.stringify(answers), 
      scaleScores: JSON.stringify(scaleScores),
      interpretationSummary: interpretationSummary
    };
    
    console.log('Submitting payload:', payload);
    submitMutation.mutate(payload);
    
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